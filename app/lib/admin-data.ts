import { pool } from '@/app/lib/db';
import type { Order, Product } from '@/app/lib/definitions';

export const ADMIN_PER_PAGE = 8;

// Kolom produk + rating + status wishlist untuk user tertentu
const PRODUCT_SELECT = `
  p.id, p.slug, p.name, p.brand, p.category, p.description, p.top_notes, p.heart_notes, p.base_notes,
  p.size_ml, p.price, p.stock, p.accent, p.image_url, p.featured,
  COALESCE((SELECT ROUND(AVG(r.rating)::numeric, 1) FROM reviews r WHERE r.product_id = p.id), 0)::float AS avg_rating,
  (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id)::int AS review_count,
  EXISTS (SELECT 1 FROM wishlist w WHERE w.product_id = p.id AND w.user_id = $1::uuid) AS liked`;

// ---------- Admin ----------
const PAID = `('dibayar','dikirim','selesai')`;
const TZ = `AT TIME ZONE 'Asia/Jakarta'`;

export type DashboardSummary = {
  products_total: number;
  products_new: number;
  customers_total: number;
  customers_new: number;
  orders_cur: number;
  orders_prev: number;
  rev_cur: number;
  rev_prev: number;
};

// Ringkasan kartu atas: bulan ini dibanding bulan lalu
export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const { rows } = await pool.query<DashboardSummary>(`
    WITH c AS (SELECT date_trunc('month', now() ${TZ}) AS cur)
    SELECT
      (SELECT COUNT(*)::int FROM products) AS products_total,
      (SELECT COUNT(*)::int FROM products p, c WHERE p.created_at ${TZ} >= c.cur) AS products_new,
      (SELECT COUNT(*)::int FROM users WHERE role = 'customer') AS customers_total,
      (SELECT COUNT(*)::int FROM users u, c WHERE u.role = 'customer' AND u.created_at ${TZ} >= c.cur) AS customers_new,
      (SELECT COUNT(*)::int FROM orders o, c WHERE o.created_at ${TZ} >= c.cur) AS orders_cur,
      (SELECT COUNT(*)::int FROM orders o, c
         WHERE o.created_at ${TZ} >= c.cur - interval '1 month' AND o.created_at ${TZ} < c.cur) AS orders_prev,
      (SELECT COALESCE(SUM(total), 0)::float FROM orders o, c
         WHERE o.status IN ${PAID} AND o.created_at ${TZ} >= c.cur) AS rev_cur,
      (SELECT COALESCE(SUM(total), 0)::float FROM orders o, c
         WHERE o.status IN ${PAID} AND o.created_at ${TZ} >= c.cur - interval '1 month' AND o.created_at ${TZ} < c.cur) AS rev_prev
  `);

  return rows[0];
}

export type MonthRow = {
  month: number;
  revenue: number;
  orders: number;
  prevRevenue: number | null;
};

// Pendapatan per bulan berdasarkan tahun
export async function fetchMonthlyRevenue(year: number): Promise<MonthRow[]> {
  const { rows } = await pool.query<{
    y: number;
    m: number;
    revenue: number;
    orders: number;
  }>(
    `SELECT EXTRACT(YEAR FROM d)::int AS y,
            EXTRACT(MONTH FROM d)::int AS m,
            SUM(total)::float AS revenue,
            COUNT(*)::int AS orders
     FROM (
       SELECT total, created_at ${TZ} AS d
       FROM orders
       WHERE status IN ${PAID}
     ) x
     WHERE d >= make_date($1::int - 1, 12, 1)
       AND d < make_date($1::int + 1, 1, 1)
     GROUP BY 1, 2`,
    [year],
  );

  const get = (y: number, m: number) =>
    rows.find((r) => r.y === y && r.m === m);

  const months: MonthRow[] = [];

  for (let m = 1; m <= 12; m++) {
    const cur = get(year, m);
    const prev = m === 1 ? get(year - 1, 12) : get(year, m - 1);

    months.push({
      month: m,
      revenue: cur?.revenue ?? 0,
      orders: cur?.orders ?? 0,
      prevRevenue: prev
        ? prev.revenue
        : m === 1
          ? null
          : (months[m - 2]?.revenue ?? 0),
    });
  }

  return months;
}

// Mengambil daftar tahun pendapatan
export async function fetchRevenueYears(): Promise<number[]> {
  const { rows } = await pool.query<{ y: number }>(
    `SELECT DISTINCT EXTRACT(YEAR FROM created_at ${TZ})::int AS y
     FROM orders
     WHERE status IN ${PAID}
     ORDER BY y DESC`,
  );

  return rows.map((r) => r.y);
}

// Mengambil jumlah pesanan berdasarkan status
export async function fetchOrderStatusCounts() {
  const { rows } = await pool.query<{
    status: string;
    n: number;
  }>(
    'SELECT status, COUNT(*)::int AS n FROM orders GROUP BY status',
  );

  const n = (...s: string[]) =>
    rows
      .filter((r) => s.includes(r.status))
      .reduce((a, r) => a + r.n, 0);

  return {
    selesai: n('selesai'),
    diproses: n('menunggu', 'dibayar', 'dikirim'),
    dibatalkan: n('dibatalkan'),
  };
}

