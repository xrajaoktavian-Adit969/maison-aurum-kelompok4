import clsx from 'clsx';
import { ORDER_STATUSES } from '@/app/lib/site';

export function StatusBadge({ status }: { status: string }) {
  const s = ORDER_STATUSES.find((x) => x.value === status);
  return (
    <span
      className={clsx(
        'inline-block border px-3 py-1 text-[10px] uppercase tracking-[0.15em]',
        s?.color ?? 'border-cream/30 text-cream/70',
      )}
    >
      {s?.label ?? status}
    </span>
  );
}
