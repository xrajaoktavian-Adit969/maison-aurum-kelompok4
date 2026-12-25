'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { annotate } from 'rough-notation';
import { isStill } from '@/app/ui/motion';

type Kind = 'highlight' | 'underline' | 'circle';

// Menandai kata penting seperti dicoret spidol saat judulnya terlihat (Rough Notation).
// Judul pembungkusnya perlu class "relative" supaya coretan ikut bergeser bersama teks.
export function Mark({ children, type = 'highlight', color, delay = 250 }: { children: ReactNode; type?: Kind; color: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const still = isStill();
    const note = annotate(el, {
      type,
      color,
      animate: !still,
      animationDuration: 1100,
      multiline: true,
      iterations: 2,
      strokeWidth: type === 'highlight' ? undefined : 3,
      padding: type === 'circle' ? 10 : [2, 6],
    });
    let timer: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        // Font harus siap dulu, kalau tidak coretannya meleset
        document.fonts.ready.then(() => (timer = setTimeout(() => note.show(), still ? 0 : delay)));
      },
      { threshold: 1, rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      note.remove();
    };
  }, [type, color, delay]);

  return (
    <span ref={ref} className="relative">
      {children}
    </span>
  );
}
