import { expect, type Page } from '@playwright/test';
import bcrypt from 'bcryptjs';
import pg from 'pg';

export const db = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL });
export const ADMIN = { email: 'admin@parfum.id', password: 'KhususTes123' };

let n = 0;
export async function buatPelanggan() {
  const akun = { email: `tes-${Date.now()}-${n++}@contoh.id`, password: 'Rahasia123' };
  await db.query("INSERT INTO users (name, email, password, role) VALUES ('Pelanggan Tes', $1, $2, 'customer')", [
    akun.email,
    await bcrypt.hash(akun.password, 4),
  ]);
  return akun;
}

export async function buatProduk(stok: number) {
  const slug = `tes-${Date.now()}-${n++}`;
  await db.query("INSERT INTO products (slug, name, category, price, stock) VALUES ($1, $2, 'unisex', 100000, $3)", [
    slug,
    `Parfum ${slug}`,
    stok,
  ]);
  return slug;
}

export async function stok(slug: string): Promise<number> {
  return (await db.query('SELECT stock FROM products WHERE slug = $1', [slug])).rows[0].stock;
}

export async function isiLogin(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Kata Sandi').fill(password);
  await page.getByRole('button', { name: 'Masuk' }).click();
}

export async function login(page: Page, akun: { email: string; password: string }) {
  await isiLogin(page, akun.email, akun.password);
  await expect(page).toHaveURL('/');
}

export async function keKeranjang(page: Page, slug: string, jumlah = 1) {
  await page.goto(`/produk/${slug}`);
  await page.locator('input[name=quantity]').fill(String(jumlah));
  await page.getByRole('button', { name: /tambah ke keranjang/i }).click();
  await expect(page).toHaveURL('/keranjang');
}

export async function checkout(page: Page) {
  await page.goto('/checkout');
  await page.locator('[name=shipping_phone]').fill('081234567890');
  await page.locator('[name=shipping_address]').fill('Jalan Percobaan Nomor 1, Jakarta');
  await page.locator('form:has([name=shipping_address]) button[type=submit]').click();
}
