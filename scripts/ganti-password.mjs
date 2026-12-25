// Mengganti password sebuah akun (misalnya admin). Jalankan: npm run ganti-password
import readline from 'node:readline';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const url = process.env.POSTGRES_URL ?? process.env.DATABASE_URL;
if (!url) {
  console.error('POSTGRES_URL di file .env masih kosong. Isi dulu, simpan, lalu ulangi.');
  process.exit(1);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
let hidden = false;
const write = rl._writeToOutput?.bind(rl);
if (write) rl._writeToOutput = (s) => { if (!hidden) write(s); };

async function ask(question, secret = false) {
  process.stdout.write(question);
  hidden = secret;
  const { value } = await lines.next();
  hidden = false;
  if (secret) process.stdout.write('\n');
  return (value ?? '').trim();
}

const pool = new pg.Pool({ connectionString: url });
try {
  const email = ((await ask('Email akun [admin@parfum.id]: ')) || 'admin@parfum.id').toLowerCase();
  const { rowCount } = await pool.query('SELECT 1 FROM users WHERE email = $1', [email]);
  if (!rowCount) throw new Error(`Akun ${email} tidak ditemukan.`);

  const password = await ask('Password baru (minimal 8 karakter, tidak terlihat saat diketik): ', true);
  if (password.length < 8 || password.length > 72) throw new Error('Password harus 8 sampai 72 karakter.');
  if ((await ask('Ulangi password baru: ', true)) !== password) throw new Error('Kedua password tidak sama.');

  await pool.query('UPDATE users SET password = $2 WHERE email = $1', [email, await bcrypt.hash(password, 10)]);
  console.log(`Berhasil. Password ${email} sudah diganti.`);
} catch (e) {
  console.error(`Gagal: ${e.message}`);
  process.exitCode = 1;
} finally {
  rl.close();
  await pool.end();
}
