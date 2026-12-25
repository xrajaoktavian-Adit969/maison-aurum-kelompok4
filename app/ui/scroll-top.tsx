'use client';

import { useEffect } from 'react';

// Setelah tombol seperti "Tambah ke Keranjang", posisi gulir halaman lama ikut terbawa. Ini mengembalikannya ke atas.
export function ScrollTop() {
  useEffect(() => window.scrollTo({ top: 0, behavior: 'instant' }), []);
  return null;
}