export type TopProduct = Pick<
  Product,
  'id' | 'name' | 'accent' | 'image_url' | 'size_ml'
> & {
  sales: number;
};

// Mengambil produk terlaris
export async function fetchTopProducts(limit = 5): Promise<TopProduct[]> {
  const { rows } = await pool.query<TopProduct>(
    `SELECT p.id, p.name, p.accent, p.image_url, p.size_ml,
            SUM(i.quantity)::int AS sales
     FROM order_items i
     JOIN orders o ON o.id = i.order_id
     JOIN products p ON p.id = i.product_id
     WHERE o.status <> 'dibatalkan'
     GROUP BY p.id
     ORDER BY sales DESC, p.name
     LIMIT $1`,
    [limit],
  );

  return rows;
}

export type RecentOrder = Order & {
  first_item: string | null;
  kinds: number;
};

// Mengambil pesanan terbaru
export async function fetchRecentOrders(limit = 5): Promise<RecentOrder[]> {
  const { rows } = await pool.query<RecentOrder>(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email,
            (SELECT name FROM order_items i
             WHERE i.order_id = o.id
             ORDER BY name LIMIT 1) AS first_item,
            (SELECT COUNT(*)::int FROM order_items i
             WHERE i.order_id = o.id) AS kinds
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC
     LIMIT $1`,
    [limit],
  );

  return rows;
}

export type LowStockItem = Pick<
  Product,
  'id' | 'name' | 'stock' | 'size_ml' | 'accent' | 'image_url'
>;

// Mengambil produk dengan stok rendah pada dashboard
export async function fetchLowStock(): Promise<LowStockItem[]> {
  const { rows } = await pool.query<LowStockItem>(
    `SELECT id, name, stock, size_ml, accent, image_url
     FROM products
     WHERE stock <= 10
     ORDER BY stock, name
     LIMIT 5`,
  );

  return rows;
}

// Mengambil produk berdasarkan pencarian dan filter stok
export async function fetchAdminProducts(
  q: string,
  page: number,
  stok = ''
) {
  const filter =
    stok === 'habis'
      ? 'AND p.stock = 0'
      : stok === 'menipis'
        ? 'AND p.stock BETWEEN 1 AND 5'
        : stok === 'tersedia'
          ? 'AND p.stock > 5'
          : '';

  const like = `%${q}%`;

  const c = await pool.query<{ n: number }>(
    `SELECT COUNT(*)::int AS n
     FROM products p
     WHERE (p.name ILIKE $1 OR p.category ILIKE $1)
     ${filter}`,
    [like],
  );

  const totalPages = Math.max(
    1,
    Math.ceil(c.rows[0].n / ADMIN_PER_PAGE)
  );

  const current = Number.isSafeInteger(page)
    ? Math.min(totalPages, Math.max(1, page))
    : 1;

  const { rows } = await pool.query<Product>(
    `SELECT ${PRODUCT_SELECT}
     FROM products p
     WHERE (p.name ILIKE $2 OR p.category ILIKE $2)
     ${filter}
     ORDER BY p.created_at DESC, p.name, p.id
     LIMIT $3 OFFSET $4`,
    [
      null,
      like,
      ADMIN_PER_PAGE,
      (current - 1) * ADMIN_PER_PAGE,
    ],
  );

  return {
    products: rows,
    totalPages,
    current,
  };
}

// Mengambil produk berdasarkan ID
export async function fetchProductById(
  id: string
): Promise<Product | undefined> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;

  const { rows } = await pool.query<Product>(
    `SELECT ${PRODUCT_SELECT}
     FROM products p
     WHERE p.id = $2`,
    [null, id],
  );

  return rows[0];
}

// Mengambil daftar transaksi admin
export async function fetchAdminOrders(
  status: string,
  page: number
) {
  const s = status && status !== 'semua' ? status : null;

  const { rows } = await pool.query<Order>(
    `SELECT o.*, u.name AS customer_name,
            u.email AS customer_email,
            (SELECT COALESCE(SUM(quantity),0)::int
             FROM order_items i
             WHERE i.order_id = o.id) AS item_count
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE ($1::text IS NULL OR o.status = $1)
     ORDER BY o.created_at DESC
     LIMIT $2 OFFSET $3`,
    [
      s,
      ADMIN_PER_PAGE,
      (Math.max(1, page) - 1) * ADMIN_PER_PAGE,
    ],
  );

  const c = await pool.query<{ n: number }>(
    `SELECT COUNT(*)::int AS n
     FROM orders
     WHERE ($1::text IS NULL OR status = $1)`,
    [s],
  );

  return {
    orders: rows,
    totalPages: Math.max(
      1,
      Math.ceil(c.rows[0].n / ADMIN_PER_PAGE)
    ),
  };
}
