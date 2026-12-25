import type { Metadata } from 'next';
import Link from 'next/link';
import clsx from 'clsx';
import {
  ArrowRightIcon,
  BanknotesIcon,
  CubeIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  ShoppingCartIcon,
  TrophyIcon,
  UsersIcon,
  ChartBarIcon,
  ChartPieIcon,
} from '@heroicons/react/24/outline';
import { auth } from '@/auth';
import {
  fetchDashboardSummary,
  fetchLowStock,
  fetchMonthlyRevenue,
  fetchOrderStatusCounts,
  fetchRecentOrders,
  fetchRevenueYears,
  fetchTopProducts,
} from '@/app/lib/admin-data';
import { SITE } from '@/app/lib/site';
import { formatCompactRupiah, formatRupiah, jakartaNow, percentChange } from '@/app/lib/utils';
import { Bottle } from '@/app/ui/bottle';
import { ProductVisual } from '@/app/ui/product-visual';
import { StatusBadge } from '@/app/ui/status-badge';
import { MonthlyReport } from '@/app/ui/admin/monthly-report';
import { RevenueChart } from '@/app/ui/admin/revenue-chart';
import { StatCard } from '@/app/ui/admin/stat-card';
import { StatusDonut } from '@/app/ui/admin/status-donut';

export const metadata: Metadata = { title: 'Dashboard Admin' };

