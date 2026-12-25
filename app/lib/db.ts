import { Pool } from 'pg';

// Satu pool koneksi. Memakai POSTGRES_URL (otomatis dari Vercel Storage) atau DATABASE_URL.
// Neon memberi alamat dengan sslmode=require. Library pg memperlakukannya sama dengan verify-full,
// tapi menampilkan peringatan, jadi ditulis langsung.
const url = (process.env.POSTGRES_URL ?? process.env.DATABASE_URL)?.replace(/sslmode=(require|prefer|verify-ca)\b/, 'sslmode=verify-full');

const g = globalThis as unknown as { pool?: Pool };
export const pool =
  g.pool ?? (g.pool = new Pool({ connectionString: url }));
