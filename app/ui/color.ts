export type RGB = [number, number, number];

export function toRgb(hex: string): RGB {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const toHex = (rgb: number[]) => `#${rgb.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')}`;

/** Mencampur warna ke putih (255) atau hitam (0). */
export const mix = (hex: string, target: number, amount: number) =>
  toHex(toRgb(hex).map((v) => v + (target - v) * amount));

/** Warna kabut (0..1): terang disamakan, supaya cairan gelap seperti oud tetap berpendar. */
export function glow(hex: string): RGB {
  const c = toRgb(hex);
  const k = 0.74 / Math.max(...c, 1);
  return [c[0] * k, c[1] * k, c[2] * k];
}
