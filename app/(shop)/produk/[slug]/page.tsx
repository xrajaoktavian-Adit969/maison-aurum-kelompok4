import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { addToCart } from '@/app/lib/actions';
import { fetchProductBySlug, fetchProductReviews, fetchUserReview } from '@/app/lib/data';
import { formatDate, formatRupiah } from '@/app/lib/utils';
import { ProductVisual } from '@/app/ui/product-visual';
import { ReviewForm } from '@/app/ui/review-form';
import { Stars } from '@/app/ui/stars';
import { WishlistButton } from '@/app/ui/wishlist-button';
import { SubmitButton } from '@/app/ui/submit-button';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await fetchProductBySlug(slug);
  if (!p) return { title: 'Parfum tidak ditemukan' };
  return { title: p.name, description: p.description || undefined };
}

export default async function ProductDetailPage(props: Props) {
  const { slug } = await props.params;
  const session = await auth();
  const userId = session?.user?.id;

  const product = await fetchProductBySlug(slug, userId);
  if (!product) notFound();

  const [reviews, myReview] = await Promise.all([
    fetchProductReviews(product.id),
    userId ? fetchUserReview(product.id, userId) : Promise.resolve(undefined),
  ]);

  const soldOut = product.stock < 1;
  const notes = [
    { label: 'Nada Atas', value: product.top_notes },
    { label: 'Nada Tengah', value: product.heart_notes },
    { label: 'Nada Dasar', value: product.base_notes },
  ].filter((n) => n.value);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <nav className="mb-8 [overflow-wrap:anywhere] text-xs uppercase tracking-[0.2em] text-cream/40">
        <Link href="/" className="hover:text-gold-300">Beranda</Link> /{' '}
        <Link href="/produk" className="hover:text-gold-300">Koleksi</Link> /{' '}
        <Link href={`/produk?kategori=${product.category}`} className="hover:text-gold-300">{product.category}</Link> /{' '}
        <span className="text-gold-400">{product.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-2">
        {/* Visual */}
        <div className="relative flex aspect-square items-center justify-center overflow-hidden border border-gold-600/25 bg-[radial-gradient(ellipse_at_50%_40%,#2a251c_0%,#0d0c0b_75%)] lg:aspect-[4/5]">
          <div className="absolute h-3/4 w-3/4 animate-glow rounded-full bg-gold-500/15 blur-3xl" />
          <div className="relative h-4/5 w-3/5 animate-float">
            <ProductVisual accent={product.accent} imageUrl={product.image_url} size={product.size_ml} name={product.name} />
          </div>
        </div>

        {/* Info */}
        <div className="animate-fade-up">
          <p className="eyebrow">
            {product.brand} · {product.category}
          </p>
          <h1 className="mt-4 font-display text-5xl leading-tight [overflow-wrap:anywhere] md:text-6xl">{product.name}</h1>
          <div className="mt-4 flex items-center gap-3 text-sm text-cream/55">
            <Stars rating={product.avg_rating} />
            <span>
              {product.review_count > 0 ? `${product.avg_rating.toFixed(1)} (${product.review_count} ulasan)` : 'Belum ada ulasan'}
            </span>
          </div>
          <p className="mt-6 font-display text-4xl text-gold-300">{formatRupiah(product.price)}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-cream/40">Eau de Parfum · {product.size_ml} ml</p>

          <div className="divider-gold !mx-0 my-8" />

          <p className="leading-relaxed text-cream/65">{product.description}</p>

          {notes.length > 0 && (
            <div className="mt-8 space-y-px bg-gold-600/20">
              {notes.map((n) => (
                <div key={n.label} className="flex items-center justify-between gap-6 bg-ink px-5 py-4">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-gold-400">{n.label}</span>
                  <span className="text-right font-display text-lg text-cream/90">{n.value}</span>
                </div>
              ))}
            </div>
          )}

          <p className="mt-8 text-sm">
            {soldOut ? (
              <span className="text-rose-300">Stok habis</span>
            ) : product.stock <= 5 ? (
              <span className="text-amber-300">Tersisa {product.stock} botol, segera pesan!</span>
            ) : (
              <span className="text-emerald-300">Tersedia ({product.stock} botol)</span>
            )}
          </p>

          <form action={addToCart.bind(null, product.id)} className="mt-5 flex flex-wrap items-stretch gap-4">
            <input
              type="number"
              name="quantity"
              defaultValue={1}
              min={1}
              max={Math.max(product.stock, 1)}
              disabled={soldOut}
              aria-label="Jumlah"
              className="input-lux !w-24 text-center"
            />
            <SubmitButton className="flex-1" pendingText="Menambahkan…">
              {soldOut ? 'Stok Habis' : 'Tambah ke Keranjang'}
            </SubmitButton>
          </form>
          <WishlistButton productId={product.id} liked={product.liked} label className="mt-4" />
        </div>
      </div>

      {/* Ulasan */}
      <section className="mt-24 border-t border-gold-600/20 pt-16">
        <h2 className="font-display text-4xl">Ulasan Pelanggan</h2>
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            {reviews.length === 0 && <p className="text-cream/45">Belum ada ulasan. Jadilah yang pertama!</p>}
            {reviews.map((r) => (
              <article key={r.id} className="card-lux p-6">
                <div className="flex items-center justify-between">
                  <Stars rating={r.rating} />
                  <time className="text-xs text-cream/35">{formatDate(r.created_at)}</time>
                </div>
                {r.comment && <p className="mt-4 text-cream/75">{r.comment}</p>}
                <p className="mt-4 text-xs uppercase tracking-[0.2em] text-gold-400">{r.user_name}</p>
              </article>
            ))}
          </div>

          <div>
            {userId ? (
              <ReviewForm productId={product.id} slug={product.slug} existing={myReview} />
            ) : (
              <div className="card-lux p-6 text-center">
                <p className="text-sm text-cream/60">Masuk untuk menulis ulasan.</p>
                <Link href="/login" className="btn-outline mt-5">
                  Masuk
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
