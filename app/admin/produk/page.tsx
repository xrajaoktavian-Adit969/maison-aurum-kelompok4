import type { Metadata } from 'next';
import Link from 'next/link';
import { PencilIcon, PlusIcon } from '@heroicons/react/24/outline';
import { deleteProduct } from '@/app/lib/admin-actions';
import { fetchAdminProducts } from '@/app/lib/admin-data';
import { formatRupiah } from '@/app/lib/utils';
import { DeleteButton } from '@/app/ui/admin/delete-button';
import { Pagination } from '@/app/ui/pagination';
import { ProductVisual } from '@/app/ui/product-visual';

export const metadata: Metadata = { title: 'Kelola Produk' };

export default async function AdminProducts(props: {
  searchParams: Promise<{ q?: string; page?: string; stok?: string }>;
}) {
  const sp = await props.searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';

  const stok = sp.stok === 'habis' || sp.stok === 'menipis' || sp.stok === 'tersedia'
    ? sp.stok
    : '';

  const { products, totalPages, current } = await fetchAdminProducts(
    q, Number(sp.page) || 1, stok
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Manajemen</p>
          <h1 className="mt-2 font-display text-4xl">
            Produk &amp; Stok
          </h1>
        </div>

        <Link href="/admin/produk/create" className="btn-gold">
          <PlusIcon className="h-4 w-4" /> Tambah Parfum
        </Link>
      </div>

      <form
        key={JSON.stringify([q, stok])}
        method="get"
        className="flex flex-wrap items-center gap-3"
      >
        <input
          name="q"
          aria-label="Cari nama atau kategori"
          defaultValue={q}
          placeholder="Cari nama atau kategori…"
          className="input-lux max-w-sm"
        />

        <select
          key={stok}
          name="stok"
          aria-label="Filter stok"
          defaultValue={stok}
          className="input-lux max-w-xs"
        >
          <option value="">Semua stok</option>
          <option value="habis">Stok habis (0)</option>
          <option value="menipis">Stok menipis (1–5)</option>
          <option value="tersedia">Stok di atas 5</option>
        </select>

        <button className="btn-outline btn-sm !py-3" type="submit">
          Cari
        </button>

        {(q !== '' || stok !== '') && (
          <Link
            href="/admin/produk"
            aria-label="Reset pencarian dan filter stok"
            className="btn-outline btn-sm !py-3"
          >
            Reset
          </Link>
        )}
      </form>

      <div className="card-lux overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-gold-600/25 text-[11px] uppercase tracking-[0.2em] text-gold-400">
            <tr>
              <th className="p-4 font-medium">Produk</th>
              <th className="p-4 font-medium">Kategori</th>
              <th className="p-4 font-medium">Harga</th>
              <th className="p-4 font-medium">Stok</th>
              <th className="p-4 font-medium">Unggulan</th>
              <th className="p-4 text-right font-medium">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gold-600/15">
            {products.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="p-10 text-center text-cream/45"
                >
                  Produk tidak ditemukan.
                </td>
              </tr>
            )}

            {products.map((p) => (
              <tr key={p.id} className="hover:bg-gold-500/5">
                <td className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-10 shrink-0 overflow-hidden bg-ink-700 p-0.5">
                      <ProductVisual
                        accent={p.accent}
                        imageUrl={p.image_url}
                        size={p.size_ml}
                        name={p.name}
                      />
                    </div>

                    <div>
                      <p className="font-display text-lg">
                        {p.name}
                      </p>
                      <p className="text-xs text-cream/40">
                        {p.size_ml} ml
                      </p>
                    </div>
                  </div>
                </td>

                <td className="p-4 capitalize text-cream/70">
                  {p.category}
                </td>

                <td className="p-4 text-gold-300">
                  {formatRupiah(p.price)}
                </td>

                <td className="p-4">
                  <span
                    className={
                      p.stock === 0
                        ? 'text-rose-300'
                        : p.stock <= 5
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }
                  >
                    {p.stock === 0
                      ? 'Stok Habis'
                      : p.stock <= 5
                        ? `${p.stock} (Stok Menipis)`
                        : p.stock}
                  </span>
                </td>

                <td className="p-4 text-cream/60">
                  {p.featured ? '✦ Ya' : '—'}
                </td>

                <td className="p-4">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/admin/produk/${p.id}/edit`}
                      title="Ubah"
                      aria-label="Ubah"
                      className="flex h-9 w-9 items-center justify-center border border-gold-600/40 text-gold-300 transition hover:bg-gold-500/10"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Link>

                    <DeleteButton
                      action={deleteProduct.bind(null, p.id)}
                      message={`Hapus parfum "${p.name}"?`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        totalPages={totalPages}
        current={current}
        basePath="/admin/produk"
        params={{ q, stok }}
      />
    </div>
  );
}
