'use server';

import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { AuthError } from 'next-auth';
import { signIn } from '@/auth';
import { LOGIN_WINDOW_MINUTES, TooManyAttempts } from '@/app/lib/login-limit';
import { pool } from '@/app/lib/db';

// ---------- Login & Daftar ----------
export async function authenticate(prevState: string | undefined, formData: FormData) {
  try {
    // Selalu arahkan ke beranda setelah login (jangan bergantung pada halaman asal)
    formData.set('redirectTo', '/');
    await signIn('credentials', formData);
  } catch (error) {
    if (error instanceof TooManyAttempts) {
      return `Terlalu banyak percobaan. Coba lagi dalam ${LOGIN_WINDOW_MINUTES} menit.`;
    }
    if (error instanceof AuthError) {
      return error.type === 'CredentialsSignin' ? 'Email atau kata sandi salah.' : 'Terjadi kesalahan. Coba lagi.';
    }
    throw error;
  }
}

const RegisterSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama minimal 2 huruf.').max(80),
    email: z.string().trim().toLowerCase().email('Format email tidak valid.'),
    password: z.string().min(6, 'Kata sandi minimal 6 karakter.').max(72),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: 'Konfirmasi kata sandi tidak sama.', path: ['confirm'] });

export async function register(prevState: string | undefined, formData: FormData) {
  const parsed = RegisterSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return parsed.error.issues[0].message;
  const { name, email, password } = parsed.data;

  try {
    const exists = await pool.query('SELECT 1 FROM users WHERE email = $1', [email]);
    if (exists.rowCount) return 'Email sudah terdaftar. Silakan masuk.';
    await pool.query("INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, 'customer')", [
      name,
      email,
      await bcrypt.hash(password, 10),
    ]);
  } catch (e) {
    console.error(e);
    return 'Gagal mendaftar. Coba lagi.';
  }

  try {
    await signIn('credentials', { email, password, redirectTo: '/' });
  } catch (error) {
    if (error instanceof AuthError) return 'Akun dibuat, tetapi gagal masuk otomatis. Silakan masuk manual.';
    throw error;
  }
}