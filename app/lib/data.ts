import { pool } from '@/app/lib/db';
import type { CartItem, Order, OrderItem, Product, Review } from '@/app/lib/definitions';

export const PRODUCTS_PER_PAGE = 8;

// Kolom produk + rating + status wishlist untuk user tertentu ($1 = user id atau null)
const PRODUCT_SELECT = `
  p.id, p.slug, p.name, p.brand, p.category, p.description, p.top_notes, p.heart_notes, p.base_notes,
  p.size_ml, p.price, p.stock, p.accent, p.image_url, p.featured,
  COALESCE((SELECT ROUND(AVG(r.rating)::numeric, 1) FROM reviews r WHERE r.product_id = p.id), 0)::float AS avg_rating,
  (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id)::int AS review_count,
  EXISTS (SELECT 1 FROM wishlist w WHERE w.product_id = p.id AND w.user_id = $1::uuid) AS liked`;

// ---------- Toko ----------
export async function fetchFeaturedProducts(userId?: string, limit = 4): Promise<Product[]> {
  const { rows } = await pool.query<Product>(
    `SELECT ${PRODUCT_SELECT} FROM products p WHERE p.featured ORDER BY p.created_at, p.name LIMIT $2`,
    [userId ?? null, limit],
  );
  return rows;
}

export async function fetchProducts(
  opts: { q?: string; kategori?: string; sort?: string; page?: number },
  userId?: string,
): Promise<{ products: Product[]; totalPages: number; total: number }> {
  const q = `%${opts.q ?? ''}%`;
  const kategori = ['pria', 'wanita', 'unisex'].includes(opts.kategori ?? '') ? opts.kategori : null;
  const page = Math.max(1, opts.page ?? 1);
  const order =
    opts.sort === 'termurah'
      ? 'p.price ASC'
      : opts.sort === 'termahal'
        ? 'p.price DESC'
        : opts.sort === 'rating'
          ? 'avg_rating DESC, p.name'
          : 'p.created_at DESC, p.name';

  const where = `(p.name ILIKE $2 OR p.top_notes ILIKE $2 OR p.heart_notes ILIKE $2 OR p.base_notes ILIKE $2)
                 AND ($3::text IS NULL OR p.category = $3)`;
  const { rows } = await pool.query<Product>(
    `SELECT ${PRODUCT_SELECT} FROM products p WHERE ${where} ORDER BY ${order} LIMIT $4 OFFSET $5`,
    [userId ?? null, q, kategori, PRODUCTS_PER_PAGE, (page - 1) * PRODUCTS_PER_PAGE],
  );
  const count = await pool.query<{ n: number }>(`SELECT COUNT(*)::int AS n FROM products p WHERE ${where.replaceAll('$2', '$1').replaceAll('$3', '$2')}`, [
    q,
    kategori,
  ]);
  const total = count.rows[0].n;
  return { products: rows, total, totalPages: Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE)) };
}

export async function fetchProductBySlug(slug: string, userId?: string): Promise<Product | undefined> {
  const { rows } = await pool.query<Product>(`SELECT ${PRODUCT_SELECT} FROM products p WHERE p.slug = $2`, [
    userId ?? null,
    slug,
  ]);
  return rows[0];
}

export async function fetchProductReviews(productId: string): Promise<Review[]> {
  const { rows } = await pool.query<Review>(
    `SELECT r.id, r.rating, r.comment, r.created_at, u.name AS user_name
     FROM reviews r JOIN users u ON u.id = r.user_id
     WHERE r.product_id = $1 ORDER BY r.created_at DESC`,
    [productId],
  );
  return rows;
}

export async function fetchLatestReviews(limit = 3): Promise<Review[]> {
  const { rows } = await pool.query<Review>(
    `SELECT * FROM (
     SELECT DISTINCT ON (lower(r.comment)) r.id, r.rating, r.comment, r.created_at, u.name AS user_name, p.name AS product_name, p.slug AS product_slug, p.accent AS product_accent
     FROM reviews r JOIN users u ON u.id = r.user_id JOIN products p ON p.id = r.product_id
     WHERE r.rating >= 4 AND length(r.comment) > 0 ORDER BY lower(r.comment), r.created_at DESC
     ) terbaru ORDER BY created_at DESC LIMIT $1`,
    [limit],
  );
  return rows;
}

