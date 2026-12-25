'use client';

import { useEffect } from 'react';

// Setelah tombol seperti "Tambah ke Keranjang", posisi gulir halaman lama ikut terbawa. Ini mengembalikannya ke atas.
export function ScrollTop() {
  useEffect(() => {
    // Pakai kurung kurawal: di Chrome terbaru scrollTo mengembalikan Promise, dan React menganggapnya fungsi pembersih
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  return null;
}
