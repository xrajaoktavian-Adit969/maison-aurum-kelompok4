import { fetchAdminOrders } from '@/app/lib/admin-data';

export default async function AdminOrdersPage() {
  const orders = await fetchAdminOrders();

  return (
    <div>
      <h1 className="text-3xl font-bold">Pesanan</h1>
      <table className="mt-6 w-full text-left">
        <thead>
          <tr className="border-b text-sm text-neutral-500">
            <th className="py-2">ID</th>
            <th className="py-2">Pelanggan</th>
            <th className="py-2">Total</th>
            <th className="py-2">Status</th>
            <th className="py-2">Tanggal</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b">
              <td className="py-3">{o.id.slice(0, 8)}</td>
              <td className="py-3">{o.customer_name}</td>
              <td className="py-3">{'Rp ' + Number(o.total).toLocaleString('id-ID')}</td>
              <td className="py-3">{o.status}</td>
              <td className="py-3">{new Date(o.created_at).toLocaleDateString('id-ID')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}