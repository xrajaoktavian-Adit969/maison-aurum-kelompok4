// Tiga pemandangan canvas untuk panel kategori. Setiap benda punya kedalaman (z):
// yang jauh digambar di belakang botol, yang dekat di depannya.

type Ctx = CanvasRenderingContext2D;
export type SceneName = 'bara' | 'kelopak' | 'cahaya';

type P = { u: number; y: number; vx: number; vy: number; z: number; a: number; spin: number; s: number; life: number; born: number };

const TAU = Math.PI * 2;

// Ketajaman gambar. Diturunkan otomatis kalau perangkatnya kewalahan, supaya gerakannya tetap mulus.
let sharpness = 1.5;
export const lowerSharpness = () => (sharpness > 0.6 ? !!(sharpness *= 0.66) : false);

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

function stage(back: HTMLCanvasElement, front: HTMLCanvasElement) {
  const ctx = [back.getContext('2d')!, front.getContext('2d')!];
  const v = { W: 1, H: 1, px: -9, py: -9, gx: 0, gy: 0 };
  return {
    ctx,
    v,
    resize(w: number, h: number) {
      const k = Math.min(devicePixelRatio || 1, sharpness);
      v.W = w;
      v.H = h;
      [back, front].forEach((c, i) => {
        c.width = Math.round(w * k);
        c.height = Math.round(h * k);
        ctx[i].setTransform(k, 0, 0, k, 0, 0);
      });
    },
    // Gerakan kursor menjadi angin yang mereda sendiri
    pointer(u: number, y: number, dx: number, dy: number) {
      v.px = u;
      v.py = y;
      v.gx = Math.max(-420, Math.min(420, v.gx + dx * 9));
      v.gy = Math.max(-420, Math.min(420, v.gy + dy * 9));
    },
    begin(dt: number) {
      ctx.forEach((c) => c.clearRect(0, 0, v.W, v.H));
      v.gx *= Math.exp(-dt * 2.2);
      v.gy *= Math.exp(-dt * 2.2);
    },
    /** Dorongan angin untuk benda di (x, y): kuat di dekat kursor. */
    wind(x: number, y: number) {
      const dx = x - v.px * v.W;
      const dy = y - v.py;
      return 0.18 + 0.82 * Math.exp(-(dx * dx + dy * dy) / 26000);
    },
  };
}

function sprite(size: number, paint: (c: Ctx, r: number) => void) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.translate(size / 2, size / 2);
  paint(g, size / 2);
  return c;
}

const glowSprite = (stops: [number, string][]) =>
  sprite(128, (c, r) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    c.fillStyle = g;
    c.fillRect(-r, -r, r * 2, r * 2);
  });

