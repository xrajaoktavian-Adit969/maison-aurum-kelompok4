'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { PauseIcon, PlayIcon } from '@heroicons/react/24/solid';
import type { Product } from '@/app/lib/definitions';
import { formatRupiah } from '@/app/lib/utils';
import { LiveBottle, type LiveBottleHandle } from '@/app/ui/live-bottle';
import { Mark } from '@/app/ui/mark';
import { Mist, type MistHandle } from '@/app/ui/mist';
import { MotionToggle } from '@/app/ui/motion-toggle';
import { Net } from '@/app/ui/net';

export type Scent = Pick<
  Product,
  'slug' | 'name' | 'description' | 'price' | 'size_ml' | 'accent' | 'image_url' | 'top_notes' | 'heart_notes' | 'base_notes'
>;

function Word({ text, className }: { text: string; className?: string }) {
  return (
    <span aria-hidden="true" className={clsx('block whitespace-nowrap', className)}>
      {[...text].map((c, i) => (
        <span key={i} className="letter" style={{ '--i': i } as CSSProperties}>
          {c === ' ' ? '\u00a0' : c}
        </span>
      ))}
    </span>
  );
}

// Panggung beranda: setiap parfum mewarnai seluruh layar. Menyemprot botol memunculkan parfum berikutnya.
export function ScentStage({ scents }: { scents: Scent[] }) {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const [away, setAway] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const mist = useRef<MistHandle>(null);
  const bottle = useRef<LiveBottleHandle>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const scent = scents[index];
  const words = scent.name.split(' ');
  const half = Math.ceil(words.length / 2);
  const [left, right] = [words.slice(0, half).join(' '), words.slice(half).join(' ')];

  const show = useCallback((next: number) => {
    const at = bottle.current?.press();
    const box = stage.current?.getBoundingClientRect();
    if (at && box) mist.current?.spray((at.x - box.left) / box.width, (at.y - box.top) / box.height);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIndex(next), 140); // warna menyusul setelah semburan keluar
  }, []);

  const choose = (next: number) => {
    setAuto(false);
    show(next);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setAway(e.intersectionRatio < 0.4), { threshold: [0, 0.4, 1] });
    io.observe(stage.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const row = tabs.current;
    const tab = row?.children[index] as HTMLElement | undefined;
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.clientWidth) / 2, behavior: 'smooth' });
  }, [index]);

  const notes = [
    ['Nada atas', scent.top_notes],
    ['Nada tengah', scent.heart_notes],
    ['Nada dasar', scent.base_notes],
  ].filter(([, v]) => v);

  return (
    <section ref={stage} aria-label="Parfum pilihan" className="relative isolate overflow-hidden">
      <Mist ref={mist} accent={scent.accent} className="-z-20" />
      <Net className="net-fade -z-10 opacity-75 mix-blend-screen" />

      <div
        className="mx-auto grid max-w-7xl grid-cols-1 px-5 pt-8 md:px-8 lg:min-h-[min(calc(100svh-5rem),62rem)] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto_auto] lg:px-8"
        style={{ containerType: 'inline-size' }}
      >
        <h1 className="relative max-w-[16rem] font-display text-2xl leading-[1.15] text-cream lg:col-start-1 lg:row-start-1 lg:max-w-xs lg:text-3xl">
          Aroma yang <Mark color="#8a6420" delay={900}>abadi</Mark>, kesan yang tak terlupakan.
        </h1>
        <MotionToggle className="mt-4 lg:col-start-3 lg:row-start-1 lg:mt-0 lg:self-start lg:justify-self-end" />

        <p className="sr-only" aria-live={auto ? 'off' : 'polite'}>
          {scent.name}
        </p>
        <div
          key={`${scent.slug}-kiri`}
          className="scent-name mt-6 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:self-center lg:pr-[1cqw] lg:text-right"
          style={{ '--len': Math.max(left.length, right.length) } as CSSProperties}
        >
          <Word text={left} />
          <Word text={right} className="lg:hidden" />
        </div>

        <button
          type="button"
          onClick={() => choose((index + 1) % scents.length)}
          aria-label={`Semprot ${scent.name} dan tampilkan parfum berikutnya`}
          className="group relative mx-auto -mt-4 flex cursor-pointer flex-col items-center lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:self-center"
        >
          {scent.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={scent.image_url} alt="" className="h-[320px] w-auto object-contain lg:h-[min(62svh,600px)]" />
          ) : (
            <LiveBottle
              ref={bottle}
              accent={scent.accent}
              size={scent.size_ml}
              className="h-[320px] w-auto animate-float lg:h-[min(62svh,600px)]"
            />
          )}
          <span className="mt-1 text-sm text-cream/80 underline-offset-4 group-hover:underline">Semprot untuk ganti aroma</span>
        </button>

        <div
          key={`${scent.slug}-kanan`}
          aria-hidden="true"
          className="scent-name hidden lg:col-start-3 lg:row-start-2 lg:block lg:self-center lg:pl-[1cqw]"
          style={{ '--len': Math.max(left.length, right.length) } as CSSProperties}
        >
          <Word text={right} />
        </div>

        <div className="mt-8 lg:col-start-1 lg:row-start-3 lg:mt-0 lg:self-end">
          <p className="max-w-sm leading-relaxed text-cream/85 lg:min-h-[5rem]">{scent.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href={`/produk/${scent.slug}`} className="btn-gold">
              Lihat parfum
            </Link>
            <span className="font-display text-2xl text-cream">{formatRupiah(scent.price)}</span>
          </div>
        </div>

        <dl className="mt-10 space-y-2 self-end text-sm lg:col-start-3 lg:row-start-3 lg:mt-0 lg:justify-self-end">
          {notes.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-3">
              <dt className="text-cream/65">{label}</dt>
              <dd className="text-cream">{value}</dd>
            </div>
          ))}
        </dl>

        {scents.length > 1 && (
          <div className="mt-10 flex min-w-0 items-stretch gap-4 pb-6 lg:col-span-3 lg:row-start-4 lg:mt-6">
            <div ref={tabs} className="no-scrollbar relative flex min-w-0 flex-1 gap-2 overflow-x-auto">
              {scents.map((s, i) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => choose(i)}
                  aria-pressed={i === index}
                  className={clsx(
                    'group min-w-[7.5rem] flex-1 pb-1 pt-0 text-left text-sm transition-colors',
                    i === index ? 'text-cream' : 'text-cream/65 hover:text-cream',
                  )}
                >
                  <span className="block h-[3px] overflow-hidden bg-cream/20">
                    {i === index && (
                      <span
                        key={auto ? 'jalan' : 'diam'}
                        className={clsx('block h-full bg-cream', auto && 'scent-progress')}
                        style={{ animationPlayState: away ? 'paused' : 'running' }}
                        onAnimationEnd={() => show((index + 1) % scents.length)}
                      />
                    )}
                  </span>
                  <span className="mt-3 block whitespace-nowrap">{s.name}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setAuto((v) => !v)}
              aria-label={auto ? 'Hentikan pergantian otomatis' : 'Putar parfum otomatis'}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cream/30 text-cream transition hover:bg-cream/10 motion-only"
            >
              {auto ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
