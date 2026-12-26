# Maison Aurum (Kelompok 4, Web Technology)

Website penjualan parfum mewah. Next.js 16 + Neon Postgres + NextAuth. Website: https://maison-aurum-kelompok4.vercel.app

## Anggota dan branch (Feature Branch Workflow)

| Anggota | Branch | Modul |
|---|---|---|
| Adit Ramadhan (S3420230033) | `adit-toko` | Halaman toko: beranda, katalog, detail parfum, wishlist, keranjang, checkout, pesanan, ulasan |
| Dimas Malikusshaleh (S3420230025) | `dimas-login` | Login, daftar akun, logout, proteksi halaman, role admin/pelanggan |
| Dendi Yusro Romadon (S3420230013) | `dendi-dashboard` | Dashboard admin: statistik, grafik bulanan, kelola produk dan stok, kelola transaksi |

`main` berisi website lengkap, dan itulah yang tampil di Vercel. Setiap modul dikerjakan di branch masing-masing lalu digabung ke `main` lewat Pull Request.

## Menjalankan

```
npm install
npm run setup        (membuat .env, lalu isi POSTGRES_URL)
npm run seed         (membuat tabel dan data awal)
npm run dev
```

`npm run seed` menampilkan password admin satu kali saat akun admin pertama dibuat. Untuk menggantinya kapan saja:

```
npm run ganti-password
```

## Tes otomatis

Setiap Pull Request dites otomatis di GitHub (tab Actions): login, pendaftaran, hak akses, checkout, stok, kelola produk, dan tampilan HP. Tes memakai database sementara, bukan database website.

Menjalankan di laptop butuh Postgres lokal:

```
npx playwright install chromium
npm run build
TEST_DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/postgres npm test
```

## Keamanan login

Setelah 5 kali gagal untuk satu akun, login dari jaringan yang sama dikunci 15 menit. Tabel `login_attempts` dibuat otomatis.
