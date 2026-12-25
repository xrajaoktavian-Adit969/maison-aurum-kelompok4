// Membuat tabel + data contoh toko parfum. Aman dijalankan ulang (data tidak dobel).
// Jalankan: npm run seed
import pg from 'pg';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const url = process.env.POSTGRES_URL ?? process.env.DATABASE_URL;
if (!url) {
  console.error('POSTGRES_URL di file .env masih kosong. Isi dulu, simpan, lalu ulangi.');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: url });

const adminName = process.env.SEED_ADMIN_NAME || 'Admin Maison Aurum';
const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@parfum.id').toLowerCase();
// Kosong = password acak, ditampilkan sekali saat akun admin pertama dibuat
const chosenPassword = process.env.SEED_ADMIN_PASSWORD || '';
const adminPassword = chosenPassword || crypto.randomBytes(9).toString('base64url');

// [slug, nama, kategori, ukuran ml, harga, stok, warna, unggulan, top, heart, base, deskripsi]
const products = [
  ['noir-oud', 'Noir Oud', 'pria', 100, 2450000, 18, '#5a3a1e', true, 'Saffron, Bergamot', 'Oud Kamboja, Cedar', 'Amber, Patchouli, Musk',
    'Oud pekat yang dibalut saffron hangat. Karakter gelap, maskulin, dan memikat untuk malam istimewa.'],
  ['midnight-vetiver', 'Midnight Vetiver', 'pria', 100, 1650000, 25, '#2f4a3a', true, 'Jeruk Bali, Lada Hitam', 'Vetiver Haiti, Geranium', 'Kayu Cendana, Lumut Oak',
    'Segar namun berkelas. Vetiver yang kering dan elegan dengan sentuhan lada hitam di awal.'],
  ['aurum-intense', 'Aurum Intense', 'pria', 50, 1950000, 12, '#8a5a12', true, 'Kapulaga, Lemon', 'Iris, Kulit', 'Vanila, Tonka, Amber',
    'Parfum andalan rumah kami. Hangat, manis berkelas, dan meninggalkan jejak emas di setiap langkah.'],
  ['royal-tobacco', 'Royal Tobacco', 'pria', 100, 1850000, 9, '#6b3a1a', false, 'Rempah Manis, Kayu Manis', 'Daun Tembakau, Madu', 'Vanila, Kakao, Kayu Kering',
    'Tembakau manis bernuansa klub cerutu klasik. Berat, hangat, dan penuh wibawa.'],
  ['cedar-leather', 'Cedar & Leather', 'pria', 50, 1350000, 30, '#4a3426', false, 'Pink Pepper, Pir', 'Kulit, Cedar Atlas', 'Musk Putih, Kayu Gaharu',
    'Kulit lembut bertemu cedar kering. Tegas untuk dipakai sehari-hari di kantor maupun malam hari.'],
  ['rose-absolu', 'Rose Absolu', 'wanita', 50, 2150000, 14, '#a2334f', true, 'Raspberry, Litchi', 'Mawar Bulgaria, Peony', 'Patchouli, Musk',
    'Mawar absolut yang dibuat dari ribuan kelopak. Romantis, anggun, dan sangat feminin.'],
  ['velvet-jasmine', 'Velvet Jasmine', 'wanita', 50, 1750000, 20, '#d8c27a', true, 'Neroli, Pear', 'Melati Sambac, Tuberose', 'Susu Almond, Musk',
    'Melati sambac yang creamy dan lembut seperti beludru. Mewah tanpa terasa berlebihan.'],
  ['ambre-blanche', 'Ambre Blanche', 'wanita', 100, 1550000, 27, '#c98a3c', false, 'Jeruk Mandarin, Pink Pepper', 'Ambar Putih, Bunga Oranye', 'Vanila Bourbon, Kayu Putih',
    'Ambar putih yang manis dan memeluk. Wangi hangat untuk Anda yang suka aroma gourmand elegan.'],
  ['peony-eclat', 'Peony Éclat', 'wanita', 50, 1250000, 35, '#e3a3b5', false, 'Apel Hijau, Bergamot', 'Peony, Freesia', 'Kayu Putih, Musk',
    'Bunga peony yang segar dan ceria. Pilihan sempurna untuk siang hari dan acara santai.'],
  ['gold-orchid', 'Gold Orchid', 'wanita', 100, 2350000, 8, '#a8742a', true, 'Kelopak Emas, Mandarin', 'Anggrek Hitam, Ylang-Ylang', 'Vanila, Sandalwood, Amber',
    'Anggrek hitam eksotis dengan kilau ylang-ylang. Aroma signature untuk pesta dan acara formal.'],
  ['sandal-mist', 'Sandal Mist', 'unisex', 50, 1450000, 22, '#b89b72', false, 'Kapulaga, Violet', 'Sandalwood Mysore, Iris', 'Musk Krim, Ambrette',
    'Sandalwood lembut seperti kabut pagi. Bisa dipakai siapa saja, kapan saja.'],
  ['black-iris', 'Black Iris', 'unisex', 100, 1950000, 11, '#3d3550', true, 'Violet, Lada Pink', 'Iris Pallida, Kulit Suede', 'Vanila Hitam, Benzoin',
    'Iris gelap bertekstur bedak dengan lapisan suede. Misterius, modern, dan tak lekang waktu.'],
  ['citrus-lumiere', 'Citrus Lumière', 'unisex', 50, 950000, 40, '#e5c24a', false, 'Lemon Sisilia, Yuzu', 'Teh Hijau, Neroli', 'Musk, Kayu Cedar',
    'Segar seperti cahaya pagi. Citrus bersih yang cocok untuk iklim tropis Indonesia.'],
];