export default async function AdminDashboard(props: { searchParams: Promise<{ tahun?: string }> }) {
  const sp = await props.searchParams;
  const now = jakartaNow();
  const session = await auth();

  const years = await fetchRevenueYears();
  const yearList = Array.from(new Set([now.year, ...years])).sort((a, b) => b - a);
  const year = yearList.includes(Number(sp.tahun)) ? Number(sp.tahun) : now.year;
  const upToMonth = year === now.year ? now.month : 12;

  const [sum, months, status, top, recent, low] = await Promise.all([
    fetchDashboardSummary(),
    fetchMonthlyRevenue(year),
    fetchOrderStatusCounts(),
    fetchTopProducts(5),
    fetchRecentOrders(5),
    fetchLowStock(),
  ]);

  const revDelta = percentChange(sum.rev_cur, sum.rev_prev);
  const ordDelta = percentChange(sum.orders_cur, sum.orders_prev);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-semibold text-stone-900">Dashboard</h1>
          <p className="mt-2 text-stone-600">
            Selamat datang kembali, {session?.user?.name ?? 'Admin'}! Ini ringkasan terbaru toko {SITE.name} Anda.
          </p>
        </div>
        <Link href="/admin/produk/create" className="btn-gold !rounded-xl !normal-case !tracking-normal !text-sm">
          <PlusIcon className="h-5 w-5" /> Tambah Parfum
        </Link>
      </div>

      {/* Kartu ringkasan */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CubeIcon}
          label="Total Produk"
          value={String(sum.products_total)}
          note={sum.products_new > 0 ? `+${sum.products_new} ditambah bulan ini` : 'belum ada tambahan bulan ini'}
          decoration={<Bottle accent="#c9a45c" size={50} className="h-full w-full" />}
        />
        <StatCard
          icon={ShoppingCartIcon}
          label="Pesanan Bulan Ini"
          value={String(sum.orders_cur)}
          delta={ordDelta}
          note={ordDelta === null ? `bulan lalu: ${sum.orders_prev} pesanan` : 'dibanding bulan lalu'}
          decoration={<ShoppingCartIcon className="h-full w-full text-[#c9a45c]/30" />}
        />
        <StatCard
          icon={BanknotesIcon}
          label="Pendapatan Bulan Ini"
          value={formatCompactRupiah(sum.rev_cur)}
          delta={revDelta}
          note={revDelta === null ? `bulan lalu: ${formatCompactRupiah(sum.rev_prev)}` : 'dibanding bulan lalu'}
          decoration={<BanknotesIcon className="h-full w-full text-[#c9a45c]/30" />}
        />
        <StatCard
          icon={UsersIcon}
          label="Pelanggan Aktif"
          value={String(sum.customers_total)}
          note={sum.customers_new > 0 ? `+${sum.customers_new} pendaftar baru bulan ini` : 'akun pelanggan terdaftar'}
          decoration={<UsersIcon className="h-full w-full text-[#c9a45c]/30" />}
        />
      </div>

      {/* Grafik + status + terlaris */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.7fr_1fr_1fr]">
        <section className="card-lux p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-stone-900">
                <ChartBarIcon className="h-6 w-6 text-gold-600" /> Pendapatan Bulanan
              </h2>
              <p className="mt-1 text-sm text-stone-500">Total pendapatan penjualan tiap bulan di {year}</p>
            </div>
            <div className="flex gap-1.5">
              {yearList.map((y) => (
                <Link
                  key={y}
                  href={`/admin?tahun=${y}`}
                  className={clsx(
                    'rounded-lg border px-3 py-1.5 text-sm transition',
                    y === year
                      ? 'border-gold-600 bg-gold-500/15 font-medium text-stone-900'
                      : 'border-[#e2d2ae] text-stone-600 hover:border-gold-600',
                  )}
                >
                  {y}
                </Link>
              ))}
            </div>
          </div>
          <RevenueChart months={months} upToMonth={upToMonth} />
        </section>

        <section className="card-lux p-6">
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-stone-900">
            <ChartPieIcon className="h-6 w-6 text-gold-600" /> Pesanan per Status
          </h2>
          <StatusDonut {...status} />
        </section>

        <section className="card-lux p-6">
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-stone-900">
            <TrophyIcon className="h-6 w-6 text-gold-600" /> Parfum Terlaris
          </h2>
          <p className="mt-1 text-sm text-stone-500">Berdasarkan jumlah botol terjual</p>
          {top.length === 0 ? (
            <p className="mt-8 text-sm text-stone-500">Belum ada penjualan.</p>
          ) : (
            <ul className="mt-5 space-y-3">
              {top.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3">
                  <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-[#f3e8d3] p-0.5">
                    <ProductVisual accent={p.accent} imageUrl={p.image_url} size={p.size_ml} name={p.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-stone-900">{p.name}</p>
                    <p className="text-xs text-stone-500">{p.sales} terjual</p>
                  </div>
                  <span
                    className={clsx(
                      'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold',
                      i === 0 ? 'bg-gold-500 text-white' : 'bg-[#f1e6cc] text-stone-600',
                    )}
                  >
                    {i + 1}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Pesanan terbaru + stok menipis */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
        <section className="card-lux p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-stone-900">
                <ShoppingCartIcon className="h-6 w-6 text-gold-600" /> Pesanan Terbaru
              </h2>
              <p className="mt-1 text-sm text-stone-500">Transaksi terbaru dari toko Anda</p>
            </div>
            <Link href="/admin/pesanan" className="btn-outline btn-sm !rounded-lg !normal-case !tracking-normal !text-sm">
              Lihat Semua <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-[#f3e8d3] text-xs uppercase tracking-wider text-stone-600">
                <tr>
                  <th className="rounded-l-lg p-3 font-medium">ID Pesanan</th>
                  <th className="p-3 font-medium">Pelanggan</th>
                  <th className="p-3 font-medium">Parfum</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="rounded-r-lg p-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe3c8]">
                {recent.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-stone-500">
                      Belum ada transaksi.
                    </td>
                  </tr>
                )}
                {recent.map((o) => (
                  <tr key={o.id} className="hover:bg-[#fbf4e4]">
                    <td className="p-3">
                      <Link href={`/admin/pesanan/${o.id}`} className="font-medium text-stone-800 hover:underline">
                        #{o.id.slice(0, 8).toUpperCase()}
                      </Link>
                    </td>
                    <td className="p-3 text-stone-700">{o.customer_name}</td>
                    <td className="p-3 text-stone-700">
                      {o.first_item}
                      {o.kinds > 1 && <span className="text-stone-400"> +{o.kinds - 1} lainnya</span>}
                    </td>
                    <td className="p-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="whitespace-nowrap p-3 text-right font-medium text-stone-900">{formatRupiah(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card-lux p-6">
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-stone-900">
            <ExclamationTriangleIcon className="h-6 w-6 text-gold-600" /> Peringatan Stok
          </h2>
          <p className="mt-1 text-sm text-stone-500">Parfum dengan stok hampir habis</p>
          {low.length === 0 ? (
            <p className="mt-8 text-sm text-stone-500">Semua stok aman.</p>
          ) : (
            <ul className="mt-5 divide-y divide-[#efe3c8]">
              {low.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/produk/${p.id}/edit`} className="flex items-center gap-3 py-3 hover:opacity-80">
                    <div className="h-11 w-9 shrink-0 overflow-hidden rounded-lg bg-[#f3e8d3] p-0.5">
                      <ProductVisual accent={p.accent} imageUrl={p.image_url} size={p.size_ml} name={p.name} />
                    </div>
                    <span className="flex-1 truncate text-stone-800">{p.name}</span>
                    <span className="rounded-lg bg-[#fbe4de] px-3 py-1 text-xs font-medium text-rose-800">
                      {p.stock === 0 ? 'Habis' : `Stok: ${p.stock}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <MonthlyReport months={months} year={year} upToMonth={upToMonth} />
    </div>
  );
}
