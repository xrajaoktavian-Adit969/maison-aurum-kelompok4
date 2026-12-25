'use client';

import { useEffect } from 'react';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div role="alert" className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="eyebrow">Gangguan sementara</p>
      <h1 className="mt-4 font-display text-5xl md:text-6xl">
        Halaman <span className="gold-text italic">belum bisa dibuka</span>
      </h1>
      <p className="mt-4 max-w-md text-cream/60">
        Data toko gagal dimuat. Periksa koneksi internet Anda, lalu coba lagi.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <button onClick={reset} className="btn-gold">
          Coba Lagi
        </button>
        {/* Link biasa supaya halaman dimuat ulang dari awal */}
        <a href="/" className="btn-outline">
          Ke Beranda
        </a>
      </div>
      {error.digest && <p className="mt-8 text-xs text-cream/40">Kode: {error.digest}</p>}
    </div>
  );
}
