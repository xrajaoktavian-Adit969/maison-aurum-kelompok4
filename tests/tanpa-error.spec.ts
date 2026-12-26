import { expect, test, type Page } from '@playwright/test';
import { ADMIN, buatPelanggan, buatProduk, checkout, keKeranjang, login } from './bantuan';

function catat(page: Page) {
  const temuan: string[] = [];
  page.on('pageerror', (e) => temuan.push(`${page.url()} error: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && temuan.push(`${page.url()} console: ${m.text()}`));
  page.on('response', (r) => r.status() >= 400 && temuan.push(`${r.status()} ${r.url()}`));
  return temuan;
}

test('tidak ada error di semua halaman, termasuk saat meninggalkannya', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1366, height: 768 });
  const slug = await buatProduk(5);
  const temuan = catat(page);

  for (const alamat of ['/', '/produk', '/produk?kategori=pria', `/produk/${slug}`, '/login', '/register']) await page.goto(alamat);

  await login(page, await buatPelanggan());
  await keKeranjang(page, slug);
  // Keluar dari keranjang lewat menu, tanpa memuat ulang halaman
  await page.locator('header nav').getByRole('link', { name: 'Koleksi' }).click();
  await expect(page).toHaveURL('/produk');
  await page.goto('/wishlist');
  await checkout(page);
  await expect(page).toHaveURL(/\/pesanan\//);
  await page.locator('header nav').getByRole('link', { name: 'Beranda' }).click();
  await expect(page).toHaveURL('/');
  await page.goto('/pesanan');

  await page.goto('/logout');
  await login(page, ADMIN);
  for (const alamat of ['/admin', '/admin/produk', '/admin/produk/create', '/admin/pesanan']) await page.goto(alamat);

  expect(temuan).toEqual([]);
});

test('halaman panjang tetap utuh di koneksi lambat', async ({ page }) => {
  test.setTimeout(180_000);
  await login(page, ADMIN);
  const temuan = catat(page);
  const cdp = await page.context().newCDPSession(page);
  for (const alamat of ['/', '/produk', '/admin']) {
    await page.goto(alamat);
    for (const kbps of [400, 150, 60, 400, 150, 60, 400, 150]) {
      const kecepatan = kbps * 1024;
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 20, downloadThroughput: kecepatan, uploadThroughput: kecepatan });
      await page.goto(alamat);
      await page.waitForTimeout(100);
    }
  }
  expect(temuan).toEqual([]);
});
