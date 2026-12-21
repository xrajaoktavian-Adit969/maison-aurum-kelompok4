import StatCard from '@/app/ui/admin/stat-card';
import { fetchDashboardSummary } from '@/app/lib/admin-data';

export default async function AdminPage() {
  const s = await fetchDashboardSummary();
  const rupiah = (n: number) => 'Rp ' + n.toLocaleString('id-ID');

  return (
    <div>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total pendapatan" value={rupiah(s.revenue)} />
        <StatCard label="Total pesanan" value={String(s.orders)} />
        <StatCard label="Menunggu pembayaran" value={String(s.pending)} />
        <StatCard label="Total produk" value={String(s.products)} />
      </div>
    </div>
  );
}