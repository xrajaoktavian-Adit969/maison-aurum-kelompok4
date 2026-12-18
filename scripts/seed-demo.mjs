// Membuat DATA DEMO pesanan 12 bulan supaya grafik pendapatan di dashboard admin terlihat hidup.
//   npm run seed:demo           -> tambah pesanan demo (sekali saja)
//   npm run seed:demo:hapus     -> hapus semua pesanan demo
// Pesanan demo diberi tanda "[DEMO]" di alamat pengiriman. Pesanan asli tidak disentuh.
import pg from 'pg';

const url = process.env.POSTGRES_URL ?? process.env.DATABASE_URL;
if (!url) {
  console.error('POSTGRES_URL di file .env masih kosong.');
  process.exit(1);
}
const pool = new pg.Pool({ connectionString: url });

// Jumlah pesanan per bulan (naik-turun supaya grafik bervariasi)
const PER_MONTH = [4, 3, 5, 7, 6, 9, 11, 12, 7, 6, 9, 13];

// Pengacak yang hasilnya selalu sama
let seed = 20260101;
const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

async function main() {
  if (process.argv.includes('--hapus')) {
    const r = await pool.query("DELETE FROM orders WHERE shipping_address LIKE '[DEMO]%'");
    console.log(`${r.rowCount} pesanan demo dihapus.`);
    return;
  }

  const exists = await pool.query("SELECT 1 FROM orders WHERE shipping_address LIKE '[DEMO]%' LIMIT 1");
  if (exists.rowCount) {
    console.log('Data demo sudah ada. Hapus dulu dengan: npm run seed:demo:hapus');
    return;
  }

  const products = (await pool.query('SELECT id, name, price FROM products')).rows;
  const users = (
    await pool.query("SELECT id, name FROM users WHERE role = 'customer' ORDER BY email")
  ).rows;
  if (!products.length || !users.length) {
    console.error('Produk/pelanggan belum ada. Jalankan dulu: npm run seed');
    process.exit(1);
  }

  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
  const year = now.getFullYear();
  const curMonth = now.getMonth(); // 0-11
  let total = 0;

  for (let m = 0; m <= curMonth; m++) {
    const lastDay = m === curMonth ? Math.max(now.getDate() - 1, 1) : new Date(year, m + 1, 0).getDate();
    const count = m === curMonth ? Math.max(2, Math.ceil(PER_MONTH[m] * 0.6)) : PER_MONTH[m];
    for (let k = 0; k < count; k++) {
      const user = pick(users);
      const day = 1 + Math.floor(rand() * lastDay);
      const date = new Date(Date.UTC(year, m, day, Math.floor(rand() * 10) + 1, Math.floor(rand() * 59)));

      // bulan lalu-lalu: hampir semua selesai; bulan berjalan: campur
      const r = rand();
      const status =
        m < curMonth
          ? r < 0.07 ? 'dibatalkan' : 'selesai'
          : r < 0.2 ? 'menunggu' : r < 0.4 ? 'dibayar' : r < 0.6 ? 'dikirim' : r < 0.9 ? 'selesai' : 'dibatalkan';

      const chosen = new Set();
      const n = 1 + Math.floor(rand() * 3);
      while (chosen.size < n) chosen.add(pick(products));
      const items = [...chosen].map((p) => ({ ...p, qty: 1 + Math.floor(rand() * 2) }));
      const sum = items.reduce((s, i) => s + i.price * i.qty, 0);

      const o = await pool.query(
        `INSERT INTO orders (user_id, total, status, shipping_name, shipping_phone, shipping_address, payment_method, created_at)
         VALUES ($1,$2,$3,$4,'081200000000','[DEMO] Jl. Contoh No. 1, Jakarta',$5,$6) RETURNING id`,
        [user.id, sum, status, user.name, pick(['Transfer Bank', 'E-Wallet', 'Bayar di Tempat (COD)']), date],
      );
      for (const i of items) {
        await pool.query(
          'INSERT INTO order_items (order_id, product_id, name, price, quantity) VALUES ($1,$2,$3,$4,$5)',
          [o.rows[0].id, i.id, i.name, i.price, i.qty],
        );
      }
      total++;
    }
  }
  console.log(`${total} pesanan demo ditambahkan (Januari - bulan ini ${year}).`);
  console.log('Buka dashboard admin untuk melihat grafiknya. Hapus kapan saja: npm run seed:demo:hapus');
}

main()
  .catch((e) => {
    console.error('Gagal:', e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
