import Link from 'next/link';
import clsx from 'clsx';
import { generatePagination } from '@/app/lib/utils';

export function Pagination({
  totalPages,
  current,
  basePath,
  params = {},
}: {
  totalPages: number;
  current: number;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;
  const href = (page: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (page > 1) sp.set('page', String(page));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Halaman">
      {current > 1 && (
        <Link href={href(current - 1)} className="btn-outline btn-sm">
          ←
        </Link>
      )}
      {generatePagination(current, totalPages).map((p, i) =>
        p === '...' ? (
          <span key={`d${i}`} className="px-2 text-cream/40">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={href(p as number)}
            className={clsx(
              'flex h-10 w-10 items-center justify-center border text-sm transition',
              p === current
                ? 'border-gold-400 bg-gold-500 text-ink'
                : 'border-gold-600/30 text-cream/70 hover:border-gold-400 hover:text-gold-300',
            )}
          >
            {p}
          </Link>
        ),
      )}
      {current < totalPages && (
        <Link href={href(current + 1)} className="btn-outline btn-sm">
          →
        </Link>
      )}
    </nav>
  );
}
