import { CredentialsSignin } from 'next-auth';
import { pool } from '@/app/lib/db';

// Pembatas percobaan login. Disimpan di database karena server Vercel tidak menyimpan memori antar permintaan.
export const LOGIN_WINDOW_MINUTES = 15;
const MAX_PER_ACCOUNT = 5; // gagal untuk satu email dari satu alamat IP
const MAX_PER_IP = 30; // gagal dari satu alamat IP ke email mana pun

export class TooManyAttempts extends CredentialsSignin {
  code = 'terlalu_banyak';
}

let ready: Promise<void> | undefined;

// Tabel dibuat otomatis saat login pertama, jadi tidak perlu perintah tambahan
function ensureTable() {
  ready ??= pool
    .query(
      `CREATE TABLE IF NOT EXISTS login_attempts (
         id BIGSERIAL PRIMARY KEY,
         email TEXT NOT NULL,
         ip TEXT NOT NULL,
         created_at TIMESTAMPTZ NOT NULL DEFAULT now());
       CREATE INDEX IF NOT EXISTS login_attempts_ip_idx ON login_attempts (ip, created_at);`,
    )
    .then(
      () => undefined,
      (e: { code?: string }) => {
        // Dua server membuat tabel bersamaan: tabelnya tetap jadi
        if (e.code === '23505' || e.code === '42P07') return;
        ready = undefined;
        throw e;
      },
    );
  return ready;
}

/** Mencatat satu percobaan. Hasilnya false kalau batasnya sudah terlewati. */
export async function registerAttempt(email: string, ip: string): Promise<boolean> {
  await ensureTable();
  await pool.query(`DELETE FROM login_attempts WHERE created_at < now() - interval '1 day'`);
  const { rows } = await pool.query<{ id: string }>(
    'INSERT INTO login_attempts (email, ip) VALUES ($1, $2) RETURNING id',
    [email, ip],
  );
  const count = await pool.query<{ account: number; total: number }>(
    `SELECT COUNT(*) FILTER (WHERE email = $1)::int AS account, COUNT(*)::int AS total
     FROM login_attempts
     WHERE ip = $2 AND created_at > now() - make_interval(mins => $3)`,
    [email, ip, LOGIN_WINDOW_MINUTES],
  );
  if (count.rows[0].account <= MAX_PER_ACCOUNT && count.rows[0].total <= MAX_PER_IP) return true;

  // Percobaan yang ditolak tidak dihitung, supaya masa tunggunya tidak bertambah terus
  await pool.query('DELETE FROM login_attempts WHERE id = $1', [rows[0].id]);
  return false;
}

export async function clearAttempts(email: string, ip: string) {
  await pool.query('DELETE FROM login_attempts WHERE email = $1 AND ip = $2', [email, ip]);
}
