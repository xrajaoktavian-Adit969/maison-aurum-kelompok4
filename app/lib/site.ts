// Ubah nama toko & anggota kelompok di sini, otomatis berubah di seluruh website.
export const SITE = {
  name: 'Maison Aurum',
  tagline: 'Parfum Mewah Indonesia',
  members: [
    { name: 'Adit Ramadhan', nim: 'S3420230033' },
    { name: 'Dendi Yusro Romadon', nim: 'S3420230013' },
    { name: 'Dimas Malikusshaleh', nim: 'S3420230025' },
  ],
};

export const CATEGORIES = [
  { value: 'pria', label: 'Pria' },
  { value: 'wanita', label: 'Wanita' },
  { value: 'unisex', label: 'Unisex' },
] as const;

export const ORDER_STATUSES = [
  { value: 'menunggu', label: 'Menunggu Pembayaran', color: 'text-amber-300 border-amber-300/40' },
  { value: 'dibayar', label: 'Dibayar', color: 'text-sky-300 border-sky-300/40' },
  { value: 'dikirim', label: 'Dikirim', color: 'text-violet-300 border-violet-300/40' },
  { value: 'selesai', label: 'Selesai', color: 'text-emerald-300 border-emerald-300/40' },
  { value: 'dibatalkan', label: 'Dibatalkan', color: 'text-rose-300 border-rose-300/40' },
] as const;

export const PAYMENT_METHODS = ['Transfer Bank', 'E-Wallet', 'Bayar di Tempat (COD)'] as const;
