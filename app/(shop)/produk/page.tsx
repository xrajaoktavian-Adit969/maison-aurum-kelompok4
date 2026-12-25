import type { Metadata } from 'next';
import Link from 'next/link';
import clsx from 'clsx';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { auth } from '@/auth';
import { fetchProducts } from '@/app/lib/data';
import { ProductCard } from '@/app/ui/product-card';
import { Pagination } from '@/app/ui/pagination';
import { Reveal } from '@/app/ui/reveal';

export const metadata: Metadata = { title: 'Koleksi Parfum' };

const tabs = [
  { v: '', l: 'Semua' },
  { v: 'pria', l: 'Pria' },
  { v: 'wanita', l: 'Wanita' },
  { v: 'unisex', l: 'Unisex' },
];

export default async function CatalogPage(props: {
  searchParams: Promise<{ q?: string; kategori?: string; sort?: string; page?: string }>;
}) {
  const sp = await props.searchParams;
  const q = sp.q?.trim() ?? '';
  const kategori = sp.kategori ?? '';
  const sort = sp.sort ?? '';
  const page = Number(sp.page) || 1;

  const session = await auth();
  const { products, totalPages, total } = await fetchProducts({ q, kategori, sort, page }, session?.user?.id);

  const tabHref = (v: string) => {
    const p = new URLSearchParams();
    if (v) p.set('kategori', v);
    if (q) p.set('q', q);
    if (sort) p.set('sort', sort);
    const s = p.toString();
    return s ? `/produk?${s}` : '/produk';
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
      <div className="text-center">
        <p className="eyebrow animate-fade-up">Katalog</p>
        <h1 className="mt-4 animate-fade-up font-display text-5xl md:text-6xl" style={{ animationDelay: '120ms' }}>
          Koleksi <span className="gold-text italic">Parfum</span>
        </h1>
        <div className="divider-gold mt-6" />
      </div>

      <div className="mt-12 flex flex-col gap-6 border-y border-gold-600/20 py-5 lg:flex-row lg:items-center lg:justify-between">
        <nav className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Link
              key={t.v}
              href={tabHref(t.v)}
              className={clsx(
                'border px-5 py-2 text-xs uppercase tracking-[0.2em] transition',
                kategori === t.v
                  ? 'border-gold-400 bg-gold-500 text-ink'
                  : 'border-gold-600/30 text-cream/70 hover:border-gold-400 hover:text-gold-300',
              )}
            >
              {t.l}
            </Link>
          ))}
        </nav>

        <form method="get" className="flex flex-col gap-3 sm:flex-row">
          {kategori && <input type="hidden" name="kategori" value={kategori} />}
          <div className="relative">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-400" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Cari nama atau aroma…"
              className="input-lux !py-2.5 pl-10 sm:w-64"
            />
          </div>
          <select name="sort" defaultValue={sort} className="input-lux !py-2.5 sm:w-48">
            <option value="">Terbaru</option>
            <option value="termurah">Harga Terendah</option>
            <option value="termahal">Harga Tertinggi</option>
            <option value="rating">Rating Tertinggi</option>
          </select>
          <button className="btn-outline btn-sm !py-3" type="submit">
            Terapkan
          </button>
        </form>
      </div>

      <p className="mt-6 text-xs uppercase tracking-[0.2em] text-cream/40">{total} parfum ditemukan</p>

      {products.length === 0 ? (
        <div className="py-28 text-center">
          <p className="font-display text-3xl text-cream/70">Parfum tidak ditemukan</p>
          <p className="mt-3 text-sm text-cream/40">Coba kata kunci atau kategori lain.</p>
          <Link href="/produk" className="btn-outline mt-8">
            Reset Pencarian
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 90}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      )}

      <Pagination
        totalPages={totalPages}
        current={page}
        basePath="/produk"
        params={{ q, kategori, sort }}
      />
    </div>
  );
}