/* ---------- Wanita: kelopak mawar ---------- */
function kelopak(back: HTMLCanvasElement, front: HTMLCanvasElement) {
  const S = stage(back, front);
  const petal = (light: string, mid: string, dark: string, blur: number) =>
    sprite(120, (c) => {
      if (blur) c.filter = `blur(${blur}px)`;
      const g = c.createRadialGradient(-6, -20, 4, 0, 4, 52);
      g.addColorStop(0, light);
      g.addColorStop(0.5, mid);
      g.addColorStop(1, dark);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, 44);
      c.bezierCurveTo(-34, 26, -46, -14, -24, -36);
      c.bezierCurveTo(-14, -46, -5, -40, 0, -32);
      c.bezierCurveTo(5, -40, 16, -46, 25, -35);
      c.bezierCurveTo(46, -12, 33, 27, 0, 44);
      c.fill();
      c.strokeStyle = 'rgba(255,235,240,0.28)';
      c.lineWidth = 1.2;
      c.beginPath();
      for (const k of [-15, 0, 15]) {
        c.moveTo(0, 38);
        c.quadraticCurveTo(k * 1.3, 4, k, -24);
      }
      c.stroke();
    });
  const art = [
    petal('#ff9fb6', '#d7486d', '#8c1f3f', 0),
    petal('#ffc2cf', '#e8688a', '#a72c50', 0),
    petal('#f07f9b', '#bd3459', '#6f1530', 0),
    petal('#ff9fb6', '#d7486d', '#8c1f3f', 5),
  ];
  const make = (y: number): P => ({ u: rnd(-0.05, 1.05), y, vx: 0, vy: 0, z: Math.random(), a: rnd(0, TAU), spin: rnd(-1.4, 1.4), s: rnd(0.75, 1.25), life: -1, born: 0 });
  const list: P[] = Array.from({ length: 52 }, () => make(rnd(-60, 700)));

  return {
    ...S,
    burst(u: number, y: number) {
      for (let i = 0; i < (S.v.W < 500 ? 10 : 20); i++) {
        const ang = rnd(-Math.PI * 0.95, -Math.PI * 0.05);
        const v = rnd(120, 430);
        list.push({ ...make(y), u, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, z: rnd(0.25, 1), s: rnd(0.45, 0.95), life: rnd(3, 5), born: 0 });
      }
    },
    draw(t: number, dt: number) {
      S.begin(dt);
      const { W, H, gx, gy } = S.v;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (W < 500 && p.life < 0 && i % 2) continue; // panel HP lebih lengang
        p.born += dt;
        const far = 0.4 + p.z * 0.95;
        const x = p.u * W;
        const f = S.wind(x, p.y) * far;
        const drag = Math.exp(-dt * 1.7);
        p.vx *= drag;
        p.vy *= drag;
        p.u += ((p.vx + Math.sin(t * 0.9 + p.a * 3) * 34 * far - 16 * far + gx * f) * dt) / W;
        p.y += (p.vy + (44 + Math.sin(t * 1.6 + p.a) * 20) * far + gy * f) * dt;
        p.a += (p.spin + gx * f * 0.006) * dt;
        if (p.y > H + 70 || (p.life > 0 && p.born > p.life)) {
          if (p.life > 0) {
            list.splice(i, 1);
            continue;
          }
          Object.assign(p, make(-60));
        }
        if (p.u < -0.12) p.u = 1.1;
        if (p.u > 1.12) p.u = -0.1;
        const near = p.z > 0.93;
        const size = (near ? 118 : 22 + p.z * 46) * p.s;
        const c = S.ctx[p.z > 0.55 ? 1 : 0];
        c.save();
        c.globalAlpha = (near ? 0.5 : 0.45 + p.z * 0.55) * Math.min(1, p.born * 5) * (p.life > 0 ? Math.min(1, (p.life - p.born) * 1.5) : 1);
        c.translate(x, p.y);
        c.rotate(p.a);
        // Membalik seperti kelopak sungguhan: lebarnya menyempit lalu melebar lagi
        c.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(t * (0.8 + p.s * 0.7) + p.a)));
        c.drawImage(art[near ? 3 : Math.floor(p.s * 97) % 3], -size / 2, -size / 2, size, size);
        c.restore();
      }
    },
  };
}

