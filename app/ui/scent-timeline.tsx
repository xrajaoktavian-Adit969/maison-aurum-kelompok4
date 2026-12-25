'use client';

import { useEffect, useRef, useState } from 'react';

const LAYERS = [
  { name: 'Nada atas', desc: 'Kesan pertama: citrus, rempah segar, dan buah.', color: '#e8c95a', f: (h: number) => Math.exp(-h / 0.45) },
  {
    name: 'Nada tengah',
    desc: 'Jantung parfum: bunga, rempah hangat, dan kayu.',
    color: '#d0567c',
    f: (h: number) => 1.18 * (1 - Math.exp(-h / 0.3)) * Math.exp(-h / 5),
  },
  {
    name: 'Nada dasar',
    desc: 'Jejak terakhir: ambar, vanila, musk, dan oud.',
    color: '#a8672f',
    f: (h: number) => 1.1 * (1 - Math.exp(-h / 2.4)) * Math.exp(-h / 38),
  },
];

const W = 1000;
const H = 260;
const POW = 2.6; // menit-menit awal diberi ruang lebih lebar
const hours = (x: number) => 24 * x ** POW;
const at = (h: number) => (h / 24) ** (1 / POW);

const paths = LAYERS.map(({ f }) => {
  let d = `M0 ${H}`;
  for (let i = 0; i <= 80; i++) d += `L${(i * W) / 80} ${(H - f(hours(i / 80)) * (H - 24)).toFixed(1)}`;
  return `${d}L${W} ${H}Z`;
});

const TICKS: [string, number][] = [['15 menit', 0.25], ['1 jam', 1], ['4 jam', 4], ['12 jam', 12], ['24 jam', 24]];

function label(h: number) {
  const m = Math.round((h * 60) / 5) * 5;
  if (m < 5) return 'Baru disemprot';
  if (m < 60) return `Setelah ${m} menit`;
  const rest = m < 360 ? m % 60 : 0;
  return `Setelah ${m < 360 ? Math.floor(m / 60) : Math.round(m / 60)} jam${rest ? ` ${rest} menit` : ''}`;
}

// Grafik yang bisa digeser: lapisan mana yang paling terasa pada jam tertentu
export function ScentTimeline() {
  const [x, setX] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  // Sekali saat terlihat: garis berjalan ke jam pertama, menunjukkan bahwa grafiknya bisa digeser
  useEffect(() => {
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const goal = at(1);
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setX(goal);
        const start = performance.now();
        const step = (t: number) => {
          if (touched.current) return;
          const k = Math.min(1, (t - start) / 1800);
          setX(goal * (1 - (1 - k) ** 3));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.5 },
    );
    io.observe(box.current!);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const h = hours(x);
  const power = LAYERS.map((l) => Math.min(1, l.f(h)));
  const top = power.indexOf(Math.max(...power));

  return (
    <div>
      <div ref={box} className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className="block h-48 w-full md:h-64">
          {paths.map((d, i) => (
            <path
              key={i}
              d={d}
              fill={LAYERS[i].color}
              fillOpacity={i === top ? 0.62 : 0.2}
              stroke={LAYERS[i].color}
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              className="transition-[fill-opacity] duration-500"
            />
          ))}
        </svg>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-cream" style={{ left: `${x * 100}%` }}>
          <span className="absolute -bottom-3 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full bg-cream shadow-[0_0_0_6px_rgba(245,239,226,0.18)]" />
        </div>
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(x * 1000)}
          onChange={(e) => {
            touched.current = true;
            setX(Number(e.target.value) / 1000);
          }}
          aria-label="Waktu setelah disemprot"
          aria-valuetext={`${label(h)}, ${LAYERS[top].name.toLowerCase()} paling terasa`}
          className="time-range absolute inset-0 h-[calc(100%+1rem)] w-full cursor-ew-resize"
        />
      </div>
      <div className="relative mt-6 h-5 text-xs text-cream/65 md:text-sm" aria-hidden="true">
        {TICKS.map(([t, v], i) => (
          <span
            key={t}
            className={`absolute whitespace-nowrap ${i === TICKS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'} ${i === 1 ? 'hidden sm:inline' : ''}`}
            style={{ left: `${at(v) * 100}%` }}
          >
            {t}
          </span>
        ))}
      </div>

      <p className="mt-10 font-display text-3xl md:text-4xl">{label(h)}</p>
      <ul className="mt-6 grid gap-6 md:grid-cols-3 md:gap-10">
        {LAYERS.map((l, i) => (
          <li key={l.name} className="transition-opacity duration-500" style={{ opacity: i === top ? 1 : 0.62 }}>
            <span className="block h-1 bg-cream/15">
              <span className="block h-full origin-left" style={{ background: l.color, transform: `scaleX(${power[i].toFixed(3)})` }} />
            </span>
            <h3 className="mt-4 text-lg font-medium text-cream">{l.name}</h3>
            <p className="mt-1 max-w-xs text-sm leading-relaxed text-cream/75">{l.desc}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
