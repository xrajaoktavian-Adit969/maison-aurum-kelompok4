import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

// Ikon saat website disimpan ke layar utama HP
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#14120f', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="136" height="136" viewBox="6 4 52 56">
          <rect x="24" y="8" width="16" height="13" rx="2" fill="#e6cf9a" />
          <rect x="27" y="20" width="10" height="6" fill="#a98543" />
          <rect x="14" y="25" width="36" height="32" rx="5" fill="#c9a45c" />
          <rect x="23" y="34" width="18" height="15" fill="#14120f" />
        </svg>
      </div>
    ),
    size,
  );
}
