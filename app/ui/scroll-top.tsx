'use client';

import { useEffect } from 'react';

// Setelah tombol seperti "Tambah ke Keranjang", posisi gulir halaman lama ikut terbawa. Ini mengembalikannya ke atas.
export function ScrollTop() {
  useEffect(() => {
    // Pakai kurung kurawal: di Chrome terbaru scrollTo mengembalikan Promise, dan React menganggapnya fungsi pembersih
    const keAtas = () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    keAtas();
    // Gulir halus dari halaman lama yang belum selesai bisa menggeser 1px sesudahnya, jadi diulang di frame berikutnya
    const frame = requestAnimationFrame(keAtas);
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}
