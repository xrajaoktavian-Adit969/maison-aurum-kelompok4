// Animasi mengikuti pengaturan perangkat ("kurangi gerakan"), kecuali pengunjung menyalakannya sendiri di website.
export const reducedByDevice = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isStill = () => reducedByDevice() && document.documentElement.dataset.motion !== 'on';

/** Dijalankan sebelum halaman digambar, supaya pilihan tersimpan langsung berlaku. */
export const MOTION_SCRIPT = `try{if(localStorage.getItem('animasi')==='on')document.documentElement.dataset.motion='on'}catch(e){}`;

export function setMotion(on: boolean) {
  try {
    if (on) localStorage.setItem('animasi', 'on');
    else localStorage.removeItem('animasi');
  } catch {
    // Penyimpanan browser diblokir: pilihan tidak bisa diingat
  }
  location.reload();
}
