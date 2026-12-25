'use client';

import { useEffect, useRef } from 'react';
import { isStill } from '@/app/ui/motion';

// Jaring emas di belakang botol (Vanta.js NET)
export function Net({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isStill()) return;
    let stop: (() => void) | undefined;
    let gone = false;
    import('@/app/ui/vanta-net')
      .then(({ startNet }) => {
        if (!gone && ref.current) stop = startNet(ref.current);
      })
      .catch(() => {}); // tanpa WebGL, kabut atau warna latarnya tetap tampil
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`} />;
}
