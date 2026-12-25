import { expect, test, type Page } from '@playwright/test';
import { ADMIN, buatPelanggan, buatProduk, checkout, keKeranjang, login } from './bantuan';

test.use({ viewport: { width: 320, height: 700 } });

async function tidakMelebar(page: Page, alamat: string) {
  await page.goto(alamat);
  await expect(page.locator('h1')).toBeVisible();
  await page.waitForLoadState('networkidle');
  const lebih = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(lebih, `${alamat} melebar ${lebih}px di layar HP`).toBeLessThanOrEqual(0);
}

test('halaman toko pas di layar HP', async ({ page }) => {
  const slug = await buatProduk(3);
  for (const alamat of ['/', '/produk', `/produk/${slug}`, '/login', '/register']) await tidakMelebar(page, alamat);
  await login(page, await buatPelanggan());
  await keKeranjang(page, slug);
  await expect.poll(() => page.evaluate(() => window.scrollY), 'keranjang terbuka dari atas').toBe(0);
  await tidakMelebar(page, '/keranjang');
  await checkout(page);
  await expect(page).toHaveURL(/\/pesanan\//);
  await expect.poll(() => page.evaluate(() => window.scrollY), 'pesanan terbuka dari atas').toBe(0);
  for (const alamat of ['/keranjang', '/pesanan']) await tidakMelebar(page, alamat);
});

test('halaman admin pas di layar HP', async ({ page }) => {
  await login(page, ADMIN);
  for (const alamat of ['/admin', '/admin/produk', '/admin/produk/create', '/admin/pesanan']) await tidakMelebar(page, alamat);
});

test('menu HP menutup setelah link diklik', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Menu').click();
  await page.locator('details').getByRole('link', { name: 'Koleksi' }).click();
  await expect(page).toHaveURL('/produk');
  await expect(page.locator('details')).not.toHaveAttribute('open');
});
