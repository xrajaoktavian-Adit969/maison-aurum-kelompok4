import { ImageResponse } from 'next/og';
import { SITE } from '@/app/lib/site';

export const alt = `${SITE.name}, ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Gambar preview saat link website dibagikan (WhatsApp, Instagram, dan lainnya)
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 110px 0 90px',
          background: 'linear-gradient(120deg, #0a0a0a 45%, #2a251c 100%)',
          color: '#f5efe2',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 92, color: '#e6cf9a', letterSpacing: -1 }}>{SITE.name}</div>
          <div style={{ marginTop: 14, fontSize: 38, color: '#d8cfbd' }}>{SITE.tagline}</div>
          <div style={{ marginTop: 44, width: 120, height: 3, background: '#c9a45c' }} />
          <div style={{ marginTop: 34, fontSize: 28, color: '#b9b0a0' }}>Koleksi pria, wanita, dan unisex</div>
        </div>
        <svg width="270" height="460" viewBox="40 30 120 252">
          <rect x="44" y="104" width="112" height="174" rx="12" fill="#0f0e0c" stroke="#c9a45c" strokeWidth="1.5" />
          <rect x="52" y="132" width="96" height="138" rx="7" fill="#c9a45c" />
          <rect x="100" y="132" width="48" height="138" rx="7" fill="#a98543" />
          <rect x="70" y="170" width="60" height="68" fill="#f5efe2" />
          <rect x="74" y="174" width="52" height="60" fill="none" stroke="#a98543" strokeWidth="1" />
          <rect x="78" y="84" width="44" height="22" fill="#a98543" />
          <rect x="70" y="36" width="60" height="50" rx="5" fill="#e6cf9a" />
          <rect x="106" y="36" width="24" height="50" rx="5" fill="#c9a45c" />
        </svg>
      </div>
    ),
    size,
  );
}
