import Link from 'next/link';
import { auth } from '@/auth';
import { fetchFeaturedProducts, fetchLatestReviews } from '@/app/lib/data';
import { Bottle } from '@/app/ui/bottle';
import { ProductCard } from '@/app/ui/product-card';
import { Reveal } from '@/app/ui/reveal';
import { Stars } from '@/app/ui/stars';

const NOTES = ['Oud', 'Amber', 'Mawar Bulgaria', 'Vanila Bourbon', 'Sandalwood', 'Bergamot', 'Melati Sambac', 'Musk Putih', 'Saffron', 'Iris'];

const categories = [
  { href: '/produk?kategori=pria', title: 'Pria', desc: 'Oud, kayu, dan rempah yang berkarakter', accent: '#5a3a1e' },
  { href: '/produk?kategori=wanita', title: 'Wanita', desc: 'Bunga, ambar, dan manis yang anggun', accent: '#a2334f' },
  { href: '/produk?kategori=unisex', title: 'Unisex', desc: 'Netral, modern, dan tak lekang waktu', accent: '#3d3550' },
];

const pyramid = [
  { t: 'Nada Atas', d: 'Kesan pertama yang segar. Terasa dalam 15 menit pertama: citrus, rempah, dan buah.' },
  { t: 'Nada Tengah', d: 'Jantung parfum. Bunga, rempah, dan kayu yang muncul setelah nada atas memudar.' },
  { t: 'Nada Dasar', d: 'Jejak yang bertahan berjam-jam: ambar, vanila, musk, dan kayu hangat.' },
];

