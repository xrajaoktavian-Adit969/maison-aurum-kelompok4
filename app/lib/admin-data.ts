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