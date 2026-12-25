export const formatRupiah = (amount: number) =>
  'Rp ' + new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(amount);

export const formatDate = (date: string | Date) =>
  new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta', // server Vercel memakai UTC
  });

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const generatePagination = (current: number, total: number) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, '...', total - 1, total];
  if (current >= total - 2) return [1, 2, '...', total - 2, total - 1, total];
  return [1, '...', current - 1, current, current + 1, '...', total];
};

// Tahun & bulan saat ini menurut waktu Jakarta (server Vercel memakai UTC)
export function jakartaNow() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jakarta', year: 'numeric', month: 'numeric' }).formatToParts(
    new Date(),
  );
  return {
    year: Number(parts.find((p) => p.type === 'year')?.value),
    month: Number(parts.find((p) => p.type === 'month')?.value),
  };
}

export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const MONTHS_LONG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

// Rp 12,5 jt / Rp 1,2 M / Rp 450 rb
export function formatCompactRupiah(n: number) {
  const f = (v: number) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(v);
  if (n >= 1_000_000_000) return `Rp ${f(n / 1_000_000_000)} M`;
  if (n >= 1_000_000) return `Rp ${f(n / 1_000_000)} jt`;
  if (n >= 1_000) return `Rp ${f(n / 1_000)} rb`;
  return `Rp ${f(n)}`;
}

// Persentase perubahan; null jika tidak ada pembanding
export function percentChange(cur: number, prev: number | null) {
  if (prev === null || prev === 0) return null;
  return ((cur - prev) / prev) * 100;
}