export default async function HomePage() {
  const session = await auth();
  const [featured, reviews] = await Promise.all([fetchFeaturedProducts(session?.user?.id), fetchLatestReviews(3)]);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-gold-600/20">
        <div className="pointer-events-none absolute -left-40 top-0 h-[600px] w-[600px] rounded-full bg-gold-500/10 blur-[120px]" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-[500px] w-[500px] animate-glow rounded-full bg-gold-500/15 blur-[110px]" />
        <div className="relative mx-auto grid min-h-[86vh] max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:px-8">
          <div>
            <p className="eyebrow animate-fade-up">Haute Parfumerie · Koleksi 2026</p>
            <h1
              className="mt-6 animate-fade-up font-display text-5xl font-medium leading-[1.05] md:text-7xl"
              style={{ animationDelay: '150ms' }}
            >
              Aroma yang <span className="gold-text italic">abadi</span>,<br />
              kesan yang tak terlupakan.
            </h1>
            <p
              className="mt-7 max-w-md animate-fade-up text-base font-light leading-relaxed text-cream/60"
              style={{ animationDelay: '300ms' }}
            >
              Diracik dari oud, mawar, dan ambar pilihan. Setiap botol adalah cerita yang menunggu untuk dikenakan.
            </p>
            <div className="mt-10 flex flex-wrap gap-4 animate-fade-up" style={{ animationDelay: '450ms' }}>
              <Link href="/produk" className="btn-gold">
                Jelajahi Koleksi
              </Link>
              <Link href="/produk?kategori=wanita" className="btn-outline">
                Parfum Wanita
              </Link>
            </div>
            <dl className="mt-14 flex gap-10 animate-fade-up" style={{ animationDelay: '600ms' }}>
              {[['12+', 'Aroma Signature'], ['100%', 'Bahan Premium'], ['24 jam', 'Wangi Bertahan']].map(([n, l]) => (
                <div key={l}>
                  <dt className="font-display text-3xl text-gold-300">{n}</dt>
                  <dd className="mt-1 text-[10px] uppercase tracking-[0.25em] text-cream/40">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto flex h-[420px] w-full max-w-md items-center justify-center md:h-[560px]">
            <div className="absolute h-[380px] w-[380px] rounded-full border border-gold-500/20 md:h-[480px] md:w-[480px]" />
            <div className="absolute h-[300px] w-[300px] rounded-full border border-gold-500/10 md:h-[380px] md:w-[380px]" />
            <div className="absolute h-72 w-72 animate-glow rounded-full bg-gold-500/20 blur-3xl" />
            <Bottle accent="#b8862c" size={100} className="relative h-full w-auto animate-float drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)]" />
          </div>
        </div>
      </section>

      {/* MARQUEE NOTES */}
      <div className="overflow-hidden border-b border-gold-600/20 bg-ink-900 py-5">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
          {[...NOTES, ...NOTES].map((n, i) => (
            <span key={i} className="flex items-center gap-12 font-display text-2xl italic text-gold-400/70">
              {n} <span className="text-gold-600">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* KATEGORI */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <Reveal className="text-center">
          <p className="eyebrow">Pilih Karakter Anda</p>
          <h2 className="mt-4 font-display text-4xl md:text-5xl">Belanja Berdasarkan Kategori</h2>
          <div className="divider-gold mt-6" />
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {categories.map((c, i) => (
            <Reveal key={c.title} delay={i * 120}>
              <Link
                href={c.href}
                className="group card-lux relative flex h-80 items-end overflow-hidden p-8 transition duration-500 hover:border-gold-400/60"
              >
                <div
                  className="absolute inset-0 opacity-40 transition duration-700 group-hover:opacity-70"
                  style={{ background: `radial-gradient(circle at 75% 30%, ${c.accent}, transparent 60%)` }}
                />
                <Bottle
                  accent={c.accent}
                  size={50}
                  className="absolute -right-2 top-4 h-56 w-auto opacity-90 transition duration-700 group-hover:-translate-y-2 group-hover:rotate-3"
                />
                <div className="relative">
                  <h3 className="font-display text-4xl">{c.title}</h3>
                  <p className="mt-2 max-w-[14rem] text-sm text-cream/55">{c.desc}</p>
                  <span className="mt-5 inline-block text-[11px] uppercase tracking-[0.25em] text-gold-400 transition-all group-hover:tracking-[0.35em]">
                    Lihat Koleksi →
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* UNGGULAN */}
      <section className="border-y border-gold-600/15 bg-ink-900 py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal className="text-center">
            <p className="eyebrow">Pilihan Kurator</p>
            <h2 className="mt-4 font-display text-4xl md:text-5xl">Koleksi Unggulan</h2>
            <div className="divider-gold mt-6" />
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={i * 100}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-14 text-center">
            <Link href="/produk" className="btn-outline">
              Lihat Semua Parfum
            </Link>
          </Reveal>
        </div>
      </section>

      {/* PIRAMIDA AROMA */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <Reveal className="text-center">
          <p className="eyebrow">Seni Meracik Aroma</p>
          <h2 className="mt-4 font-display text-4xl md:text-5xl">Tiga Lapisan, Satu Cerita</h2>
          <div className="divider-gold mt-6" />
        </Reveal>
        <div className="mt-14 grid gap-px bg-gold-600/20 md:grid-cols-3">
          {pyramid.map((s, i) => (
            <Reveal key={s.t} delay={i * 120} className="bg-ink p-10 text-center">
              <span className="font-display text-6xl text-gold-500/40">0{i + 1}</span>
              <h3 className="mt-3 font-display text-2xl text-gold-300">{s.t}</h3>
              <p className="mt-4 text-sm leading-relaxed text-cream/55">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ULASAN */}
      {reviews.length > 0 && (
        <section className="border-t border-gold-600/15 bg-ink-900 py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <Reveal className="text-center">
              <p className="eyebrow">Kata Mereka</p>
              <h2 className="mt-4 font-display text-4xl md:text-5xl">Ulasan Pelanggan</h2>
              <div className="divider-gold mt-6" />
            </Reveal>
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {reviews.map((r, i) => (
                <Reveal key={r.id} delay={i * 120}>
                  <figure className="card-lux h-full p-8">
                    <Stars rating={r.rating} />
                    <blockquote className="mt-5 font-display text-xl italic leading-relaxed text-cream/85">
                      “{r.comment}”
                    </blockquote>
                    <figcaption className="mt-6 text-xs uppercase tracking-[0.2em] text-gold-400">
                      {r.user_name}
                      <span className="block pt-1 normal-case tracking-normal text-cream/40">
                        tentang{' '}
                        <Link href={`/produk/${r.product_slug}`} className="underline-offset-4 hover:underline">
                          {r.product_name}
                        </Link>
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="relative overflow-hidden px-5 py-28 text-center">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-500/15 blur-[100px]" />
        <Reveal className="relative">
          <h2 className="mx-auto max-w-2xl font-display text-4xl leading-tight md:text-6xl">
            Temukan <span className="gold-text italic">aroma signature</span> Anda hari ini
          </h2>
          <Link href="/produk" className="btn-gold mt-10">
            Mulai Berbelanja
          </Link>
        </Reveal>
      </section>
    </>
  );
}
