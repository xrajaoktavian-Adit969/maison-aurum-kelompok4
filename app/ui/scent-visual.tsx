'use client';

import { useEffect, useRef } from 'react';
import { GOLD, setAroma } from '@/app/ui/aroma';
import { LiveBottle, type LiveBottleHandle } from '@/app/ui/live-bottle';
import { Mist, type MistHandle } from '@/app/ui/mist';

// Botol di tengah kabut sewarna parfumnya. Klik untuk menyemprot.
export function ScentVisual({ accent, size, name, className = '' }: { accent: string; size: number; name?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const mist = useRef<MistHandle>(null);
  const bottle = useRef<LiveBottleHandle>(null);

  useEffect(() => {
    setAroma(accent);
    return () => setAroma(GOLD);
  }, [accent]);

  const spray = () => {
    const at = bottle.current?.press();
    const b = box.current?.getBoundingClientRect();
    if (at && b) mist.current?.spray((at.x - b.left) / b.width, (at.y - b.top) / b.height);
  };

  return (
    <div ref={box} className={`relative isolate flex items-center justify-center overflow-hidden ${className}`}>
      <Mist ref={mist} accent={accent} className="-z-10" />
      <button
        type="button"
        onClick={spray}
        aria-label={name ? `Semprot ${name}` : 'Semprot parfum'}
        className="group flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 py-6"
      >
        <LiveBottle
          ref={bottle}
          accent={accent}
          size={size}
          className="min-h-0 w-auto flex-1 animate-float"
        />
        <span className="text-sm text-cream/80 underline-offset-4 group-hover:underline">Klik untuk menyemprot</span>
      </button>
    </div>
  );
}
