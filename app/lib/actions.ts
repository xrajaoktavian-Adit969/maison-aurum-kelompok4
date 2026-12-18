'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { pool } from '@/app/lib/db';
import { PAYMENT_METHODS } from '@/app/lib/site';

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');
  return session.user.id;
}

// ---------- Wishlist ----------
export async function toggleWishlist(productId: string) {
  const userId = await requireUserId();
  const del = await pool.query('DELETE FROM wishlist WHERE user_id = $1 AND product_id = $2', [userId, productId]);
  if (!del.rowCount) {
    await pool.query('INSERT INTO wishlist (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [
      userId,
      productId,
    ]);
  }
  revalidatePath('/', 'layout');
}

// ---------- Keranjang ----------
export async function addToCart(productId: string, formData: FormData) {
  const userId = await requireUserId();
  const qty = Math.max(1, Number(formData.get('quantity')) || 1);
  const { rows } = await pool.query<{ stock: number }>('SELECT stock FROM products WHERE id = $1', [productId]);
  if (!rows[0] || rows[0].stock < 1) return;
  const stock = rows[0].stock;

  await pool.query(
    `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, product_id)
     DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, $4)`,
    [userId, productId, Math.min(qty, stock), stock],
  );
  revalidatePath('/', 'layout');
  redirect('/keranjang');
}

export async function setCartQty(productId: string, quantity: number) {
  const userId = await requireUserId();
  if (quantity <= 0) {
    await pool.query('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [userId, productId]);
  } else {
    await pool.query(
      `UPDATE cart_items SET quantity = LEAST($3, (SELECT stock FROM products WHERE id = $2))
       WHERE user_id = $1 AND product_id = $2`,
      [userId, productId, quantity],
    );
  }
  revalidatePath('/', 'layout');
}

export async function removeFromCart(productId: string) {
  await setCartQty(productId, 0);
}

// ---------- Checkout & Pesanan ----------
const CheckoutSchema = z.object({
  shipping_name: z.string().trim().min(2, 'Nama penerima wajib diisi.').max(80),
  shipping_phone: z.string().trim().regex(/^[0-9+\-\s]{8,16}$/, 'Nomor telepon tidak valid.'),
  shipping_address: z.string().trim().min(10, 'Alamat minimal 10 karakter.').max(300),
  payment_method: z.enum(PAYMENT_METHODS, { errorMap: () => ({ message: 'Pilih metode pembayaran.' }) }),
});

export async function checkout(prevState: string | undefined, formData: FormData) {
  const userId = await requireUserId();
  const parsed = CheckoutSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return parsed.error.issues[0].message;
  const d = parsed.data;

  const client = await pool.connect();
  let orderId = '';
  try {
    await client.query('BEGIN');
    const { rows: items } = await client.query<{
      product_id: string;
      quantity: number;
      name: string;
      price: number;
      stock: number;
    }>(
      `SELECT c.product_id, c.quantity, p.name, p.price, p.stock
       FROM cart_items c JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1 ORDER BY p.id FOR UPDATE OF p`,
      [userId],
    );
    if (!items.length) {
      await client.query('ROLLBACK');
      return 'Keranjang Anda kosong.';
    }
    for (const it of items) {
      if (it.quantity > it.stock) {
        await client.query('ROLLBACK');
        return `Stok ${it.name} tinggal ${it.stock}. Kurangi jumlah di keranjang.`;
      }
    }
    const total = items.reduce((s, it) => s + it.price * it.quantity, 0);
    const order = await client.query<{ id: string }>(
      `INSERT INTO orders (user_id, total, status, shipping_name, shipping_phone, shipping_address, payment_method)
       VALUES ($1, $2, 'menunggu', $3, $4, $5, $6) RETURNING id`,
      [userId, total, d.shipping_name, d.shipping_phone, d.shipping_address, d.payment_method],
    );
    orderId = order.rows[0].id;
    for (const it of items) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, name, price, quantity) VALUES ($1, $2, $3, $4, $5)',
        [orderId, it.product_id, it.name, it.price, it.quantity],
      );
      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [it.quantity, it.product_id]);
    }
    await client.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    console.error(e);
    return 'Gagal membuat pesanan. Coba lagi.';
  } finally {
    client.release();
  }

  revalidatePath('/', 'layout');
  redirect(`/pesanan/${orderId}?baru=1`);
}

export async function cancelMyOrder(orderId: string) {
  const userId = await requireUserId();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query<{ status: string }>(
      'SELECT status FROM orders WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [orderId, userId],
    );
    if (rows[0]?.status === 'menunggu') {
      await client.query(
        `UPDATE products p SET stock = p.stock + i.quantity FROM order_items i
         WHERE i.order_id = $1 AND i.product_id = p.id`,
        [orderId],
      );
      await client.query("UPDATE orders SET status = 'dibatalkan' WHERE id = $1", [orderId]);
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

// ---------- Ulasan ----------
const ReviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Pilih jumlah bintang.').max(5),
  comment: z.string().trim().max(500, 'Ulasan maksimal 500 karakter.'),
});

export async function addReview(productId: string, slug: string, prevState: string | undefined, formData: FormData) {
  const userId = await requireUserId();
  const parsed = ReviewSchema.safeParse({ rating: formData.get('rating'), comment: formData.get('comment') ?? '' });
  if (!parsed.success) return parsed.error.issues[0].message;

  await pool.query(
    `INSERT INTO reviews (product_id, user_id, rating, comment) VALUES ($1, $2, $3, $4)
     ON CONFLICT (product_id, user_id) DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment, created_at = now()`,
    [productId, userId, parsed.data.rating, parsed.data.comment],
  );
  revalidatePath(`/produk/${slug}`);
  revalidatePath('/');
}
