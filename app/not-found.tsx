import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">Kesalahan 404</p>
      <h1 className="mt-4 font-display text-6xl">
        Halaman <span className="gold-text italic">tidak ditemukan</span>
      </h1>
      <p className="mt-4 text-cream/50">Aroma yang Anda cari tidak ada di sini.</p>
      <Link href="/" className="btn-gold mt-10">
        Kembali ke Beranda
      </Link>
    </div>
  );
}
