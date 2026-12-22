import clsx from 'clsx';
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from '@heroicons/react/24/solid';
import type { MonthRow } from '@/app/lib/admin-data';
import { MONTHS_LONG, formatRupiah, percentChange } from '@/app/lib/utils';

// Riset bulanan: pendapatan tiap bulan dan naik/turunnya dibanding bulan sebelumnya
export function MonthlyReport({ months, year, upToMonth }: { months: MonthRow[]; year: number; upToMonth: number }) {
  const shown = months.filter((m) => m.month <= upToMonth);
  const total = shown.reduce((s, m) => s + m.revenue, 0);
  const withData = shown.filter((m) => m.revenue > 0);
  const best = withData.length ? withData.reduce((a, b) => (b.revenue > a.revenue ? b : a)) : null;
  const worst = withData.length ? withData.reduce((a, b) => (b.revenue < a.revenue ? b : a)) : null;

  const last = shown[shown.length - 1];
  const lastChange = last ? percentChange(last.revenue, last.prevRevenue) : null;

  return (
    <section className="card-lux p-6">
      <h2 className="font-display text-2xl font-semibold text-stone-900">Riset Pendapatan Bulanan {year}</h2>
      <p className="mt-1 text-sm text-stone-500">
        Pendapatan dihitung dari pesanan yang sudah dibayar. Naik berarti pendapatan lebih besar dari bulan sebelumnya.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-[#f8efdb] p-4">
          <p className="text-xs uppercase tracking-wider text-stone-500">Total {year}</p>
          <p className="mt-1 font-display text-2xl font-semibold text-stone-900">{formatRupiah(total)}</p>
        </div>
        <div className="rounded-xl bg-[#eef5e8] p-4">
          <p className="text-xs uppercase tracking-wider text-stone-500">Bulan terbaik</p>
          <p className="mt-1 font-display text-2xl font-semibold text-stone-900">
            {best ? MONTHS_LONG[best.month - 1] : '—'}
          </p>
          {best && <p className="text-xs text-stone-500">{formatRupiah(best.revenue)}</p>}
        </div>
        <div className="rounded-xl bg-[#fbeeea] p-4">
          <p className="text-xs uppercase tracking-wider text-stone-500">Bulan terendah</p>
          <p className="mt-1 font-display text-2xl font-semibold text-stone-900">
            {worst ? MONTHS_LONG[worst.month - 1] : '—'}
          </p>
          {worst && <p className="text-xs text-stone-500">{formatRupiah(worst.revenue)}</p>}
        </div>
      </div>

      {last && lastChange !== null && (
        <p className="mt-5 text-sm text-stone-700">
          Pendapatan <b>{MONTHS_LONG[last.month - 1]}</b>{' '}
          <span className={lastChange >= 0 ? 'font-semibold text-emerald-700' : 'font-semibold text-rose-700'}>
            {lastChange >= 0 ? 'naik' : 'turun'} {Math.abs(lastChange).toFixed(1).replace('.', ',')}%
          </span>{' '}
          dibanding bulan sebelumnya.
        </p>
      )}

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-[#f3e8d3] text-xs uppercase tracking-wider text-stone-600">
            <tr>
              <th className="rounded-l-lg p-3 font-medium">Bulan</th>
              <th className="p-3 font-medium">Pesanan</th>
              <th className="p-3 font-medium">Pendapatan</th>
              <th className="p-3 font-medium">Perubahan</th>
              <th className="rounded-r-lg p-3 font-medium">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe3c8]">
            {shown.map((m) => {
              const change = percentChange(m.revenue, m.prevRevenue);
              const state =
                m.prevRevenue === null
                  ? 'awal'
                  : m.revenue > m.prevRevenue
                    ? 'naik'
                    : m.revenue < m.prevRevenue
                      ? 'turun'
                      : 'tetap';
              return (
                <tr key={m.month}>
                  <td className="p-3 font-medium text-stone-800">{MONTHS_LONG[m.month - 1]}</td>
                  <td className="p-3 text-stone-600">{m.orders}</td>
                  <td className="p-3 font-medium text-stone-900">{formatRupiah(m.revenue)}</td>
                  <td className="p-3">
                    {change === null ? (
                      <span className="text-stone-400">—</span>
                    ) : (
                      <span className={clsx('font-medium', change >= 0 ? 'text-emerald-700' : 'text-rose-700')}>
                        {change >= 0 ? '+' : ''}
                        {change.toFixed(1).replace('.', ',')}%
                      </span>
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={clsx(
                        'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium',
                        state === 'naik' && 'bg-[#e3f1dc] text-emerald-800',
                        state === 'turun' && 'bg-[#fbe4de] text-rose-800',
                        (state === 'tetap' || state === 'awal') && 'bg-[#f1ebdd] text-stone-600',
                      )}
                    >
                      {state === 'naik' && <ArrowUpIcon className="h-3 w-3" />}
                      {state === 'turun' && <ArrowDownIcon className="h-3 w-3" />}
                      {(state === 'tetap' || state === 'awal') && <MinusIcon className="h-3 w-3" />}
                      {state === 'naik' ? 'Naik' : state === 'turun' ? 'Turun' : state === 'tetap' ? 'Tetap' : 'Awal data'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
