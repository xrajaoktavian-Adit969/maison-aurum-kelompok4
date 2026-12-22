import type { ComponentType, ReactNode } from 'react';
import clsx from 'clsx';
import { ArrowDownIcon, ArrowUpIcon } from '@heroicons/react/24/solid';

export function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  note,
  decoration,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  delta?: number | null; // persen vs bulan lalu
  note?: string;
  decoration?: ReactNode;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className="card-lux relative overflow-hidden p-5">
      <div className="pointer-events-none absolute -right-2 bottom-0 h-24 w-16 opacity-80">{decoration}</div>
      <div className="relative flex items-center gap-3">
        <Icon className="h-7 w-7 text-gold-600" />
        <p className="text-sm text-stone-600">{label}</p>
      </div>
      <p className="relative mt-2 font-display text-4xl font-semibold text-stone-900">{value}</p>
      <p className="relative mt-2 flex items-center gap-1 text-xs">
        {typeof delta === 'number' ? (
          <span className={clsx('flex items-center gap-0.5 font-medium', up ? 'text-emerald-700' : 'text-rose-700')}>
            {up ? <ArrowUpIcon className="h-3 w-3" /> : <ArrowDownIcon className="h-3 w-3" />}
            {up ? '+' : ''}
            {delta.toFixed(1).replace('.', ',')}%
          </span>
        ) : null}
        <span className="text-stone-500">{note}</span>
      </p>
    </div>
  );
}
