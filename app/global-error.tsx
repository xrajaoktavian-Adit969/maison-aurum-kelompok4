'use client';

// Dipakai hanya kalau kerangka utama website ikut gagal, jadi tidak bergantung pada CSS lain
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeContent: 'center',
          justifyItems: 'center',
          textAlign: 'center',
          padding: 24,
          background: '#0a0a0a',
          color: '#f5efe2',
          fontFamily: 'Georgia, serif',
        }}
      >
        <h1 style={{ fontWeight: 500 }}>Website sedang mengalami gangguan</h1>
        <p>Silakan coba lagi sebentar lagi.</p>
        <button
          onClick={reset}
          style={{ marginTop: 16, padding: '12px 28px', background: '#c9a45c', color: '#0a0a0a', border: 0, cursor: 'pointer', font: 'inherit' }}
        >
          Coba Lagi
        </button>
      </body>
    </html>
  );
}
