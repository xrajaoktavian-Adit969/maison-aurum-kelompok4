import { defineConfig } from '@playwright/test';

// Tes membuat dan menghapus data, jadi hanya boleh memakai database lokal, tidak pernah database website.
const url = process.env.TEST_DATABASE_URL;
if (!url || !['localhost', '127.0.0.1'].includes(new URL(url).hostname)) {
  throw new Error('TEST_DATABASE_URL harus mengarah ke database di localhost. Tes juga berjalan otomatis di GitHub (tab Actions).');
}

const env = {
  POSTGRES_URL: url,
  AUTH_SECRET: 'rahasia-khusus-tes-bukan-untuk-website',
  AUTH_TRUST_HOST: 'true',
  SEED_ADMIN_PASSWORD: 'KhususTes123',
};

export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: 'http://localhost:3100',
    locale: 'id-ID',
    trace: 'retain-on-failure',
    launchOptions: { args: ['--no-proxy-server'] },
  },
  webServer: {
    command: 'node scripts/seed.mjs && node scripts/seed-demo.mjs && npx next start -p 3100',
    url: 'http://localhost:3100/login',
    env,
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
