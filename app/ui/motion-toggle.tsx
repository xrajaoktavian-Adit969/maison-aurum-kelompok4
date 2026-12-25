'use client';

import { useEffect, useState } from 'react';
import { isStill, reducedByDevice, setMotion } from '@/app/ui/motion';

// Hanya tampil kalau efek animasi dimatikan di pengaturan perangkat
export function MotionToggle({ className = '' }: { className?: string }) {
  const [state, setState] = useState<'normal' | 'diam' | 'nyala'>('normal');
  useEffect(() => setState(!reducedByDevice() ? 'normal' : isStill() ? 'diam' : 'nyala'), []);

  if (state === 'normal') return null;
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-cream/85 ${className}`}>
      {state === 'diam' && <span>Animasi dimatikan oleh pengaturan perangkat.</span>}
      <button
        type="button"
        onClick={() => setMotion(state === 'diam')}
        className={
          state === 'diam'
            ? 'min-h-11 bg-cream px-5 font-medium text-ink transition hover:bg-white'
            : 'min-h-11 underline underline-offset-4 hover:text-cream'
        }
      >
        {state === 'diam' ? 'Nyalakan animasi' : 'Matikan animasi'}
      </button>
    </div>
  );
}
