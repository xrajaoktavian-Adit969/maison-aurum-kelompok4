'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { LiveBottle, type LiveBottleHandle } from '@/app/ui/live-bottle';
import { SCENES, lowerSharpness, type SceneName } from '@/app/ui/scenes';

const PANELS: { href: string; title: string; desc: string; accent: string; from: string; to: string; scene: SceneName }[] = [
  { href: '/produk?kategori=pria', title: 'Pria', desc: 'Oud, kayu, dan rempah yang berkarakter', accent: '#a5642c', from: '#8a4f20', to: '#1d0f07', scene: 'bara' },
  { href: '/produk?kategori=wanita', title: 'Wanita', desc: 'Bunga, ambar, dan manis yang anggun', accent: '#d0486c', from: '#b83a5e', to: '#36101d', scene: 'kelopak' },
  { href: '/produk?kategori=unisex', title: 'Unisex', desc: 'Netral, modern, dan tak lekang waktu', accent: '#7a6ad0', from: '#5a4db0', to: '#120f2c', scene: 'cahaya' },
];

const TURN = 4200;
type World = ReturnType<(typeof SCENES)[SceneName]>;

// Tiga dunia aroma. Panel yang aktif melebar, botolnya berdiri dan menyemprotkan isinya:
// bara untuk pria, kelopak mawar untuk wanita, gelembung kaca untuk unisex.
export function CategoryPanels() {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const bottles = useRef<(LiveBottleHandle | null)[]>([]);
  const worlds = useRef<World[]>([]);
  const shown = held ?? active;

  // Bergiliran sendiri; di HP yang aktif adalah panel paling dekat tengah layar
  useEffect(() => {
    if (held !== null) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      if (innerWidth >= 768) return setActive((a) => (a + 1) % PANELS.length);
      const far = cards.current.map((c) => {
        const b = c!.getBoundingClientRect();
        return Math.abs(b.top + b.height / 2 - innerHeight / 2);
      });
      setActive(far.indexOf(Math.min(...far)));
    }, innerWidth >= 768 ? TURN : 700);
    return () => clearInterval(id);
  }, [held]);

  // Semburan saat panel menjadi aktif, setelah botolnya sempat berdiri
  useEffect(() => {
    let again: ReturnType<typeof setInterval> | undefined;
    const spray = () => {
      const at = bottles.current[shown]?.press();
      const box = cards.current[shown]?.getBoundingClientRect();
      if (at && box && box.bottom > 0 && box.top < innerHeight) worlds.current[shown]?.burst((at.x - box.left) / box.width, at.y - box.top);
    };
    const first = setTimeout(() => {
      spray();
      again = setInterval(spray, 2300);
    }, 620);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [shown]);

  useEffect(() => {
    const stops = cards.current.map((card, i) => {
      const [back, front] = card!.querySelectorAll('canvas');
      const world = SCENES[PANELS[i].scene](back, front);
      worlds.current[i] = world;
      const size = new ResizeObserver(() => world.resize(card!.clientWidth, card!.clientHeight));
      size.observe(card!);
      const move = (e: PointerEvent) => {
        const b = card!.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width;
        const y = (e.clientY - b.top) / b.height;
        world.pointer(x, e.clientY - b.top, e.movementX, e.movementY);
        card!.style.setProperty('--mx', `${x * 100}%`);
        card!.style.setProperty('--my', `${y * 100}%`);
        card!.style.setProperty('--ry', `${(x - 0.5) * 26}deg`);
        card!.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
      };
      card!.addEventListener('pointermove', move);
      return () => {
        size.disconnect();
        card!.removeEventListener('pointermove', move);
      };
    });

    let raf = 0;
    let last = 0;
    let slow = 0;
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, ms - last) / 1000;
      slow = Math.max(0, slow + (dt > 0.026 ? 1 : -1.5));
      if (slow > 45) {
        slow = 0;
        if (lowerSharpness()) worlds.current.forEach((w, i) => w.resize(cards.current[i]!.clientWidth, cards.current[i]!.clientHeight));
      }
      last = ms;
      worlds.current.forEach((w) => w.draw(ms / 1000, dt));
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(loop);
    });
    io.observe(root.current!);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      stops.forEach((s) => s());
    };
  }, []);

  return (
    <section ref={root} aria-label="Kategori parfum" className="flex flex-col md:h-[min(82svh,46rem)] md:min-h-[34rem] md:flex-row" onPointerLeave={() => setHeld(null)}>
      {PANELS.map((p, i) => {
        const on = i === shown;
        return (
          <Link
            key={p.title}
            ref={(el) => {
              cards.current[i] = el;
            }}
            href={p.href}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(i)}
            onFocus={() => setHeld(i)}
            onBlur={() => setHeld(null)}
            data-active={on}
            className="world relative isolate block h-[26rem] overflow-hidden md:h-auto md:basis-0"
            style={{ flexGrow: on ? 2.1 : 1, background: `linear-gradient(165deg, ${p.from}, ${p.to})` }}
          >
            <canvas aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full" />
            <span aria-hidden="true" className="world-light" />
            <span aria-hidden="true" className="world-shade" style={{ '--shade': p.to } as CSSProperties} />
            <span className={clsx('world-bottle', on && 'is-on')}>
              <LiveBottle
                ref={(h) => {
                  bottles.current[i] = h;
                }}
                accent={p.accent}
                size={50}
                className="h-full w-auto"
              />
            </span>
            <canvas aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
            <span className="relative block p-7 md:p-10">
              <span className="world-title block font-display text-6xl leading-none text-cream md:text-7xl" role="heading" aria-level={2}>
                {p.title}
              </span>
              <span className="mt-4 block max-w-[15rem] text-lg leading-snug text-cream">{p.desc}</span>
              <span className="world-cta mt-6 inline-block bg-cream px-6 py-3 font-medium text-ink">Lihat koleksi {p.title.toLowerCase()}</span>
            </span>
          </Link>
        );
      })}
    </section>
  );
}
