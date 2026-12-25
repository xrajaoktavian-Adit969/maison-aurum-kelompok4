'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { glow, type RGB } from '@/app/ui/color';
import { getAroma, onAroma } from '@/app/ui/aroma';

const CELL = 7;
const css = (c: RGB, k: number, white = 0, a = 1) =>
  `rgba(${c.map((v) => Math.round(Math.min(1, v * k + (1 - v * k) * white) * 255)).join()},${a})`;

type Drop = { x: number; y: number; vx: number; vy: number; r: number };

// Menu atas: tabung kaca berisi parfum. Permukaannya disimulasikan sebagai deretan pegas,
// jadi kursor, klik, dan guliran halaman benar-benar membuat ombak yang merambat.
export function LiquidBar({ children }: { children: ReactNode }) {
  const tube = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const path = usePathname();
  const splash = useRef<(x: number, force: number) => void>(() => {});

  useEffect(() => {
    const el = tube.current!;
    const canvas = canvasRef.current!;
    const g = canvas.getContext('2d');
    if (!g) return;

    let W = 1;
    let H = 1;
    let h = new Float32Array(2);
    let v = new Float32Array(2);
    let hover: HTMLElement | null = null;
    let color = glow(getAroma());
    let goal = color;
    let resting = goal;
    const drops: Drop[] = [];
    const bubbles = Array.from({ length: 30 }, () => ({ u: Math.random(), k: Math.random(), r: 1 + Math.random() * 3.6, s: 0.25 + Math.random() * 0.6 }));

    const size = () => {
      const k = Math.min(devicePixelRatio || 1, 2);
      W = el.clientWidth;
      H = el.clientHeight;
      canvas.width = Math.round(W * k);
      canvas.height = Math.round(H * k);
      g.setTransform(k, 0, 0, k, 0, 0);
      const n = Math.ceil(W / CELL) + 2;
      if (n !== h.length) {
        h = new Float32Array(n);
        v = new Float32Array(n);
      }
    };
    const push = (x: number, force: number, wide = 26) => {
      const c = x / CELL;
      const r = wide / CELL;
      for (let i = Math.max(0, Math.floor(c - r * 2)); i < Math.min(v.length, c + r * 2); i++) v[i] += force * Math.exp(-(((i - c) / r) ** 2));
    };
    splash.current = (x, force) => {
      push(x, force, 34);
      for (let i = 0; i < 14; i++) drops.push({ x: x + (Math.random() - 0.5) * 40, y: H * 0.6, vx: (Math.random() - 0.5) * 150, vy: -90 - Math.random() * 130, r: 1 + Math.random() * 2.4 });
    };

    const swell = (node: Element | null) => {
      if (!node) return null;
      const b = node.getBoundingClientRect();
      if (!b.width) return null;
      return { x: b.left + b.width / 2 - el.getBoundingClientRect().left, w: b.width * 0.62 };
    };

    const level = (i: number, t: number) => {
      const x = i * CELL;
      return H * 0.79 - h[i] + Math.sin(x / 92 + t * 1.5) * 2.1 + Math.sin(x / 37 - t * 2.3) * 1.2;
    };
    const fill = (t: number, shift: number, lift: number) => {
      g.beginPath();
      g.moveTo(0, H);
      for (let i = 0; i < h.length; i++) g.lineTo(i * CELL, level(i, t + shift) - lift);
      g.lineTo(W, H);
      g.closePath();
    };

    let raf = 0;
    let last = 0;
    let pending = 0;
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(34, ms - last) / 1000;
      last = ms;
      const t = ms / 1000;
      color = color.map((c, i) => c + (goal[i] - c) * Math.min(1, dt * 3.2)) as RGB;

      // Ombak naik di menu yang aktif, dan lebih tinggi di menu yang ditunjuk
      const on = swell(el.querySelector('[aria-current=page]'));
      const over = swell(hover);
      // Langkah tetap 1/60 detik, supaya ombaknya stabil di layar secepat atau selambat apa pun
      pending = Math.min(4, pending + dt * 60);
      for (; pending >= 1; pending--) {
        for (let i = 0; i < h.length; i++) {
          const x = i * CELL;
          let want = 0;
          if (on) want += H * (over ? 0.14 : 0.26) * Math.exp(-(((x - on.x) / on.w) ** 2));
          if (over) want += H * 0.42 * Math.exp(-(((x - over.x) / over.w) ** 2));
          const a = h[Math.max(0, i - 1)];
          const b = h[Math.min(h.length - 1, i + 1)];
          v[i] = (v[i] + (want - h[i]) * 0.022 + (a + b - 2 * h[i]) * 0.24) * 0.965;
        }
        for (let i = 0; i < h.length; i++) h[i] = Math.max(-H * 0.16, Math.min(H * 0.62, h[i] + v[i]));
      }

      g.clearRect(0, 0, W, H);
      fill(t, 1.7, 5);
      g.fillStyle = css(color, 0.95, 0.12, 0.3);
      g.fill();
      fill(t, 0, 0);
      const grad = g.createLinearGradient(0, H * 0.25, 0, H);
      grad.addColorStop(0, css(color, 0.98));
      grad.addColorStop(0.62, css(color, 1.02));
      grad.addColorStop(1, css(color, 0.5));
      g.fillStyle = grad;
      g.fill();

      g.beginPath();
      for (let i = 0; i < h.length; i++) g.lineTo(i * CELL, level(i, t));
      g.strokeStyle = css(color, 1.2, 0.55);
      g.lineWidth = 1.8;
      g.stroke();

      g.strokeStyle = css(color, 1.1, 0.65, 0.75);
      g.lineWidth = 1;
      for (const b of bubbles) {
        b.k += dt * b.s * 0.55;
        const x = b.u * W + Math.sin(t * 2 + b.r * 9) * 3;
        const top = level(Math.min(h.length - 1, Math.max(0, Math.round(x / CELL))), t) + b.r + 1;
        const y = H + 4 - b.k * (H + 4 - top);
        if (b.k >= 1) Object.assign(b, { k: 0, u: Math.random() });
        g.beginPath();
        g.arc(x, y, b.r * (0.6 + b.k * 0.4), 0, Math.PI * 2);
        g.stroke();
      }

      g.fillStyle = css(color, 1.15, 0.35);
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += 620 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const c = Math.round(d.x / CELL);
        if (c < 0 || c >= h.length || (d.vy > 0 && d.y > level(c, t))) {
          if (c >= 0 && c < h.length) v[c] -= 0.5;
          drops.splice(i, 1);
          continue;
        }
        g.beginPath();
        g.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        g.fill();
      }
    };

    const at = (e: PointerEvent) => e.clientX - el.getBoundingClientRect().left;
    const move = (e: PointerEvent) => push(at(e), Math.max(-1.2, Math.min(1.2, Math.abs(e.movementX) * 0.05)));
    const over = (e: Event) => {
      const link = (e.target as HTMLElement).closest<HTMLElement>('[data-swell]');
      hover = link;
      goal = link?.dataset.swell ? glow(link.dataset.swell) : resting;
    };
    const leave = () => {
      hover = null;
      goal = resting;
    };
    const down = (e: PointerEvent) => splash.current(at(e), -3.2);
    let lastY = scrollY;
    const scroll = () => {
      const dy = Math.max(-60, Math.min(60, scrollY - lastY));
      lastY = scrollY;
      // Badan cairan terlempar ke satu sisi lalu berayun balik
      for (let i = 0; i < v.length; i++) v[i] += (i / v.length - 0.5) * dy * 0.035;
    };

    const ro = new ResizeObserver(size);
    ro.observe(el);
    const off = onAroma((hex) => {
      resting = glow(hex);
      if (!hover?.dataset.swell) goal = resting;
      push(W * 0.5, 1.6, 120);
    });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerover', over);
    el.addEventListener('focusin', over);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('focusout', leave);
    el.addEventListener('pointerdown', down);
    window.addEventListener('scroll', scroll, { passive: true });
    size();
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      off();
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerover', over);
      el.removeEventListener('focusin', over);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('focusout', leave);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('scroll', scroll);
    };
  }, []);

  // Pindah halaman: cairan bergolak dari tengah
  useEffect(() => {
    splash.current((tube.current?.clientWidth ?? 0) / 2, 2.4);
  }, [path]);

  return (
    <header className="pointer-events-none sticky top-0 z-50 px-2 pt-3 sm:px-5">
      <div className="pointer-events-auto relative mx-auto max-w-[84rem]">
        <span aria-hidden="true" className="tube-cap left-0" />
        <span aria-hidden="true" className="tube-cap right-0 -scale-x-100" />
        <div ref={tube} className="tube mx-3 sm:mx-9">
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full rounded-[inherit]" />
          <span aria-hidden="true" className="tube-shine" />
          <div className="relative flex h-full items-center justify-between gap-3 px-3.5 sm:px-7">{children}</div>
        </div>
      </div>
    </header>
  );
}
