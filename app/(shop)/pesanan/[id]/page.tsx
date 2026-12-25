import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { cancelMyOrder } from '@/app/lib/actions';
import { fetchOrder } from '@/app/lib/data';
import { formatDate, formatRupiah } from '@/app/lib/utils';
import { ScrollTop } from '@/app/ui/scroll-top';
import { StatusBadge } from '@/app/ui/status-badge';

export const metadata: Metadata = { title: 'Detail Pesanan' };

export default async function OrderDetailPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ baru?: string }>;
}) {
  const { id } = await props.params;
  const { baru } = await props.searchParams;
  const session = await auth();
  const data = await fetchOrder(id, session!.user.id);
  if (!data) notFound();
  const { order, items } = data;

  return (
    <div className="mx-auto max-w-4xl px-5 py-16 md:px-8">
      {baru && <ScrollTop />}
      {baru && (
        <div className="mb-10 border border-gold-500/50 bg-gold-500/10 p-6 text-center">
          <p className="font-display text-3xl text-gold-300">Terima kasih atas pesanan Anda ✦</p>
          <p className="mt-2 text-sm text-cream/60">Pesanan kami terima dan sedang menunggu pembayaran.</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Pesanan #{order.id.slice(0, 8).toUpperCase()}</p>
          <h1 className="mt-2 font-display text-4xl">Detail Pesanan</h1>
          <p className="mt-1 text-sm text-cream/45">{formatDate(order.created_at)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="card-lux mt-10 divide-y divide-gold-600/15">
        {items.map((i) => (
          <div key={i.id} className="flex items-center justify-between gap-4 p-5 text-sm">
            <span className="text-cream/85">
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

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="card-lux p-6">
          <p className="eyebrow mb-3">Dikirim ke</p>
          <p className="text-cream/85">{order.shipping_name}</p>
          <p className="text-sm text-cream/55">{order.shipping_phone}</p>
          <p className="mt-2 text-sm leading-relaxed text-cream/55">{order.shipping_address}</p>
        </div>
        <div className="card-lux p-6">
          <p className="eyebrow mb-3">Pembayaran</p>
          <p className="text-cream/85">{order.payment_method}</p>
          {order.status === 'menunggu' && order.payment_method === 'Transfer Bank' && (
            <p className="mt-2 text-sm leading-relaxed text-cream/55">
              Transfer ke rekening contoh <span className="text-gold-300">BCA 1234567890</span> a.n. Maison Aurum. Admin akan
              memperbarui status setelah pembayaran diterima.
            </p>
          )}
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link href="/pesanan" className="btn-outline">
          ← Semua Pesanan
        </Link>
        {order.status === 'menunggu' && (
          <form action={cancelMyOrder.bind(null, order.id)}>
            <button className="btn-outline !border-rose-300/50 !text-rose-300 hover:!bg-rose-300/10">Batalkan Pesanan</button>
          </form>
        )}
      </div>
    </div>
  );
}
