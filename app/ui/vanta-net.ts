// Vanta.js NET. Hanya bagian three.js yang dipakai yang ikut dimuat, dan baru dimuat saat dibutuhkan.
import {
  AdditiveBlending, AmbientLight, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshLambertMaterial, Object3D, PerspectiveCamera, Raycaster, Scene, SphereGeometry, SpotLight,
  Vector2, Vector3, WebGLRenderer,
} from 'three';
import NET from 'vanta/dist/vanta.net.min';

const THREE = {
  AdditiveBlending, AmbientLight, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshLambertMaterial, Object3D, PerspectiveCamera, Raycaster, Scene, SphereGeometry, SpotLight,
  Vector2, Vector3, WebGLRenderer,
  VertexColors: true, // Vanta memakai nama lama; di three.js terbaru nilainya cukup true
};

export function startNet(el: HTMLElement) {
  const small = innerWidth < 768;
  const effect = NET({
    el,
    THREE,
    color: 0xe6cf9a, // emas Maison Aurum
    backgroundColor: 0x000000,
    backgroundAlpha: 0, // tembus pandang: kabut warna parfum tetap terlihat di belakangnya
    points: small ? 8 : 11,
    maxDistance: 22,
    spacing: small ? 17 : 16,
    mouseControls: true,
    touchControls: true,
    gyroControls: false,
  });
  effect.points?.forEach((p) => (p.r *= 5));

  // Kalau mouse diam, kamera tetap berkeliling pelan
  let lastMove = -Infinity;
  const onMove = () => (lastMove = performance.now());
  addEventListener('pointermove', onMove, { passive: true });
  const drift = setInterval(() => {
    const t = performance.now();
    if (t - lastMove > 1500) effect.onMouseMove(0.5 + 0.42 * Math.sin(t / 5200), 0.5 + 0.4 * Math.cos(t / 3900));
  }, 60);

  return () => {
    clearInterval(drift);
    removeEventListener('pointermove', onMove);
    effect.destroy();
  };
}
