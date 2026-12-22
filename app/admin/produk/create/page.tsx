import type { Metadata } from 'next';
import { createProduct } from '@/app/lib/admin-actions';
import { ProductForm } from '@/app/ui/admin/product-form';

export const metadata: Metadata = { title: 'Tambah Parfum' };

export default function CreateProductPage() {
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <p className="eyebrow">Produk Baru</p>
        <h1 className="mt-2 font-display text-4xl">Tambah Parfum</h1>
      </div>
      <ProductForm action={createProduct} submitLabel="Simpan Parfum" />
    </div>
  );
}
