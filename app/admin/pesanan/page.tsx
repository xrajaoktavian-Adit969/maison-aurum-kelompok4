import type { Metadata } from 'next';
import Link from 'next/link';
import clsx from 'clsx';
import { updateOrderStatus } from '@/app/lib/admin-actions';
import { fetchAdminOrders } from '@/app/lib/admin-data';
import { formatDate, formatRupiah } from '@/app/lib/utils';
import { ORDER_STATUSES } from '@/app/lib/site';
import { Pagination } from '@/app/ui/pagination';

export const metadata: Metadata = { title: 'Transaksi' };

export default async function AdminOrders(props: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const sp = await props.searchParams;
  const status = sp.status ?? 'semua';
  const page = Number(sp.page) || 1;
  const { orders, totalPages } = await fetchAdminOrders(status, page);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Manajemen</p>
        <h1 className="mt-2 font-display text-4xl">Transaksi</h1>
      </div>

      <nav className="flex flex-wrap gap-2">
        {[{ value: 'semua', label: 'Semua' }, ...ORDER_STATUSES].map((s) => (
          <Link
            key={s.value}
            href={s.value === 'semua' ? '/admin/pesanan' : `/admin/pesanan?status=${s.value}`}
            className={clsx(
              'border px-4 py-2 text-[11px] uppercase tracking-[0.15em] transition',
              status === s.value
                ? 'border-gold-400 bg-gold-500 text-ink'
                : 'border-gold-600/30 text-cream/65 hover:border-gold-400 hover:text-gold-300',
            )}
          >
            {s.label}
          </Link>
        ))}
      </nav>

      <div className="card-lux overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-gold-600/25 text-[11px] uppercase tracking-[0.2em] text-gold-400">
            <tr>
              <th className="p-4 font-medium">Pesanan</th>
              <th className="p-4 font-medium">Pelanggan</th>
              <th className="p-4 font-medium">Total</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Ubah Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold-600/15">
            {orders.length === 0 && (
              <tr>
                <td colSpan={5} className="p-10 text-center text-cream/45">
                  Belum ada transaksi.
                </td>
              </tr>
            )}
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-gold-500/5">
                <td className="p-4">
                  <Link href={`/admin/pesanan/${o.id}`} className="text-gold-300 hover:underline">
                    #{o.id.slice(0, 8).toUpperCase()}
                  </Link>
                  <p className="text-xs text-cream/40">
                    {formatDate(o.created_at)} · {o.item_count} botol
                  </p>
                </td>
                <td className="p-4">
                  <p>{o.customer_name}</p>
                  <p className="text-xs text-cream/40">{o.customer_email}</p>
                </td>
                <td className="p-4 font-display text-lg text-gold-300">{formatRupiah(o.total)}</td>
                <td className="p-4 text-xs">{ORDER_STATUSES.find((s) => s.value === o.status)?.label ?? o.status}</td>
                <td className="p-4">
                  {o.status === 'dibatalkan' ? (
                    <span className="text-xs text-cream/35">Terkunci</span>
                  ) : (
                    <form action={updateOrderStatus.bind(null, o.id)} className="flex gap-2">
                      <select name="status" defaultValue={o.status} className="input-lux !w-44 !py-2 text-xs">
                        {ORDER_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      <button className="btn-outline btn-sm">Simpan</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination totalPages={totalPages} current={page} basePath="/admin/pesanan" params={{ status: status === 'semua' ? '' : status }} />
    </div>
  );
}