/* ---------- Pria: asap oud dan bara ---------- */
function bara(back: HTMLCanvasElement, front: HTMLCanvasElement) {
  const S = stage(back, front);
  const smoke = sprite(256, (c, r) => {
    for (let i = 0; i < 26; i++) {
      const a = rnd(0, TAU);
      const d = rnd(0, r * 0.5);
      const q = rnd(r * 0.2, r * 0.48);
      const g = c.createRadialGradient(Math.cos(a) * d, Math.sin(a) * d, 0, Math.cos(a) * d, Math.sin(a) * d, q);
      g.addColorStop(0, 'rgba(255,186,120,0.034)');
      g.addColorStop(1, 'rgba(255,170,90,0)');
      c.fillStyle = g;
      c.fillRect(-r, -r, r * 2, r * 2);
    }
  });
  const spark = glowSprite([[0, 'rgba(255,248,220,1)'], [0.12, 'rgba(255,206,110,0.95)'], [0.35, 'rgba(255,130,40,0.35)'], [1, 'rgba(255,90,20,0)']]);
  const fire = glowSprite([[0, 'rgba(255,150,60,0.55)'], [0.5, 'rgba(220,90,20,0.2)'], [1, 'rgba(180,60,10,0)']]);

  const puffs = Array.from({ length: 13 }, () => ({ u: Math.random(), k: Math.random(), a: rnd(0, TAU), w: rnd(-0.25, 0.25), s: rnd(0.8, 1.5) }));
  const make = (y: number): P => ({ u: Math.random(), y, vx: 0, vy: 0, z: Math.random(), a: rnd(0, TAU), spin: rnd(0.6, 1.8), s: rnd(0.6, 1.4), life: -1, born: 0 });
  const list: P[] = Array.from({ length: 80 }, () => make(rnd(0, 700)));

  return {
    ...S,
    burst(u: number, y: number) {
      for (let i = 0; i < 46; i++) {
        const ang = rnd(-Math.PI * 0.92, -Math.PI * 0.08);
        const v = rnd(90, 520);
        list.push({ ...make(y), u, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, z: rnd(0.3, 1), life: rnd(1.2, 2.8), born: 0 });
      }
    },
    draw(t: number, dt: number) {
      S.begin(dt);
      const { W, H, gx, gy } = S.v;
      const [b] = S.ctx;
      S.ctx.forEach((c) => (c.globalCompositeOperation = 'lighter'));

      // Cahaya api dari bawah, berkedip tidak beraturan
      const flick = 0.75 + 0.14 * Math.sin(t * 7.3) + 0.11 * Math.sin(t * 12.7 + 1);
      b.globalAlpha = flick;
      b.drawImage(fire, -W * 0.25, H * 0.5, W * 1.5, H * 0.95);

      for (const s of puffs) {
        s.k += dt * 0.075 * s.s;
        if (s.k > 1) Object.assign(s, { k: 0, u: Math.random() });
        s.u += ((gx * 0.12 + Math.sin(t * 0.4 + s.a) * 14) * dt) / W;
        const size = (190 + s.k * 420) * s.s;
        b.save();
        b.globalAlpha = Math.sin(s.k * Math.PI) * 0.8;
        b.translate(s.u * W, H * (1.08 - s.k * 1.15));
        b.rotate(s.a + t * s.w);
        b.drawImage(smoke, -size / 2, -size / 2, size, size);
        b.restore();
      }

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.born += dt;
        const far = 0.35 + p.z;
        const x = p.u * W;
        const f = S.wind(x, p.y) * far;
        const drag = Math.exp(-dt * 1.5);
        p.vx *= drag;
        p.vy *= drag;
        const mx = p.vx + Math.sin(t * p.spin * 1.7 + p.a) * 46 * far + gx * f;
        const my = p.vy - (50 + 46 * p.s) * far + gy * f;
        p.u += (mx * dt) / W;
        p.y += my * dt;
        if (p.y < -30 || (p.life > 0 && p.born > p.life)) {
          if (p.life > 0) {
            list.splice(i, 1);
            continue;
          }
          Object.assign(p, make(H + rnd(10, 90)));
        }
        if (p.u < -0.05) p.u = 1.04;
        if (p.u > 1.05) p.u = -0.04;
        const c = S.ctx[p.z > 0.6 ? 1 : 0];
        const size = (7 + p.z * 17) * p.s;
        const up = p.life > 0 ? 1 - p.born / p.life : Math.min(1, 0.25 + (p.y / H) * 1.1);
        c.globalAlpha = Math.max(0, up * (0.6 + 0.4 * Math.sin(t * 9 * p.spin + p.a * 5)));
        // Ditarik searah gerakan supaya tampak melesat
        c.save();
        c.translate(x, p.y);
        c.rotate(Math.atan2(my, mx));
        const long = 1 + Math.min(2.6, Math.hypot(mx, my) / 150);
        c.drawImage(spark, (-size * long) / 2, -size / 2, size * long, size);
        c.restore();
      }
      S.ctx.forEach((c) => {
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
      });
    },
  };
}

