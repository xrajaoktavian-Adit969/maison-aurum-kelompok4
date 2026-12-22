import type { Metadata } from 'next';
import Link from 'next/link';
import { auth } from '@/auth';
import { fetchWishlist } from '@/app/lib/data';
import { ProductCard } from '@/app/ui/product-card';

export const metadata: Metadata = { title: 'Wishlist' };

export default async function WishlistPage() {
  const session = await auth();
  const items = await fetchWishlist(session!.user.id);

  return (
    <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
      <h1 className="font-display text-5xl">
        Parfum <span className="gold-text italic">Impian</span>
      </h1>
      <div className="divider-gold !mx-0 mt-6" />

      {items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-3xl text-cream/70">Wishlist Anda masih kosong</p>
          <p className="mt-3 text-sm text-cream/40">Tekan ikon hati pada parfum yang Anda sukai.</p>
          <Link href="/produk" className="btn-gold mt-8">
            Jelajahi Koleksi
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
