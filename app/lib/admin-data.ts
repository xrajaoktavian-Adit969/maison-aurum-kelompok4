import { pool } from '@/app/lib/db';

export type DashboardSummary = { products: number; orders: number; pending: number; revenue: number };

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const { rows } = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM products) AS products,
      (SELECT COUNT(*)::int FROM orders) AS orders,
      (SELECT COUNT(*)::int FROM orders WHERE status = 'menunggu') AS pending,
      (SELECT COALESCE(SUM(total), 0)::float FROM orders WHERE status IN ('dibayar','dikirim','selesai')) AS revenue
  `);
  return rows[0];
}

export async function fetchAdminProducts() {
  const { rows } = await pool.query(
    'SELECT id, name, price, stock FROM products ORDER BY created_at DESC'
  );
  return rows;
}

export async function fetchAdminOrders() {
  const { rows } = await pool.query(
    `SELECT o.id, o.total, o.status, o.created_at, u.name AS customer_name
     FROM orders o JOIN users u ON u.id = o.user_id
     ORDER BY o.created_at DESC LIMIT 20`
  );
  return rows;
}