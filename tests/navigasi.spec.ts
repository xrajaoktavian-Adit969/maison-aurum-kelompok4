import { expect, test } from '@playwright/test';
import { ADMIN, login } from './bantuan';

// Pernah terjadi: dengan loading.tsx, sekitar 1 dari 5 klik filter tidak memindahkan halaman (Next.js 15.5).
// Karena munculnya acak, setiap klik diulang beberapa kali.
test('klik menu dan filter katalog selalu memindahkan halaman', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1366, height: 768 });
  for (let i = 0; i < 12; i++) {
    await page.goto('/produk');
    await page.waitForTimeout([0, 300, 900][i % 3]);
    const area = page.locator(i % 2 ? 'header nav' : 'main nav').first();
    await area.getByRole('link', { name: 'Wanita', exact: true }).click();
    await expect(page, `klik ke-${i + 1}`).toHaveURL(/kategori=wanita/, { timeout: 5_000 });
  }
});

test('filter transaksi admin selalu berpindah', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1366, height: 768 });
  await login(page, ADMIN);
  for (let i = 0; i < 8; i++) {
    await page.goto('/admin/pesanan');
    await page.waitForTimeout([0, 400][i % 2]);
    await page.getByRole('link', { name: 'Selesai', exact: true }).click();
    await expect(page, `klik ke-${i + 1}`).toHaveURL(/status=selesai/, { timeout: 5_000 });
  }
});
