// Botol parfum berbentuk SVG (tanpa file gambar). Warna cairan mengikuti `accent` produk.
function mix(hex: string, target: number, amount: number) {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
  const ch = (v: number) => Math.round(v + (target - v) * amount);
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

export function Bottle({
  accent = '#c9a45c',
  size = 50,
  className = '',
}: {
  accent?: string;
  size?: number;
  className?: string;
}) {
  const id = `b${accent.replace('#', '')}`;
  const light = mix(accent, 255, 0.35);
  const dark = mix(accent, 0, 0.45);

  return (
    <svg viewBox="0 0 200 300" className={className} role="img" aria-label="Botol parfum" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`${id}-liq`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={accent} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6a2c" />
          <stop offset="0.35" stopColor="#f0e2bd" />
          <stop offset="0.6" stopColor="#c9a45c" />
          <stop offset="1" stopColor="#7a5c24" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.03" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="100" cy="284" rx="72" ry="9" fill={`url(#${id}-shadow)`} />

      {/* badan botol */}
      <rect x="44" y="104" width="112" height="174" rx="12" fill="#0f0e0c" stroke="#c9a45c" strokeOpacity="0.55" strokeWidth="1.2" />
      <rect x="52" y="132" width="96" height="138" rx="7" fill={`url(#${id}-liq)`} />
      <rect x="52" y="132" width="96" height="6" fill="#fff" opacity="0.18" />
      <rect x="44" y="104" width="112" height="174" rx="12" fill={`url(#${id}-glass)`} />
      <rect x="58" y="112" width="7" height="156" rx="3.5" fill="#fff" opacity="0.16" />

      {/* label */}
      <rect x="70" y="170" width="60" height="68" fill="#f5efe2" />
      <rect x="73" y="173" width="54" height="62" fill="none" stroke="#a98543" strokeWidth="0.8" />
      <text x="100" y="196" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fill="#14120f" letterSpacing="2">
        M·A
      </text>
      <line x1="84" y1="204" x2="116" y2="204" stroke="#a98543" strokeWidth="0.8" />
      <text x="100" y="217" textAnchor="middle" fontFamily="Georgia, serif" fontSize="6.5" fill="#14120f" textLength="46" lengthAdjust="spacingAndGlyphs">
        EAU DE PARFUM
      </text>
      <text x="100" y="228" textAnchor="middle" fontFamily="Georgia, serif" fontSize="6" fill="#6b5a35">
        {size} ML
      </text>

      {/* leher & tutup emas */}
      <rect x="78" y="84" width="44" height="24" fill={`url(#${id}-gold)`} />
      <rect x="70" y="36" width="60" height="52" rx="5" fill={`url(#${id}-gold)`} />
      <rect x="70" y="36" width="60" height="6" rx="3" fill="#fff" opacity="0.25" />
      <line x1="70" y1="62" x2="130" y2="62" stroke="#5e4518" strokeOpacity="0.45" strokeWidth="0.8" />
    </svg>
  );
}
