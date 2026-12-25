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

test.describe('panggung aroma di beranda', () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test('menyemprot botol mengganti parfum, tombol nama memilih langsung', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const stage = page.getByRole('region', { name: 'Parfum pilihan' });
    const terpilih = stage.locator('button[aria-pressed=true]');
    await terpilih.waitFor();
    const awal = await terpilih.innerText();

    await stage.getByRole('button', { name: /^Semprot/ }).click();
    await expect(terpilih).not.toHaveText(awal);

    await stage.getByRole('button', { name: awal, exact: true }).click();
    await expect(terpilih).toHaveText(awal);
    await expect(stage.getByRole('button', { name: 'Putar parfum otomatis' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('tidak bergerak sendiri kalau animasi dimatikan di perangkat', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const terpilih = page.locator('button[aria-pressed=true]');
    const awal = await terpilih.innerText();
    await page.waitForTimeout(8_500);
    await expect(terpilih).toHaveText(awal);
  });
});

test('halaman toko pas di tablet dan laptop kecil', async ({ page }) => {
  for (const width of [768, 820, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const alamat of ['/', '/produk']) await tidakMelebar(page, alamat);
    // Nama parfum terpanjang tidak boleh keluar layar
    await page.goto('/');
    await page.getByRole('button', { name: 'Midnight Vetiver', exact: true }).click();
    await expect(page.locator('button[aria-pressed=true]')).toHaveText('Midnight Vetiver');
    await page.waitForTimeout(1_500);
    const kanan = await page.locator('.scent-name .letter').evaluateAll((els) => Math.max(...els.map((e) => e.getBoundingClientRect().right)));
    expect(kanan, `nama parfum di lebar ${width}`).toBeLessThanOrEqual(width);
  }
});

test('jaring, coretan judul, dan animasi Lottie muncul', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  await expect(page.locator('.vanta-canvas')).toHaveCount(1);
  await expect(page.locator('h1 .rough-annotation path').first()).toBeAttached();
  await page.getByRole('heading', { name: 'Belanja tanpa ribet' }).scrollIntoViewIfNeeded();
  for (const nama of ['antar', 'bayar', 'batal']) await expect(page.locator(`[data-lottie=${nama}] svg`)).toBeVisible();
});

test('animasi bisa dinyalakan walaupun dimatikan di perangkat', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Nyalakan animasi' }).click();
  await expect(page.getByRole('button', { name: 'Matikan animasi' })).toBeVisible();
  await expect(page.locator('.vanta-canvas')).toHaveCount(1);
  await page.getByRole('button', { name: 'Matikan animasi' }).click();
  await expect(page.getByRole('button', { name: 'Nyalakan animasi' })).toBeVisible();
  await expect(page.locator('.vanta-canvas')).toHaveCount(0);
});
