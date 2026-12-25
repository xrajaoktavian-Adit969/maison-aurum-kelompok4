'use client';

import { useEffect, useRef } from 'react';
import type { AnimationItem } from 'lottie-web';
import { isStill } from '@/app/ui/motion';

const FILES = {
  antar: () => import('@/app/lottie/antar.json'),
  bayar: () => import('@/app/lottie/bayar.json'),
  batal: () => import('@/app/lottie/batal.json'),
};

// Animasi Lottie yang berulang pelan. Dimuat saat hampir terlihat dan berhenti saat di luar layar.
export function Lottie({ name, className = '' }: { name: keyof typeof FILES; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const still = isStill();
    let anim: AnimationItem | undefined;
    let gone = false;
    let loading = false;

    const load = async () => {
      loading = true;
      const [{ default: lottie }, data] = await Promise.all([import('lottie-web/build/player/lottie_light'), FILES[name]()]);
      if (gone) return;
      anim = lottie.loadAnimation({
        container: el,
        renderer: 'svg',
        loop: true,
        autoplay: !still,
        // Disalin, karena lottie mengubah data yang diterimanya
        animationData: structuredClone(data.default),
      });
      anim.setSpeed(0.6);
      if (still) anim.goToAndStop(60, true);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !loading) load();
        if (anim && !still) {
          if (e.isIntersecting) anim.play();
          else anim.pause();
        }
      },
      { rootMargin: '150px' },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      anim?.destroy();
    };
  }, [name]);

  return <div ref={ref} aria-hidden="true" data-lottie={name} className={`aspect-[4/3] ${className}`} />;
}
