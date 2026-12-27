'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { pool } from '@/app/lib/db';
import { slugify } from '@/app/lib/utils';
import { ORDER_STATUSES } from '@/app/lib/site';

async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== 'admin') redirect('/');
}

const ProductSchema = z.object({
  name: z.string().trim().min(2, 'Nama parfum minimal 2 huruf.').max(80),
  category: z.enum(['pria', 'wanita', 'unisex'], { error: 'Pilih kategori.' }),
  size_ml: z.coerce.number().int().min(1, 'Ukuran harus lebih dari 0 ml.').max(1000),
  price: z.coerce.number().int().min(0, 'Harga tidak boleh negatif.').max(100_000_000),
  stock: z.coerce.number().int().min(0, 'Stok tidak boleh negatif.').max(100_000),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Warna harus berformat #rrggbb.'),
  description: z.string().transform((v) => v.replace(/\r\n/g, '\n').trim()).pipe(z.string().max(1000, 'Deskripsi maksimal 1000 karakter.')),
  top_notes: z.string().trim().max(200),
  heart_notes: z.string().trim().max(200),
  base_notes: z.string().trim().max(200),
  image_url: z
    .string()
    .trim()
    .refine((v) => v === '' || /^https?:\/\//.test(v) || v.startsWith('/'), 'Link gambar harus diawali http(s):// atau /')
    .transform((v) => (v === '' ? null : v)),
});

function parseProduct(formData: FormData) {
  const parsed = ProductSchema.safeParse({
    ...Object.fromEntries(formData),
    image_url: formData.get('image_url') ?? '',
  });
  return parsed;
}

export type ProductFormState = { error?: string };

async function uniqueSlug(name: string, ignoreId?: string) {
  const base = slugify(name) || 'parfum';
  let slug = base;
  for (let i = 2; i < 50; i++) {
    const { rowCount } = await pool.query('SELECT 1 FROM products WHERE slug = $1 AND ($2::uuid IS NULL OR id <> $2)', [
      slug,
      ignoreId ?? null,
    ]);
    if (!rowCount) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function createProduct(prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = parseProduct(formData);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  try {
    await pool.query(
      `INSERT INTO products (slug, name, category, size_ml, price, stock, accent, featured, description, top_notes, heart_notes, base_notes, image_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        await uniqueSlug(d.name),
        d.name,
        d.category,
        d.size_ml,
        d.price,
        d.stock,
        d.accent,
        formData.get('featured') === 'on',
        d.description,
        d.top_notes,
        d.heart_notes,
        d.base_notes,
        d.image_url,
      ],
    );
  } catch (e) {
    console.error(e);
    return { error: 'Gagal menyimpan produk.' };
  }
  revalidatePath('/', 'layout');
  redirect('/admin/produk');
}

export async function updateProduct(id: string, prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = parseProduct(formData);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  try {
    await pool.query(
      `UPDATE products SET name=$2, category=$3, size_ml=$4, price=$5, stock=$6, accent=$7, featured=$8,
         description=$9, top_notes=$10, heart_notes=$11, base_notes=$12, image_url=$13
       WHERE id = $1`,
      [
        id,
        d.name,
        d.category,
        d.size_ml,
        d.price,
        d.stock,
        d.accent,
        formData.get('featured') === 'on',
        d.description,
        d.top_notes,
        d.heart_notes,
        d.base_notes,
        d.image_url,
      ],
    );
  } catch (e) {
    console.error(e);
    return { error: 'Gagal menyimpan perubahan.' };
  }
  revalidatePath('/', 'layout');
  redirect('/admin/produk');
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await pool.query('DELETE FROM products WHERE id = $1', [id]);
  revalidatePath('/', 'layout');
}

export async function updateOrderStatus(orderId: string, formData: FormData) {
  await requireAdmin();
  const status = z.enum(ORDER_STATUSES.map((s) => s.value) as [string, ...string[]]).safeParse(formData.get('status'));
  if (!status.success) return;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query<{ status: string }>('SELECT status FROM orders WHERE id = $1 FOR UPDATE', [
      orderId,
    ]);
    const current = rows[0]?.status;
    // Pesanan yang sudah dibatalkan tidak bisa diubah lagi (stok sudah dikembalikan)
    if (current && current !== 'dibatalkan' && current !== status.data) {
      if (status.data === 'dibatalkan') {
        await client.query(
          `UPDATE products p SET stock = p.stock + i.quantity FROM order_items i
           WHERE i.order_id = $1 AND i.product_id = p.id`,
          [orderId],
        );
      }
      await client.query('UPDATE orders SET status = $2 WHERE id = $1', [orderId, status.data]);
    }
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    console.error(e);
  } finally {
    client.release();
  }
  revalidatePath('/', 'layout');
}
