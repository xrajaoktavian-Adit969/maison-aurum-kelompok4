import './globals.css';
import type { Metadata } from 'next';
import { display, sans } from '@/app/ui/fonts';
import { SITE } from '@/app/lib/site';

export const metadata: Metadata = {
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: 'Toko parfum mewah: katalog parfum pria dan wanita, keranjang, wishlist, dan pemesanan online.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
