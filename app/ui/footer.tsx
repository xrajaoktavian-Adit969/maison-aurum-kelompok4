import Link from 'next/link';
import { SITE } from '@/app/lib/site';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-gold-600/25 bg-ink-900">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-3 md:px-8">
        <div>
          <p className="gold-text font-display text-3xl font-semibold uppercase tracking-[0.25em]">{SITE.name}</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/50">
            Rumah parfum yang meracik aroma terbaik dari bahan pilihan, untuk setiap momen berharga Anda.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-5">Jelajahi</p>
          <ul className="space-y-3 text-sm text-cream/65">
            <li><Link href="/produk" className="hover:text-gold-300">Semua Koleksi</Link></li>
            <li><Link href="/produk?kategori=pria" className="hover:text-gold-300">Parfum Pria</Link></li>
            <li><Link href="/produk?kategori=wanita" className="hover:text-gold-300">Parfum Wanita</Link></li>
            <li><Link href="/produk?kategori=unisex" className="hover:text-gold-300">Parfum Unisex</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-5">Dikerjakan oleh</p>
          <ul className="space-y-3 text-sm text-cream/65">
            {SITE.members.map((m) => (
              <li key={m.nim}>
                {m.name} <span className="text-cream/35">| {m.nim}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs text-cream/35">Teknik Informatika · Universitas Islam As-Syafi&apos;iyah</p>
        </div>
      </div>
      <div className="border-t border-gold-600/15 py-6 text-center text-[11px] uppercase tracking-[0.25em] text-cream/30">
        © {new Date().getFullYear()} {SITE.name} · Project Web Technology
      </div>
    </footer>
  );
}
