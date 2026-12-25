import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { pool } from '@/app/lib/db';
import { TooManyAttempts, clearAttempts, registerAttempt } from '@/app/lib/login-limit';
import { authConfig } from './auth.config';

type DbUser = { id: string; name: string; email: string; password: string; role: string };

async function getUser(email: string): Promise<DbUser | undefined> {
  const { rows } = await pool.query<DbUser>('SELECT id, name, email, password, role FROM users WHERE email = $1', [
    email,
  ]);
  return rows[0];
}

// Hash acak yang tidak cocok dengan password mana pun
const DUMMY_HASH = bcrypt.hashSync(crypto.randomUUID(), 10);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials, request) {
        const parsed = z.object({ email: z.string().email(), password: z.string().min(6) }).safeParse(credentials);
        if (!parsed.success) return null;
        const email = parsed.data.email.toLowerCase();

        // Dicatat sebelum password diperiksa, supaya percobaan beruntun tidak bisa menyelinap
        const ip = request.headers?.get('x-forwarded-for')?.split(',')[0].trim() || 'lokal';
        if (!(await registerAttempt(email, ip))) throw new TooManyAttempts();

        const user = await getUser(email);
        // Email tidak terdaftar tetap dibandingkan, supaya lama responsnya sama
        const ok = await bcrypt.compare(parsed.data.password, user?.password ?? DUMMY_HASH);
        if (!user || !ok) return null;

        await clearAttempts(email, ip);
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
});