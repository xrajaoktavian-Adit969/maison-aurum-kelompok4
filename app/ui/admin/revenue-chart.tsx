import clsx from 'clsx';
import type { MonthRow } from '@/app/lib/admin-data';
import { MONTHS_SHORT, formatRupiah, percentChange } from '@/app/lib/utils';

// Skala sumbu Y yang rapi (dalam juta rupiah)
function niceScale(maxRupiah: number) {
  const maxJt = Math.max(maxRupiah / 1_000_000, 0.5);
  const steps = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
  const step = steps.find((s) => maxJt / s <= 5) ?? 5000;
  const top = Math.ceil(maxJt / step) * step;
  return { top, step };
}

const axisLabel = (jt: number) => (jt >= 1000 ? `${jt / 1000} M` : jt === 0 ? '0' : `${String(jt).replace('.', ',')} jt`);

// Grafik batang pendapatan per bulan. Emas = naik dari bulan lalu, rose = turun.
export function RevenueChart({ months, upToMonth }: { months: MonthRow[]; upToMonth: number }) {
  const max = Math.max(...months.map((m) => m.revenue), 0);
  const { top, step } = niceScale(max);
  const ticks: number[] = [];
  for (let v = 0; v <= top + 0.0001; v += step) ticks.push(Number(v.toFixed(2)));

  return (
    <div>
      <div className="mt-6 flex pt-3">
        <div className="relative h-64 w-14 shrink-0">
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-2 translate-y-1/2 text-[11px] text-stone-500"
              style={{ bottom: `${(t / top) * 100}%` }}
            >
              {axisLabel(t)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative h-64 border-b border-l border-[#e6d6b4]">
            {ticks.map((t) => (
              <div
                key={t}
                className="absolute left-0 right-0 border-t border-dashed border-[#efe3c8]"
                style={{ bottom: `${(t / top) * 100}%` }}
              />
            ))}
            <div className="absolute inset-0 flex items-end gap-1 px-1 sm:gap-3 sm:px-3">
              {months.map((m) => {
                const future = m.month > upToMonth;
                const pct = (m.revenue / (top * 1_000_000)) * 100;
                const change = percentChange(m.revenue, m.prevRevenue);
                const down = m.prevRevenue !== null && m.revenue < m.prevRevenue;
                return (
                  <div key={m.month} className="group relative flex h-full flex-1 items-end">
                    <div
                      className={clsx(
                        'relative w-full rounded-t-xl transition-all duration-300 group-hover:brightness-110',
                        down ? 'bg-gradient-to-t from-[#b0705f] to-[#ecc7b9]' : 'bg-gradient-to-t from-[#9a6f1f] to-[#e6c785]',
                        future && 'opacity-0',
                      )}
                      style={{ height: m.revenue > 0 ? `${Math.max(pct, 1.5)}%` : '3px' }}
                    >
                      {!future && (
                        <span
                          className={clsx(
                            'pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-lg bg-stone-900 px-3 py-2 text-xs leading-5 text-white opacity-0 shadow-xl transition group-hover:opacity-100',
                            // Bulan di tepi grafik membuka ke dalam, supaya tidak keluar layar
                            m.month <= 4 ? 'left-0' : m.month >= 9 ? 'right-0' : 'left-1/2 -translate-x-1/2',
                          )}
                        >
                          <b>{MONTHS_SHORT[m.month - 1]}</b>: {formatRupiah(m.revenue)}
                          <br />
                          {change === null ? (
                            <span className="text-stone-300">{m.orders} pesanan</span>
                          ) : (
                            <span className={down ? 'text-[#fda4af]' : 'text-[#86efac]'}>
                              {down ? '▼ turun' : '▲ naik'} {Math.abs(change).toFixed(1).replace('.', ',')}% · {m.orders} pesanan
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex gap-1 px-1 pt-2 sm:gap-3 sm:px-3">
            {months.map((m) => (
              <span key={m.month} className="min-w-0 flex-1 text-center text-[11px] text-stone-500 sm:text-xs">
                <span className="hidden sm:inline">{MONTHS_SHORT[m.month - 1]}</span>
                <abbr title={MONTHS_SHORT[m.month - 1]} className="no-underline sm:hidden">
                  {MONTHS_SHORT[m.month - 1][0]}
                </abbr>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-5 text-xs text-stone-600">
        <span className="flex items-center gap-2">
          <i className="h-3 w-3 rounded-sm bg-gradient-to-t from-[#9a6f1f] to-[#e6c785]" /> Naik dari bulan lalu
        </span>
        <span className="flex items-center gap-2">
          <i className="h-3 w-3 rounded-sm bg-gradient-to-t from-[#b0705f] to-[#ecc7b9]" /> Turun dari bulan lalu
        </span>
      </div>
    </div>
  );
}
