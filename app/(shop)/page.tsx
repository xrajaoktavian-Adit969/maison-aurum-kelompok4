import Link from 'next/link';
import { auth } from '@/auth';
import { fetchFeaturedProducts, fetchLatestReviews, fetchProducts } from '@/app/lib/data';
import { Bottle } from '@/app/ui/bottle';
import { ProductCard } from '@/app/ui/product-card';
import { Reveal } from '@/app/ui/reveal';
import { ScentStage, type Scent } from '@/app/ui/scent-stage';
import { ScentTimeline } from '@/app/ui/scent-timeline';
import { Stars } from '@/app/ui/stars';

const categories = [
  { href: '/produk?kategori=pria', title: 'Pria', desc: 'Oud, kayu, dan rempah yang berkarakter', accent: '#7a4a22' },
  { href: '/produk?kategori=wanita', title: 'Wanita', desc: 'Bunga, ambar, dan manis yang anggun', accent: '#a2334f' },
  { href: '/produk?kategori=unisex', title: 'Unisex', desc: 'Netral, modern, dan tak lekang waktu', accent: '#4f4478' },
];

export default async function HomePage() {
  const session = await auth();
  const userId = session?.user?.id;
  const [featured, rated, reviews] = await Promise.all([
    fetchFeaturedProducts(userId, 7),
    fetchProducts({ sort: 'rating' }, userId),
    fetchLatestReviews(3),
  ]);

  // Hanya kolom yang dipakai panggung yang dikirim ke browser
  const scents: Scent[] = (featured.length ? featured : rated.products.slice(0, 7)).map((p) => ({
    slug: p.slug,
    name: p.name,
    description: p.description,
    price: p.price,
    size_ml: p.size_ml,
    accent: p.accent,
    image_url: p.image_url,
    top_notes: p.top_notes,
    heart_notes: p.heart_notes,
    base_notes: p.base_notes,
  }));

  return (
    <>
      {scents.length > 0 ? (
        <ScentStage scents={scents} />
      ) : (
        <section className="mx-auto max-w-7xl px-5 py-28 md:px-8">
          <h1 className="max-w-2xl font-display text-5xl leading-tight md:text-7xl">Aroma yang abadi, kesan yang tak terlupakan.</h1>
          <p className="mt-6 text-cream/75">Koleksi parfum sedang disiapkan.</p>
        </section>
      )}

      {/* Kategori: panel yang ditunjuk melebar */}
      <section aria-label="Kategori parfum" className="flex flex-col md:h-[34rem] md:flex-row">
        {categories.map((c) => (
          <Link
            key={c.title}
            href={c.href}
            className="group relative flex h-60 items-end overflow-hidden p-7 md:items-start transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-auto md:flex-[1_1_0%] md:p-10 md:hover:grow-[1.7] md:focus-visible:grow-[1.7]"
            style={{
              background: `linear-gradient(155deg, color-mix(in oklab, ${c.accent} 92%, #fff), color-mix(in oklab, ${c.accent} 45%, #0a0a0a))`,
            }}
          >
            <Bottle
              accent={c.accent}
              size={50}
              className="absolute -bottom-10 -right-4 h-72 w-auto rotate-[14deg] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-6 group-hover:rotate-[4deg] md:-bottom-24 md:h-[29rem]"
            />
            <div className="relative">
              <h2 className="font-display text-5xl text-cream md:text-6xl">{c.title}</h2>
              <p className="mt-2 max-w-[12rem] text-cream/90 md:max-w-xs">{c.desc}</p>
            </div>
          </Link>
        ))}
      </section>

      {rated.products.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <h2 className="font-display text-4xl md:text-6xl">Rating tertinggi dari pembeli</h2>
            <Link href="/produk" className="text-gold-300 underline underline-offset-8 hover:text-gold-200">
              Lihat semua {rated.total} parfum
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {rated.products.slice(0, 4).map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="border-t border-gold-600/20 bg-ink-900">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <h2 className="text-balance font-display text-4xl leading-tight md:text-6xl">Aromanya berubah sepanjang hari</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-cream/75">
            Geser garis waktunya. Ini gambaran umum, hasilnya bisa berbeda di tiap kulit.
          </p>
          <div className="mt-12">
            <ScentTimeline />
          </div>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <h2 className="font-display text-4xl md:text-6xl">Kata mereka yang sudah memakai</h2>
          <div className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.id} className="border-t-2 pt-6" style={{ borderColor: r.product_accent }}>
                <Stars rating={r.rating} />
                <blockquote className="mt-4 font-display text-2xl leading-snug text-cream">“{r.comment}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-4 text-sm text-cream/75">
                  <Bottle accent={r.product_accent} size={50} className="h-16 w-auto" />
                  <span>
                    {r.user_name}
                    <Link href={`/produk/${r.product_slug}`} className="block text-gold-300 underline-offset-4 hover:underline">
                      {r.product_name}
                    </Link>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
