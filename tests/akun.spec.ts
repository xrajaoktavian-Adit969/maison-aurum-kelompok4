import { expect, test } from '@playwright/test';
import { ADMIN, buatPelanggan, db, isiLogin, login } from './bantuan';

test('halaman pelanggan dan admin wajib login', async ({ page }) => {
  for (const alamat of ['/keranjang', '/checkout', '/pesanan', '/wishlist', '/admin', '/admin/produk']) {
    await page.goto(alamat);
    await expect(page, alamat).toHaveURL(/\/login/);
  }
});

test('password salah ditolak, password benar diterima', async ({ page }) => {
  const akun = await buatPelanggan();
  await isiLogin(page, akun.email, 'password-salah');
  await expect(page.getByText('Email atau kata sandi salah.')).toBeVisible();
  await login(page, akun);
  await expect(page.getByRole('link', { name: 'Keluar' })).toBeVisible();
});

test('login dikunci setelah 5 kali gagal, akun lain tetap bisa masuk', async ({ page }) => {
  const akun = await buatPelanggan();
  for (let i = 0; i < 5; i++) {
    await isiLogin(page, akun.email, `salah-${i}-xx`);
    await expect(page.getByText('Email atau kata sandi salah.')).toBeVisible();
  }
  // Password benar pun ditolak selama masa tunggu
  await isiLogin(page, akun.email, akun.password);
  await expect(page.getByText(/Terlalu banyak percobaan/)).toBeVisible();

  await login(page, await buatPelanggan());

  // Terbuka lagi setelah 15 menit
  await page.goto('/logout');
  await db.query("UPDATE login_attempts SET created_at = now() - interval '16 minutes' WHERE email = $1", [akun.email]);
  await login(page, akun);
});

test('daftar akun baru: langsung masuk, password tersimpan sebagai hash', async ({ page }) => {
  const email = `baru-${Date.now()}@contoh.id`;
  const isi = async (ulang: string) => {
    await page.goto('/register');
    await page.locator('[name=name]').fill('Akun Baru');
    await page.locator('[name=email]').fill(email);
    await page.locator('[name=password]').fill('Rahasia123');
    await page.locator('[name=confirm]').fill(ulang);
    await page.locator('form button[type=submit]').click();
  };
  await isi('Berbeda123');
  await expect(page.getByText('Konfirmasi kata sandi tidak sama.')).toBeVisible();
  await isi('Rahasia123');
  await expect(page).toHaveURL('/');
  const { rows } = await db.query('SELECT password, role FROM users WHERE email = $1', [email]);
  expect(rows[0].role).toBe('customer');
  expect(rows[0].password).toMatch(/^\$2/);
});

test('pelanggan tidak bisa membuka dashboard, admin bisa', async ({ page }) => {
  await login(page, await buatPelanggan());
  await page.goto('/admin');
  await expect(page).toHaveURL('/');
  await page.goto('/logout');
  await login(page, ADMIN);
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

test('permintaan di belakang layar tidak memasang ulang cookie setelah logout', async ({ page }) => {
  await login(page, await buatPelanggan());
  const jawaban = await page.evaluate(async () => (await fetch('/produk')).status);
  expect(jawaban).toBe(200);

  const cookieDari = async (tujuan: string) =>
    (await page.request.get('/produk', { headers: { 'sec-fetch-dest': tujuan } })).headers()['set-cookie'] ?? '';
  expect(await cookieDari('empty')).toBe('');
  expect(await cookieDari('document')).toContain('session-token'); // sesi tetap diperpanjang saat halaman dibuka

  await page.goto('/logout');
  await page.goto('/keranjang');
  await expect(page).toHaveURL(/\/login/);
});
