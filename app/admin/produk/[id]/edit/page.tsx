import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { updateProduct } from '@/app/lib/admin-actions';
import { fetchProductById } from '@/app/lib/admin-data';
import { ProductForm } from '@/app/ui/admin/product-form';

export const metadata: Metadata = { title: 'Ubah Parfum' };

export default async function EditProductPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const product = await fetchProductById(id);
  if (!product) notFound();

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <p className="eyebrow">Ubah Produk</p>
        <h1 className="mt-2 font-display text-4xl">{product.name}</h1>
      </div>
      <ProductForm action={updateProduct.bind(null, id)} product={product} submitLabel="Simpan Perubahan" />
    </div>
  );
}
