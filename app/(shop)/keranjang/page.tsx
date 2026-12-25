import type { Metadata } from 'next';
import Link from 'next/link';
import { auth } from '@/auth';
import { removeFromCart, setCartQty } from '@/app/lib/actions';
import { fetchActiveOrders, fetchCart } from '@/app/lib/data';
import { formatDate, formatRupiah } from '@/app/lib/utils';
import { StatusBadge } from '@/app/ui/status-badge';
import { ProductVisual } from '@/app/ui/product-visual';
import { ScrollTop } from '@/app/ui/scroll-top';

export const metadata: Metadata = { title: 'Keranjang' };

export default async function CartPage() {
  const session = await auth();
  const [items, orders] = await Promise.all([fetchCart(session!.user.id), fetchActiveOrders(session!.user.id)]);
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
      <ScrollTop />
      <h1 className="font-display text-5xl">
        Keranjang <span className="gold-text italic">Belanja</span>
      </h1>
      <div className="divider-gold !mx-0 mt-6" />

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-display text-3xl text-cream/70">Keranjang Anda masih kosong</p>
          {orders.length > 0 && (
            <p className="mt-3 text-sm text-cream/50">
              Barang yang sudah di-checkout pindah ke <span className="text-gold-300">Pesanan Saya</span> di bawah ini.
            </p>
          )}
          <Link href="/produk" className="btn-gold mt-8">
            Mulai Berbelanja
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px]">
          <ul className="divide-y divide-gold-600/20 border-y border-gold-600/20">
            {items.map((it) => (
              <li key={it.product_id} className="flex gap-5 py-6">
                <Link
                  href={`/produk/${it.slug}`}
                  className="block h-32 w-24 shrink-0 bg-[radial-gradient(ellipse_at_50%_35%,#2a251c_0%,#0d0c0b_75%)] p-2"
                >
                  <ProductVisual accent={it.accent} imageUrl={it.image_url} size={it.size_ml} name={it.name} />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:gap-4">
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <Link href={`/produk/${it.slug}`} className="font-display text-2xl hover:text-gold-300">
                        {it.name}
                      </Link>
                      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-cream/40">
                        {it.category} · {it.size_ml} ml
                      </p>
                    </div>
                    <p className="shrink-0 font-display text-xl text-gold-300">{formatRupiah(it.price * it.quantity)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center border border-gold-600/40">
                      <form action={setCartQty.bind(null, it.product_id, it.quantity - 1)}>
                        <button className="h-10 w-10 text-lg text-gold-300 transition hover:bg-gold-500/10" aria-label="Kurangi">
                          −
                        </button>
                      </form>
                      <span className="w-10 text-center text-sm">{it.quantity}</span>
                      <form action={setCartQty.bind(null, it.product_id, it.quantity + 1)}>
                        <button
                          disabled={it.quantity >= it.stock}
                          className="h-10 w-10 text-lg text-gold-300 transition hover:bg-gold-500/10 disabled:opacity-30"
                          aria-label="Tambah"
                        >
                          +
                        </button>
                      </form>
                    </div>
                    <form action={removeFromCart.bind(null, it.product_id)}>
                      <button className="text-xs uppercase tracking-[0.2em] text-cream/40 transition hover:text-rose-300">
                        Hapus
                      </button>
                    </form>
                  </div>
                  {it.quantity >= it.stock && (
                    <p className="mt-2 text-xs text-amber-300">Jumlah maksimal sesuai stok ({it.stock}).</p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <aside className="card-lux h-fit space-y-5 p-8">
            <p className="eyebrow">Ringkasan</p>
            <div className="flex justify-between text-sm text-cream/65">
              <span>Subtotal</span>
              <span>{formatRupiah(total)}</span>
            </div>
            <div className="flex justify-between text-sm text-cream/65">
              <span>Ongkos kirim</span>
              <span className="text-emerald-300">Gratis</span>
            </div>
            <div className="flex items-end justify-between border-t border-gold-600/25 pt-5">
              <span className="text-xs uppercase tracking-[0.2em]">Total</span>
              <span className="font-display text-3xl text-gold-300">{formatRupiah(total)}</span>
            </div>
            <Link href="/checkout" className="btn-gold w-full">
              Lanjut ke Checkout
            </Link>
            <Link href="/produk" className="block text-center text-xs uppercase tracking-[0.2em] text-cream/45 hover:text-gold-300">
              ← Lanjut belanja
            </Link>
          </aside>
        </div>
      )}

      {/* Pesanan yang sudah di-checkout dan masih diproses */}
      {orders.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Sudah Di-checkout</p>
              <h2 className="mt-2 font-display text-3xl">Pesanan Saya</h2>
            </div>
            <Link href="/pesanan" className="text-xs uppercase tracking-[0.2em] text-gold-400 hover:text-gold-200">
              Semua pesanan →
            </Link>
          </div>
          <ul className="mt-6 space-y-4">
            {orders.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/pesanan/${o.id}`}
                  className="card-lux flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4 transition hover:border-gold-400/60"
                >
                  <div className="w-full min-w-0 sm:flex-1">
                    <p className="text-xs uppercase tracking-[0.2em] text-gold-400">
                      Pesanan #{o.id.slice(0, 8).toUpperCase()} · {formatDate(o.created_at)}
                    </p>
                    <p className="mt-2 truncate text-cream/85">{o.items}</p>
                    {o.status === 'menunggu' && (
                      <p className="mt-1 text-xs text-cream/45">Menunggu konfirmasi pembayaran dari admin.</p>
                    )}
                  </div>
                  <StatusBadge status={o.status} />
                  <p className="font-display text-2xl text-gold-300">{formatRupiah(o.total)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
