// Warna aroma yang sedang tampil, dipakai bersama oleh panggung beranda, halaman parfum, dan cairan di menu atas.
export const GOLD = '#b8862c';

let current = GOLD;
const listeners = new Set<(hex: string) => void>();

export const getAroma = () => current;

export function setAroma(hex: string) {
  current = hex;
  listeners.forEach((fn) => fn(hex));
}

export function onAroma(fn: (hex: string) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
