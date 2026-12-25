import { expect, test } from '@playwright/test';
import { ADMIN, buatPelanggan, buatProduk, checkout, db, keKeranjang, login, stok } from './bantuan';

test('checkout mengurangi stok, pembatalan mengembalikannya', async ({ page }) => {
  const slug = await buatProduk(5);
  await login(page, await buatPelanggan());
  await keKeranjang(page, slug, 2);
  await checkout(page);
  await expect(page.getByText('Terima kasih atas pesanan Anda')).toBeVisible();
  expect(await stok(slug)).toBe(3);

  await page.getByRole('button', { name: 'Batalkan Pesanan' }).click();
  await expect(page.getByText('Dibatalkan')).toBeVisible();
  expect(await stok(slug)).toBe(5);
});

test('botol terakhir tidak bisa terjual dua kali', async ({ browser }) => {
  const slug = await buatProduk(1);
  const [a, b] = await Promise.all([browser.newPage(), browser.newPage()]);
  for (const p of [a, b]) {
    await login(p, await buatPelanggan());
    await keKeranjang(p, slug);
  }
  await checkout(a);
  await expect(a.getByText('Terima kasih atas pesanan Anda')).toBeVisible();
  await checkout(b);
  await expect(b.getByText(/tinggal 0/)).toBeVisible();
  expect(await stok(slug)).toBe(0);
});

test('jumlah di keranjang tidak bisa melebihi stok', async ({ page }) => {
  const slug = await buatProduk(3);
  await login(page, await buatPelanggan());
  await keKeranjang(page, slug, 3);
  await expect(page.getByRole('button', { name: 'Tambah' })).toBeDisabled();
});

test('pesanan orang lain tidak bisa dibuka', async ({ page }) => {
  const slug = await buatProduk(2);
  await login(page, await buatPelanggan());
  await keKeranjang(page, slug);
  await checkout(page);
  await expect(page).toHaveURL(/\/pesanan\//);
  const alamat = page.url();
  await page.goto('/logout');
  await login(page, await buatPelanggan());
  await page.goto(alamat);
  await expect(page.getByText('tidak ditemukan')).toBeVisible();
});

test('admin menambah, mengubah, dan menghapus produk', async ({ page }) => {
  const nama = `Percobaan ${Date.now()}`;
  page.on('dialog', (d) => d.accept());
  await login(page, ADMIN);
  await page.goto('/admin/produk/create');
  await page.locator('#name').fill(nama);
  await page.locator('#price').fill('500000');
  await page.locator('#stock').fill('5');
  await page.locator('form:has(#price) button[type=submit]').click();
  const baris = page.locator('tr', { hasText: nama });
  await expect(baris).toBeVisible();

  await baris.locator('a[href$="/edit"]').click();
  await page.locator('#stock').fill('9');
  await page.locator('form:has(#price) button[type=submit]').click();
  await expect(page).toHaveURL('/admin/produk');
  expect((await db.query('SELECT stock FROM products WHERE name = $1', [nama])).rows[0].stock).toBe(9);

  await baris.getByRole('button', { name: 'Hapus' }).click();
  await expect(baris).toHaveCount(0);
});
