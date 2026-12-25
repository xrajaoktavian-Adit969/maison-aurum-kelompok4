'use client';

import { useEffect } from 'react';

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div role="alert" className="card-lux mx-auto mt-10 max-w-lg p-10 text-center">
      <h1 className="font-display text-3xl font-semibold text-stone-900">Data belum bisa dimuat</h1>
      <p className="mt-3 text-stone-600">Koneksi ke database terputus atau perubahan gagal disimpan. Coba lagi sebentar lagi.</p>
      <button onClick={reset} className="btn-gold mt-8">
        Coba Lagi
      </button>
      {error.digest && <p className="mt-6 text-xs text-stone-500">Kode: {error.digest}</p>}
    </div>
  );
}
