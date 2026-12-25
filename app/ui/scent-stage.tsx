'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import type { Product } from '@/app/lib/definitions';
import { formatRupiah } from '@/app/lib/utils';
import { GOLD, setAroma } from '@/app/ui/aroma';
import { LiveBottle, type LiveBottleHandle } from '@/app/ui/live-bottle';
import { Mark } from '@/app/ui/mark';
import { Mist, type MistHandle } from '@/app/ui/mist';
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
  const [down, setDown] = useState(false);
  const [said, setSaid] = useState('');
  const [away, setAway] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const mist = useRef<MistHandle>(null);
  const bottle = useRef<LiveBottleHandle>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const jet = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const scent = scents[index];

  useEffect(() => {
    setAroma(scent.accent);
  }, [scent.accent]);
  useEffect(() => () => setAroma(GOLD), []);

  const words = scent.name.split(' ');
  const half = Math.ceil(words.length / 2);
  const [left, right] = [words.slice(0, half).join(' '), words.slice(half).join(' ')];

  // press=false kalau pengunjung sudah menekan tutupnya sendiri
  const show = useCallback((next: number, press = true) => {
    const at = press ? bottle.current?.press() : bottle.current?.emit();
    const box = stage.current?.getBoundingClientRect();
    if (at && box) mist.current?.spray((at.x - box.left) / box.width, (at.y - box.top) / box.height);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIndex(next), 140); // warna menyusul setelah semburan keluar
  }, []);

  const choose = (next: number, press = true) => {
    setSaid(scents[next].name);
    show(next, press);
  };

  const next = (index + 1) % scents.length;

  // Selama tombol ditekan: tutup botol turun dan semprotan terus keluar. Dilepas: aromanya berganti.
  const hold = () => {
    if (jet.current) return;
    setDown(true);
    navigator.vibrate?.(18);
    bottle.current?.hold(true);
    const emit = () => {
      const at = bottle.current?.emit();
      const box = stage.current?.getBoundingClientRect();
      if (at && box) mist.current?.hold(true, (at.x - box.left) / box.width, (at.y - box.top) / box.height);
    };
    emit();
    jet.current = setInterval(emit, 170);
  };
  const release = useCallback(() => {
    clearInterval(jet.current);
    jet.current = undefined;
    setDown(false);
    bottle.current?.hold(false);
    mist.current?.hold(false);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearInterval(jet.current);
    },
    [],
  );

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
    <section ref={stage} aria-label="Parfum pilihan" className="relative isolate -mt-[6rem] overflow-hidden">
      <Mist ref={mist} accent={scent.accent} className="-z-20" />
      <Net className="net-fade -z-10 opacity-75 mix-blend-screen" />

      <div
        className="mx-auto grid max-w-7xl grid-cols-1 px-5 pt-32 md:px-8 lg:min-h-[min(100svh,66rem)] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto_auto] lg:px-8"
        style={{ containerType: 'inline-size' }}
      >
        <h1 className="relative max-w-[16rem] font-display text-2xl leading-[1.15] text-cream lg:col-start-1 lg:row-start-1 lg:max-w-xs lg:text-3xl">
          Aroma yang <Mark color="#8a6420" delay={900}>abadi,</Mark> kesan yang tak terlupakan.
        </h1>

        <p className="sr-only" aria-live="polite">
          {said && `Sekarang menampilkan ${said}`}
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
          onPointerDown={(e) => e.button === 0 && hold()}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          onContextMenu={(e) => e.preventDefault()}
          onClick={(e) => choose(next, e.detail === 0)}
          aria-label={`Semprot, ganti ke ${scents[next].name}`}
          className={clsx(
            'pump-wrap relative mx-auto -mt-4 flex cursor-pointer touch-manipulation select-none flex-col items-center lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:self-center',
            down && 'is-down',
          )}
        >
          {scent.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={scent.image_url} alt="" draggable={false} className="h-[300px] w-auto object-contain lg:h-[min(52svh,560px)]" />
          ) : (
            <LiveBottle ref={bottle} accent={scent.accent} size={scent.size_ml} className="h-[300px] w-auto animate-float lg:h-[min(52svh,560px)]" />
          )}
          <span className="relative mt-3 block">
            <span className="pump-ring" />
            <span className="pump">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 9h7v11a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 9 20zM10.5 9V5.5h4V9M10.5 3h4M7 3.5 5 2.5M7 5.8H4.5M7 8 5 9" />
              </svg>
              Semprot
            </span>
          </span>
          <span className="mt-5 flex items-center gap-2 text-sm text-cream/85">
            <span className="h-3 w-3 rounded-full border border-cream/60" style={{ background: scents[next].accent }} />
            Berikutnya {scents[next].name}
          </span>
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
                        className="scent-progress block h-full bg-cream"
                        style={{ animationPlayState: away || down ? 'paused' : 'running' }}
                        onAnimationEnd={() => show(next)}
                      />
                    )}
                  </span>
                  <span className="mt-3 block whitespace-nowrap">{s.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