const reviewers = [
  ['Rina Maharani', 'rina@contoh.id'],
  ['Budi Santoso', 'budi@contoh.id'],
  ['Sari Wulandari', 'sari@contoh.id'],
];

const reviewTexts = [
  [5, 'Wanginya mewah sekali dan tahan seharian. Banyak yang tanya saya pakai parfum apa.'],
  [5, 'Kemasannya premium, aromanya persis seperti deskripsi. Sangat puas!'],
  [4, 'Aroma elegan, projection bagus. Hanya saja saya berharap ukurannya ada yang lebih besar.'],
  [5, 'Sudah repeat order. Cocok jadi hadiah untuk orang spesial.'],
  [4, 'Awalnya segar, lama-lama hangat. Pas untuk acara malam.'],
];

async function main() {
  await pool.query(`CREATE TABLE IF NOT EXISTS users (id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL)`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'customer'`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now()`);

  await pool.query(`CREATE TABLE IF NOT EXISTS products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT 'Maison Aurum',
    category TEXT NOT NULL CHECK (category IN ('pria','wanita','unisex')),
    description TEXT NOT NULL DEFAULT '',
    top_notes TEXT NOT NULL DEFAULT '',
    heart_notes TEXT NOT NULL DEFAULT '',
    base_notes TEXT NOT NULL DEFAULT '',
    size_ml INT NOT NULL DEFAULT 50,
    price INT NOT NULL CHECK (price >= 0),
    stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    accent TEXT NOT NULL DEFAULT '#c9a45c',
    image_url TEXT,
    featured BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);

  await pool.query(`CREATE TABLE IF NOT EXISTS cart_items (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INT NOT NULL CHECK (quantity > 0),
    PRIMARY KEY (user_id, product_id))`);

  await pool.query(`CREATE TABLE IF NOT EXISTS wishlist (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, product_id))`);

  await pool.query(`CREATE TABLE IF NOT EXISTS orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total INT NOT NULL,
    status TEXT NOT NULL DEFAULT 'menunggu',
    shipping_name TEXT NOT NULL,
    shipping_phone TEXT NOT NULL,
    shipping_address TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now())`);

  await pool.query(`CREATE TABLE IF NOT EXISTS order_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    price INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0))`);

  await pool.query(`CREATE TABLE IF NOT EXISTS reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (product_id, user_id))`);

  // Admin (role admin) — password di-hash. Akun yang sudah ada tidak diubah password-nya;
  // untuk menggantinya pakai: npm run ganti-password
  const admin = await pool.query(
    `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO NOTHING`,
    [adminName, adminEmail, await bcrypt.hash(adminPassword, 10)],
  );

  // Akun pelanggan demo + pengulas
  const demoPass = await bcrypt.hash('Customer123', 10);
  await pool.query(
    `INSERT INTO users (name, email, password, role) VALUES ('Pelanggan Demo', 'customer@parfum.id', $1, 'customer')
     ON CONFLICT (email) DO NOTHING`,
    [demoPass],
  );
  for (const [n, e] of reviewers) {
    await pool.query(
      `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, 'customer') ON CONFLICT (email) DO NOTHING`,
      [n, e, demoPass],
    );
  }

  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM products');
  if (rows[0].n === 0) {
    for (const p of products) {
      await pool.query(
        `INSERT INTO products (slug, name, category, size_ml, price, stock, accent, featured, top_notes, heart_notes, base_notes, description)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        p,
      );
    }
    console.log(`${products.length} parfum ditambahkan.`);
  }

  // Ulasan contoh (sekali saja)
  const rv = await pool.query('SELECT COUNT(*)::int AS n FROM reviews');
  if (rv.rows[0].n === 0) {
    const prods = (await pool.query('SELECT id FROM products ORDER BY created_at, name')).rows;
    const users = (await pool.query('SELECT id FROM users WHERE email = ANY($1)', [reviewers.map((r) => r[1])])).rows;
    let i = 0;
    for (const p of prods) {
      for (let k = 0; k < 2; k++) {
        const u = users[(i + k) % users.length];
        const [rating, comment] = reviewTexts[(i + k) % reviewTexts.length];
        await pool.query(
          `INSERT INTO reviews (product_id, user_id, rating, comment) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING`,
          [p.id, u.id, rating, comment],
        );
      }
      i++;
    }
    console.log('Ulasan contoh ditambahkan.');
  }

  console.log('\nSeed selesai.');
  if (!admin.rowCount) console.log(`Admin     : ${adminEmail} (sudah ada, password tidak diubah)`);
  else if (chosenPassword) console.log(`Admin     : ${adminEmail} (password dari SEED_ADMIN_PASSWORD)`);
  else console.log(`Admin     : ${adminEmail} / ${adminPassword}  <- catat, hanya tampil sekali`);
  console.log('Pelanggan : customer@parfum.id / Customer123');
}

main()
  .catch((e) => {
    console.error('Seed gagal:', e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