export async function fetchUserReview(productId: string, userId: string) {
  const { rows } = await pool.query<{ rating: number; comment: string }>(
    'SELECT rating, comment FROM reviews WHERE product_id = $1 AND user_id = $2',
    [productId, userId],
  );
  return rows[0];
}

export async function fetchCart(userId: string): Promise<CartItem[]> {
  const { rows } = await pool.query<CartItem>(
    `SELECT c.product_id, c.quantity, p.slug, p.name, p.category, p.size_ml, p.price, p.stock, p.accent, p.image_url
     FROM cart_items c JOIN products p ON p.id = c.product_id
     WHERE c.user_id = $1 ORDER BY p.name`,
    [userId],
  );
  return rows;
}

export async function fetchCartCount(userId: string): Promise<number> {
  const { rows } = await pool.query<{ n: number }>(
    'SELECT COALESCE(SUM(quantity), 0)::int AS n FROM cart_items WHERE user_id = $1',
    [userId],
  );
  return rows[0].n;
}

export async function fetchWishlist(userId: string): Promise<Product[]> {
  const { rows } = await pool.query<Product>(
    `SELECT ${PRODUCT_SELECT} FROM wishlist w JOIN products p ON p.id = w.product_id
     WHERE w.user_id = $1 ORDER BY w.created_at DESC`,
    [userId],
  );
  return rows;
}

export async function fetchWishlistCount(userId: string): Promise<number> {
  const { rows } = await pool.query<{ n: number }>('SELECT COUNT(*)::int AS n FROM wishlist WHERE user_id = $1', [
    userId,
  ]);
  return rows[0].n;
}

export async function fetchUserOrders(userId: string): Promise<Order[]> {
  const { rows } = await pool.query<Order>(
    `SELECT o.*, (SELECT COALESCE(SUM(quantity),0)::int FROM order_items i WHERE i.order_id = o.id) AS item_count
     FROM orders o WHERE o.user_id = $1 ORDER BY o.created_at DESC`,
    [userId],
  );
  return rows;
}

// Pesanan yang masih berjalan (belum selesai / belum dibatalkan) + isi barangnya
export async function fetchActiveOrders(userId: string) {
  const { rows } = await pool.query<Order & { items: string }>(
    `SELECT o.*,
       (SELECT COALESCE(SUM(quantity),0)::int FROM order_items i WHERE i.order_id = o.id) AS item_count,
       (SELECT string_agg(i.name || ' × ' || i.quantity, ', ' ORDER BY i.name) FROM order_items i WHERE i.order_id = o.id) AS items
     FROM orders o WHERE o.user_id = $1 AND o.status IN ('menunggu','dibayar','dikirim')
     ORDER BY o.created_at DESC`,
    [userId],
  );
  return rows;
}

export async function fetchPendingOrderCount(): Promise<number> {
  const { rows } = await pool.query<{ n: number }>(`SELECT COUNT(*)::int AS n FROM orders WHERE status = 'menunggu'`);
  return rows[0].n;
}

export async function fetchOrder(id: string, userId?: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  const { rows } = await pool.query<Order>(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email
     FROM orders o JOIN users u ON u.id = o.user_id
     WHERE o.id = $1 AND ($2::uuid IS NULL OR o.user_id = $2)`,
    [id, userId ?? null],
  );
  if (!rows[0]) return undefined;
  const items = await pool.query<OrderItem>(
    `SELECT i.id, i.product_id, i.name, i.price, i.quantity, p.accent
     FROM order_items i LEFT JOIN products p ON p.id = i.product_id WHERE i.order_id = $1 ORDER BY i.name`,
    [id],
  );
  return { order: rows[0], items: items.rows };
}
