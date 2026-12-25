'use client';

import { useEffect, useRef } from 'react';
import { Bars3Icon } from '@heroicons/react/24/outline';

// Menu HP. Menutup sendiri setelah link diklik, saat layar di luar menu disentuh, atau dengan Esc.
export function MobileMenu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = () => ref.current?.removeAttribute('open');
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <details ref={ref} className="group relative xl:hidden">
      <summary
        aria-label="Menu"
        className="flex cursor-pointer list-none items-center text-gold-300 [&::-webkit-details-marker]:hidden"
      >
        <Bars3Icon className="h-7 w-7" />
      </summary>
      <div
        className="absolute -right-1 top-12 w-56 border border-gold-600/30 bg-ink-800 p-5 shadow-2xl"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) ref.current?.removeAttribute('open');
        }}
      >
        {children}
      </div>
    </details>
  );
}
