import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { fetchCart } from '@/app/lib/data';
import { formatRupiah } from '@/app/lib/utils';
import { CheckoutForm } from '@/app/ui/checkout-form';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  const session = await auth();
  const items = await fetchCart(session!.user.id);
  if (items.length === 0) redirect('/keranjang');
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
      <h1 className="font-display text-5xl">
        <span className="gold-text italic">Checkout</span>
      </h1>
      <div className="divider-gold !mx-0 mt-6" />

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="eyebrow mb-6">Data Pengiriman</p>
          <CheckoutForm defaultName={session?.user?.name ?? ''} />
        </div>

        <aside className="card-lux h-fit space-y-4 p-8">
          <p className="eyebrow">Pesanan Anda</p>
          <ul className="divide-y divide-gold-600/15">
            {items.map((i) => (
              <li key={i.product_id} className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-cream/80">
                  {i.name} <span className="text-cream/40">× {i.quantity}</span>
                </span>
                <span className="text-cream/65">{formatRupiah(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-end justify-between border-t border-gold-600/25 pt-5">
            <span className="text-xs uppercase tracking-[0.2em]">Total</span>
            <span className="font-display text-3xl text-gold-300">{formatRupiah(total)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
