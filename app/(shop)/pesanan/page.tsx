import type { Metadata } from 'next';
import Link from 'next/link';
import { auth } from '@/auth';
import { fetchUserOrders } from '@/app/lib/data';
import { formatDate, formatRupiah } from '@/app/lib/utils';
import { StatusBadge } from '@/app/ui/status-badge';

export const metadata: Metadata = { title: 'Pesanan Saya' };

export default async function OrdersPage() {
  const session = await auth();
  const orders = await fetchUserOrders(session!.user.id);

  return (
    <div className="mx-auto max-w-5xl px-5 py-16 md:px-8">
      <h1 className="font-display text-5xl">
        Pesanan <span className="gold-text italic">Saya</span>
      </h1>
      <div className="divider-gold !mx-0 mt-6" />

      {orders.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-3xl text-cream/70">Belum ada pesanan</p>
          <Link href="/produk" className="btn-gold mt-8">
            Mulai Berbelanja
          </Link>
        </div>
      ) : (
        <ul className="mt-12 space-y-4">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/pesanan/${o.id}`}
                className="card-lux flex flex-wrap items-center justify-between gap-4 p-6 transition hover:border-gold-400/60"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-gold-400">Pesanan #{o.id.slice(0, 8).toUpperCase()}</p>
                  <p className="mt-1 text-sm text-cream/50">
                    {formatDate(o.created_at)} · {o.item_count} botol
                  </p>
                </div>
                <StatusBadge status={o.status} />
                <p className="font-display text-2xl text-gold-300">{formatRupiah(o.total)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
