'use client';

import { useEffect, useId, useImperativeHandle, useRef, type Ref } from 'react';
import { mix } from '@/app/ui/color';
import { isStill } from '@/app/ui/motion';

export type LiveBottleHandle = {
  /** Menekan tutup botol. Mengembalikan posisi lubang semprot di layar. */
  press: () => { x: number; y: number } | null;
};

const ease = { transition: 'stop-color 1.1s ease' };

// Botol yang cairannya bergoyang mengikuti gerakan kursor, sentuhan, dan semprotan.
export function LiveBottle({
  accent,
  size,
  className = '',
  ref,
}: {
  accent: string;
  size: number;
  className?: string;
  ref?: Ref<LiveBottleHandle>;
}) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const liquid = useRef<SVGGElement>(null);
  const cap = useRef<SVGGElement>(null);
  const drops = useRef<SVGGElement>(null);
  const kick = useRef<(force: number) => void>(() => {});

  useImperativeHandle(ref, () => ({
    press() {
      if (!svg.current || !cap.current) return null;
      const still = isStill();
      if (!still) {
        cap.current.animate(
          [{ transform: 'translateY(0)' }, { transform: 'translateY(7px)', offset: 0.25 }, { transform: 'translateY(0)' }],
          { duration: 420, easing: 'ease-out' },
        );
        kick.current(Math.random() < 0.5 ? -9 : 9);
        drops.current?.querySelectorAll('circle').forEach((c, i) => {
          const angle = (-160 + ((i * 47) % 140)) * (Math.PI / 180);
          const far = 60 + ((i * 31) % 90);
          c.animate(
            [
              { transform: 'translate(0,0)', opacity: 0.95 },
              { transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far * 0.75}px)`, opacity: 0.6, offset: 0.55 },
              { transform: `translate(${Math.cos(angle) * far * 1.25}px, ${Math.sin(angle) * far * 0.75 + 26}px)`, opacity: 0 },
            ],
            { duration: 900 + ((i * 53) % 500), easing: 'cubic-bezier(0.12,0.7,0.3,1)' },
          );
        });
      }
      const b = svg.current.getBoundingClientRect();
      return { x: b.left + b.width / 2, y: b.top + b.height * 0.13 };
    },
  }));

  // Pegas sederhana: permukaan cairan miring, lalu tenang sendiri
  useEffect(() => {
    if (isStill()) return;
    let angle = 0;
    let speed = 0;
    let raf = 0;
    let lastX: number | null = null;
    let visible = false;
    // Tidak pernah benar-benar diam: selalu ada ayunan kecil, seperti botol yang sedang dipegang
    const step = (ms: number) => {
      speed = (speed - angle * 0.045) * 0.955;
      angle += speed;
      const idle = Math.sin(ms / 900) * 2.6 + Math.sin(ms / 1430) * 1.4;
      liquid.current?.setAttribute('transform', `rotate(${(angle + idle).toFixed(2)} 100 148)`);
      raf = visible ? requestAnimationFrame(step) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(step);
    });
    io.observe(svg.current!);
    const push = (force: number) => {
      speed = Math.max(-3.2, Math.min(3.2, speed + force * 0.22));
    };
    kick.current = push;
    const onMove = (e: PointerEvent) => {
      if (lastX !== null) {
        const dx = e.clientX - lastX;
        if (Math.abs(dx) > 1) push(Math.max(-3, Math.min(3, -dx * 0.05)));
      }
      lastX = e.clientX;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    push(6);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  useEffect(() => kick.current(7), [accent]);

  return (
    <svg ref={svg} viewBox="0 0 200 300" aria-hidden="true" className={`overflow-visible ${className}`}>
      <defs>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: mix(accent, 255, 0.42), ...ease }} />
          <stop offset="0.5" style={{ stopColor: mix(accent, 255, 0.08), ...ease }} />
          <stop offset="1" style={{ stopColor: mix(accent, 0, 0.42), ...ease }} />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7d5f26" />
          <stop offset="0.18" stopColor="#c9a45c" />
          <stop offset="0.34" stopColor="#fbf0d2" />
          <stop offset="0.55" stopColor="#c9a45c" />
          <stop offset="0.86" stopColor="#7a5c24" />
          <stop offset="1" stopColor="#b08c48" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="0.12" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.85" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.3" />
        </linearGradient>
        <radialGradient id={`${id}d`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <rect x="52" y="112" width="96" height="158" rx="7" />
        </clipPath>
      </defs>

      <ellipse cx="100" cy="284" rx="80" ry="9" fill={`url(#${id}d)`} />
      <rect x="44" y="104" width="112" height="174" rx="12" fill="#0c0b0a" fillOpacity="0.55" stroke="#f0e2bd" strokeOpacity="0.6" strokeWidth="1.1" />
      <g clipPath={`url(#${id}c)`}>
        <g ref={liquid}>
          <rect x="-20" y="138" width="240" height="190" fill={`url(#${id}l)`} />
          <rect x="-20" y="138" width="240" height="3.5" fill="#fff" opacity="0.4" />
        </g>
        <rect x="97" y="104" width="6" height="150" fill="#fff" opacity="0.1" />
      </g>
      <rect x="44" y="104" width="112" height="174" rx="12" fill={`url(#${id}s)`} />

      <rect x="70" y="170" width="60" height="68" fill="#f5efe2" />
      <rect x="73" y="173" width="54" height="62" fill="none" stroke="#a98543" strokeWidth="0.8" />
      <text x="100" y="196" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fill="#14120f" letterSpacing="2">
        M·A
      </text>
      <line x1="84" y1="204" x2="116" y2="204" stroke="#a98543" strokeWidth="0.8" />
      <text x="100" y="217" textAnchor="middle" fontFamily="Georgia, serif" fontSize="6.5" fill="#14120f" textLength="46" lengthAdjust="spacingAndGlyphs">
        EAU DE PARFUM
      </text>
      <text x="100" y="228" textAnchor="middle" fontFamily="Georgia, serif" fontSize="6" fill="#6b5a35">
        {size} ML
      </text>

      <rect x="80" y="82" width="40" height="24" fill={`url(#${id}g)`} />
      <g ref={cap}>
        <rect x="70" y="36" width="60" height="52" rx="5" fill={`url(#${id}g)`} />
        <rect x="70" y="36" width="60" height="5" rx="2.5" fill="#fff" opacity="0.35" />
        <line x1="70" y1="62" x2="130" y2="62" stroke="#5e4518" strokeOpacity="0.45" strokeWidth="0.8" />
      </g>
      <g ref={drops} fill="#fffaf0">
        {Array.from({ length: 26 }, (_, i) => (
          <circle key={i} cx="100" cy="38" r={0.5 + (i % 4) * 0.35} opacity="0" />
        ))}
      </g>
    </svg>
  );
}
