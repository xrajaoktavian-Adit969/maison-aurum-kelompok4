import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { updateOrderStatus } from '@/app/lib/admin-actions';
import { fetchOrder } from '@/app/lib/data';
import { ORDER_STATUSES } from '@/app/lib/site';
import { formatDate, formatRupiah } from '@/app/lib/utils';
import { StatusBadge } from '@/app/ui/status-badge';

export const metadata: Metadata = { title: 'Detail Transaksi' };

export default async function AdminOrderDetail(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const data = await fetchOrder(id);
  if (!data) notFound();
  const { order, items } = data;

  return (
    <div className="max-w-3xl space-y-8">
      <Link href="/admin/pesanan" className="text-xs uppercase tracking-[0.2em] text-cream/45 hover:text-gold-300">
        ← Semua Transaksi
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">#{order.id.slice(0, 8).toUpperCase()}</p>
          <h1 className="mt-2 font-display text-4xl">Detail Transaksi</h1>
          <p className="mt-1 text-sm text-cream/45">{formatDate(order.created_at)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="card-lux divide-y divide-gold-600/15">
        {items.map((i) => (
          <div key={i.id} className="flex justify-between gap-4 p-5 text-sm">
            <span>
              {i.name} <span className="text-cream/40">× {i.quantity}</span>
            </span>
            <span className="text-cream/65">{formatRupiah(i.price * i.quantity)}</span>
          </div>
        ))}
        <div className="flex items-end justify-between p-5">
          <span className="text-xs uppercase tracking-[0.2em]">Total</span>
          <span className="font-display text-3xl text-gold-300">{formatRupiah(order.total)}</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card-lux p-6">
          <p className="eyebrow mb-3">Pelanggan</p>
          <p>{order.customer_name}</p>
          <p className="text-sm text-cream/50">{order.customer_email}</p>
          <p className="mt-3 text-sm text-cream/80">{order.shipping_name} · {order.shipping_phone}</p>
          <p className="text-sm leading-relaxed text-cream/55">{order.shipping_address}</p>
        </div>
        <div className="card-lux p-6">
          <p className="eyebrow mb-3">Pembayaran</p>
          <p>{order.payment_method}</p>
          {order.status !== 'dibatalkan' && (
            <form action={updateOrderStatus.bind(null, order.id)} className="mt-5 space-y-3">
              <label className="label-lux" htmlFor="status">Ubah Status</label>
              <select id="status" name="status" defaultValue={order.status} className="input-lux">
                {ORDER_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
              <button className="btn-gold btn-sm">Simpan Status</button>
              <p className="text-xs text-cream/35">Membatalkan pesanan akan mengembalikan stok.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
