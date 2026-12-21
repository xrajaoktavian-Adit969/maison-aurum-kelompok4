import { fetchAdminProducts } from '@/app/lib/admin-data';

export default async function AdminProductsPage() {
  const products = await fetchAdminProducts();

  return (
    <div>
      <h1 className="text-3xl font-bold">Produk</h1>
      <table className="mt-6 w-full text-left">
        <thead>
          <tr className="border-b text-sm text-neutral-500">
            <th className="py-2">Nama</th>
            <th className="py-2">Harga</th>
            <th className="py-2">Stok</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-b">
              <td className="py-3">{p.name}</td>
              <td className="py-3">{'Rp ' + Number(p.price).toLocaleString('id-ID')}</td>
              <td className="py-3">{p.stock}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}