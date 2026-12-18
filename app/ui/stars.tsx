'use client';

import { useState } from 'react';
import { StarIcon } from '@heroicons/react/24/solid';
import clsx from 'clsx';

export function Stars({ rating, className = 'h-4 w-4' }: { rating: number; className?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Rating ${rating} dari 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} className={clsx(className, n <= Math.round(rating) ? 'text-gold-400' : 'text-cream/15')} />
      ))}
    </span>
  );
}

// Input bintang untuk form ulasan
export function RatingInput({ defaultValue = 0 }: { defaultValue?: number }) {
  const [value, setValue] = useState(defaultValue);
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      <input type="hidden" name="rating" value={value || ''} />
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${n} bintang`}
          onMouseEnter={() => setHover(n)}
          onClick={() => setValue(n)}
          className="transition-transform hover:scale-110"
        >
          <StarIcon className={clsx('h-8 w-8', n <= (hover || value) ? 'text-gold-400' : 'text-cream/15')} />
        </button>
      ))}
    </div>
  );
}
