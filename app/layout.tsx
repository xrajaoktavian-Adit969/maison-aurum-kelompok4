import './globals.css';
import type { Metadata } from 'next';
import { display, sans } from '@/app/ui/fonts';
import { SITE } from '@/app/lib/site';

// Alamat website untuk gambar preview saat link dibagikan. Diisi otomatis oleh Vercel.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const description = 'Toko parfum mewah: katalog parfum pria dan wanita, keranjang, wishlist, dan pemesanan online.';

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : 'http://localhost:3000'),
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description,
  openGraph: { type: 'website', locale: 'id_ID', siteName: SITE.name },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
