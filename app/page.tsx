import { SITE } from '@/app/lib/site';

// Halaman sementara. Akan diganti oleh halaman toko (branch adit-toko).
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="gold-text font-display text-5xl uppercase tracking-[0.25em]">{SITE.name}</p>
      <p className="mt-4 text-sm uppercase tracking-[0.3em] text-cream/50">Website sedang dibangun · Kelompok 4</p>
    </main>
  );
}
