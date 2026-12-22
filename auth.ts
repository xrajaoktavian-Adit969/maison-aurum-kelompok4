import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { pool } from '@/app/lib/db';
import { authConfig } from './auth.config';

type DbUser = { id: string; name: string; email: string; password: string; role: string };

async function getUser(email: string): Promise<DbUser | undefined> {
  const { rows } = await pool.query<DbUser>('SELECT id, name, email, password, role FROM users WHERE email = $1', [
    email,
  ]);
  return rows[0];
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsed = z.object({ email: z.string().email(), password: z.string().min(6) }).safeParse(credentials);
        if (!parsed.success) return null;
        const user = await getUser(parsed.data.email.toLowerCase());
        if (!user) return null;
        const ok = await bcrypt.compare(parsed.data.password, user.password);
        return ok ? { id: user.id, name: user.name, email: user.email, role: user.role } : null;
      },
    }),
  ],
});