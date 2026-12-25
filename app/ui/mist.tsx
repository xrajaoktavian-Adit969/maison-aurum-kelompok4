'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { glow, type RGB } from '@/app/ui/color';

const VERT = 'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}';

// Kabut dari noise bertumpuk. Warna baru (b) menyebar dari titik semprot (o) menutupi warna lama (a).
const FRAG = `
precision highp float;
uniform vec2 r,o,m; uniform float t,k,s,h0; uniform vec3 a,b;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,g=.5;for(int i=0;i<5;i++){v+=g*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;g*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r; float ar=r.x/r.y;
  vec2 p=vec2(uv.x*ar,uv.y), d=p-vec2(m.x*ar,m.y);
  p+=d*.35*exp(-dot(d,d)*7.);
  vec2 q=vec2(fbm(p*1.5+t*.06),fbm(p*1.5+vec2(4.3,1.7)-t*.05));
  float n=smoothstep(.28,.82,fbm(p*1.35+q*1.9+vec2(t*.03,-t*.07)));
  float dist=length((uv-o)*vec2(ar,1.));
  float w=smoothstep(k*2.6,k*2.6-.55,dist+(q.y-.5)*.8);
  vec3 c=mix(a,b,w);
  float burst=exp(-s*1.3)*smoothstep(.14+s*.75,0.,dist+(q.x-.5)*.45);
  float halo=exp(-pow(length((uv-vec2(.5,.52))*vec2(ar*.8,1.15)),2.)*4.);
  vec3 deep=c*.17+vec3(.022,.02,.018), lit=mix(c,vec3(1.),.1);
  vec3 col=mix(deep,lit,clamp(n*.5+halo*.34,0.,.8));
  float jet=h0*smoothstep(.12+.5*h0,0.,dist+(fbm(p*3.+vec2(0.,-t*.6))-.5)*.5);
  col+=mix(lit,vec3(1.),.35)*max(burst*.75,jet*.85);
  col*=1.-.5*smoothstep(.35,1.,length((uv-.5)*vec2(1.25,1.)));
  col+=(h(gl_FragCoord.xy+t)-.5)*.018;
  gl_FragColor=vec4(col,1.);
}`;

export type MistHandle = {
  /** Semburan dari satu titik, dalam pecahan ukuran area (0..1, y dari atas). */
  spray: (x: number, y: number) => void;
  /** Semburan terus-menerus selama tombol ditahan. */
  hold: (down: boolean, x?: number, y?: number) => void;
};

export function Mist({ accent, className = '', ref }: { accent: string; className?: string; ref?: Ref<MistHandle> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({
    from: glow(accent) as RGB,
    to: glow(accent) as RGB,
    origin: [0.5, 0.72],
    changedAt: -10,
    sprayedAt: -10,
    pointer: [0.5, 0.5],
    target: [0.5, 0.5],
    held: false,
    jet: 0,
  });
  const first = useRef(true);
  const now = () => performance.now() / 1000;

  useImperativeHandle(ref, () => ({
    spray(x, y) {
      state.current.origin = [x, 1 - y];
      state.current.sprayedAt = now();
    },
    hold(down, x = 0.5, y = 0.3) {
      state.current.held = down;
      if (down) state.current.origin = [x, 1 - y];
    },
  }));

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const s = state.current;
    s.from = s.to;
    s.to = glow(accent);
    s.changedAt = now();
  }, [accent]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) {
      canvas.hidden = true; // latar warna CSS di belakangnya tetap tampil
      return;
    }
    const s = state.current;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.hidden = true;
      return;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, 'v');
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'v'), 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const loc = { r: u('r'), o: u('o'), m: u('m'), t: u('t'), k: u('k'), s: u('s'), h0: u('h0'), a: u('a'), b: u('b') };

    const draw = () => {
      const t = now();
      s.pointer = s.pointer.map((v, i) => v + (s.target[i] - v) * 0.06);
      gl.uniform2f(loc.r, canvas.width, canvas.height);
      gl.uniform2f(loc.o, s.origin[0], s.origin[1]);
      gl.uniform2f(loc.m, s.pointer[0], s.pointer[1]);
      gl.uniform1f(loc.t, (t * 2.4) % 3600);
      gl.uniform1f(loc.k, Math.min(1, (t - s.changedAt) / 1.7));
      gl.uniform1f(loc.s, t - s.sprayedAt);
      s.jet += ((s.held ? 1 : 0) - s.jet) * (s.held ? 0.09 : 0.05);
      gl.uniform1f(loc.h0, s.jet);
      gl.uniform3fv(loc.a, s.from);
      gl.uniform3fv(loc.b, s.to);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // Kabut memang buram, jadi digambar kecil lalu diperbesar: ringan untuk HP dan laptop lama
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const k = Math.min(0.5, 720 / Math.max(width, 1));
      canvas.width = Math.max(1, Math.round(width * k));
      canvas.height = Math.max(1, Math.round(height * k));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    let last = 0;
    let visible = false;
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (ms - last < 30) return;
      last = ms;
      draw();
    };
    const toggle = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      toggle();
    });
    io.observe(canvas);
    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      s.target = [(e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height];
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', toggle);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', toggle);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{ background: `radial-gradient(circle at 50% 45%, color-mix(in oklab, ${accent} 60%, #0a0a0a), #0a0a0a 90%)` }}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
