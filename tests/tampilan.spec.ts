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
  await page.getByLabel('Menu', { exact: true }).click();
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
    expect(errors).toEqual([]);
  });

  test('menahan tombol menekan tutup botol, melepasnya mengganti parfum', async ({ page }) => {
    await page.goto('/');
    const tombol = page.getByRole('button', { name: /^Semprot/ });
    const terpilih = page.locator('button[aria-pressed=true]');
    const awal = await terpilih.innerText();
    await tombol.hover();
    await page.mouse.down();
    await expect(tombol).toHaveClass(/is-down/);
    await page.waitForTimeout(800);
    await expect(terpilih).toHaveText(awal); // belum berganti selama masih ditahan
    await page.mouse.up();
    await expect(tombol).not.toHaveClass(/is-down/);
    await expect(terpilih).not.toHaveText(awal);
  });

  test('parfum dan panel kategori berganti sendiri terus-menerus', async ({ page }) => {
    await page.goto('/');
    const terpilih = page.locator('button[aria-pressed=true]');
    await page.getByRole('button', { name: 'Rose Absolu', exact: true }).click();
    await expect(terpilih).toHaveText('Rose Absolu');
    await expect(terpilih).not.toHaveText('Rose Absolu', { timeout: 15_000 }); // tetap berjalan setelah dipilih manual

    const aktif = page.locator('.world[data-active=true]');
    await page.mouse.move(2, 2);
    await aktif.scrollIntoViewIfNeeded();
    await page.mouse.move(2, 2);
    const awal = await aktif.innerText();
    await expect(aktif).not.toHaveText(awal, { timeout: 15_000 });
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

test('menu atas: ombak naik di menu yang ditunjuk, warna ikut parfum', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/produk');
  const menu = page.getByRole('navigation', { name: 'Menu utama' });
  await expect(menu.locator('[aria-current=page]')).toHaveText('Koleksi');
  const wanita = menu.getByRole('link', { name: 'Wanita' });

  // Tinggi cairan (piksel berwarna teratas) tepat di bawah menu Wanita
  const permukaan = () =>
    wanita.evaluate((el) => {
      const c = document.querySelector<HTMLCanvasElement>('.tube canvas')!;
      const b = c.getBoundingClientRect();
      const k = c.width / b.width;
      const r = el.getBoundingClientRect();
      const d = c.getContext('2d')!.getImageData(Math.round((r.left + r.width / 2 - b.left) * k), 0, 1, c.height).data;
      for (let y = 0; y < c.height; y++) if (d[y * 4 + 3] > 200) return y / c.height;
      return 1;
    });
  await page.mouse.move(5, 700);
  await page.waitForTimeout(1_500);
  const tenang = await permukaan();
  await wanita.hover();
  await expect.poll(permukaan).toBeLessThan(tenang - 0.15);
  await wanita.click();
  await expect(page).toHaveURL(/kategori=wanita/);
  await expect(menu.locator('[aria-current=page]')).toHaveText('Wanita');
});
