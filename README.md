# Maison Aurum (Kelompok 4, Web Technology)

Website penjualan parfum mewah. Next.js 15 + Neon Postgres + NextAuth.

## Anggota dan branch (Feature Branch Workflow)

| Anggota | Branch | Modul |
|---|---|---|
| Adit Ramadhan (S3420230033) | `adit-toko` | Halaman toko: beranda, katalog, detail parfum, wishlist, keranjang, checkout, pesanan, ulasan |
| Dimas Malikusshaleh (S3420230025) | `dimas-login` | Login, daftar akun, logout, proteksi halaman, role admin/pelanggan |
| Dendi Yusro Romadon (S3420230013) | `dendi-dashboard` | Dashboard admin: statistik, grafik bulanan, kelola produk dan stok, kelola transaksi |

`main` hanya berisi kerangka dasar (konfigurasi, database, komponen bersama). Setiap modul dikerjakan di branch masing-masing lalu digabung ke `main` lewat Pull Request.

## Menjalankan

```
npm install
npm run setup        (membuat .env, lalu isi POSTGRES_URL)
npm run seed         (membuat tabel dan data awal)
npm run dev
```