/* ---------- Unisex: pita cahaya dan gelembung kaca ---------- */
function cahaya(back: HTMLCanvasElement, front: HTMLCanvasElement) {
  const S = stage(back, front);
  const bubble = sprite(200, (c, r) => {
    const R = r * 0.94;
    let g = c.createRadialGradient(0, 0, R * 0.55, 0, 0, R);
    g.addColorStop(0, 'rgba(200,190,255,0.02)');
    g.addColorStop(0.78, 'rgba(170,190,255,0.14)');
    g.addColorStop(0.95, 'rgba(235,225,255,0.6)');
    g.addColorStop(1, 'rgba(255,255,255,0.12)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.fill();
    c.lineWidth = r * 0.075;
    c.lineCap = 'round';
    [['rgba(140,230,255,0.75)', 0.35, 1.25], ['rgba(255,170,230,0.7)', 1.7, 2.6], ['rgba(255,226,160,0.55)', 3.5, 4.1]].forEach(([col, a, z]) => {
      c.strokeStyle = col as string;
      c.beginPath();
      c.arc(0, 0, R * 0.9, a as number, z as number);
      c.stroke();
    });
    g = c.createRadialGradient(-R * 0.38, -R * 0.42, 0, -R * 0.38, -R * 0.42, R * 0.3);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(-R * 0.38, -R * 0.42, R * 0.26, R * 0.16, -0.75, 0, TAU);
    c.fill();
  });
  const make = (y: number): P => ({ u: Math.random(), y, vx: 0, vy: 0, z: Math.random(), a: rnd(0, TAU), spin: rnd(0.5, 1.3), s: rnd(0.4, 1.3), life: -1, born: 0 });
  const list: P[] = Array.from({ length: 24 }, () => make(rnd(0, 700)));
  const ribbons = [
    { y: 0.36, h: 0.15, hue: 192, n: 22, v: 0.42 },
    { y: 0.56, h: 0.19, hue: 268, n: 28, v: -0.33 },
    { y: 0.76, h: 0.14, hue: 322, n: 20, v: 0.5 },
  ];

  return {
    ...S,
    burst(u: number, y: number) {
      for (let i = 0; i < 16; i++) {
        const ang = rnd(-Math.PI * 0.95, -Math.PI * 0.05);
        const v = rnd(90, 380);
        list.push({ ...make(y), u, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, z: rnd(0.4, 1), s: rnd(0.18, 0.62), life: rnd(2.4, 4.2), born: 0 });
      }
    },
    draw(t: number, dt: number) {
      S.begin(dt);
      const { W, H, gx, gy, px, py } = S.v;
      const [b] = S.ctx;
      b.globalCompositeOperation = 'lighter';
      const step = Math.max(14, W / 46);
      for (const r of ribbons) {
        for (let k = 0; k < r.n; k++) {
          const q = k / (r.n - 1);
          b.strokeStyle = `hsla(${r.hue + q * 40}, 95%, ${66 + q * 12}%, ${0.05 + 0.3 * Math.sin(q * Math.PI) ** 2})`;
          b.lineWidth = 1.3;
          b.beginPath();
          for (let x = -step; x <= W + step; x += step) {
            const n = x / Math.max(W, 520);
            const pull = Math.exp(-(((x - px * W) / 150) ** 2)) * Math.max(-0.12, Math.min(0.12, (py / H - r.y) * 0.4));
            const y =
              H * (r.y + pull + r.h * Math.sin(n * 5.2 + t * r.v * 2 + q * 1.5) * Math.cos(n * 2.1 - t * r.v * 1.1 + q * 0.9) + (q - 0.5) * 0.1 * Math.sin(n * 3 + t * 0.7));
            if (x < 0) b.moveTo(x, y);
            else b.lineTo(x, y);
          }
          b.stroke();
        }
      }
      b.globalCompositeOperation = 'source-over';

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.born += dt;
        const far = 0.35 + p.z * 0.9;
        const x = p.u * W;
        const f = S.wind(x, p.y) * far;
        const drag = Math.exp(-dt * 1.6);
        p.vx *= drag;
        p.vy *= drag;
        p.u += ((p.vx + Math.sin(t * p.spin + p.a) * 22 + gx * f * 0.7) * dt) / W;
        p.y += (p.vy - (26 + 30 / p.s) * far * 0.8 + gy * f * 0.7) * dt;
        const pop = p.life > 0 ? p.life - p.born : 9;
        if (p.y < -90 || pop <= 0) {
          if (p.life > 0) {
            list.splice(i, 1);
            continue;
          }
          Object.assign(p, make(H + rnd(60, 160)));
        }
        if (p.u < -0.1) p.u = 1.08;
        if (p.u > 1.1) p.u = -0.08;
        const grow = Math.min(1, p.born * 3.5) * (pop < 0.18 ? 1 + (0.18 - pop) * 2.4 : 1);
        const size = (26 + p.z * 66) * p.s * grow;
        const wob = Math.sin(t * 3.1 * p.spin + p.a) * 0.045;
        const c = S.ctx[p.z > 0.55 ? 1 : 0];
        c.save();
        c.globalAlpha = (0.45 + p.z * 0.55) * Math.min(1, pop / 0.18);
        c.translate(x, p.y);
        c.scale(1 + wob, 1 - wob);
        c.drawImage(bubble, -size / 2, -size / 2, size, size);
        c.restore();
      }
    },
  };
}

export const SCENES = { bara, kelopak, cahaya };
