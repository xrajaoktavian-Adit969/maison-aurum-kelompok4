'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { GOLD, setAroma } from '@/app/ui/aroma';

const LINKS = [
  { href: '/', label: 'Beranda', kategori: null, color: undefined },
  { href: '/produk', label: 'Koleksi', kategori: '', color: undefined },
  { href: '/produk?kategori=pria', label: 'Pria', kategori: 'pria', color: '#a5642c' },
  { href: '/produk?kategori=wanita', label: 'Wanita', kategori: 'wanita', color: '#d0486c' },
];
const UNISEX = '#7a6ad0';

function List({ path, kategori }: { path: string; kategori: string }) {
  return (
    <nav aria-label="Menu utama" className="hidden items-center xl:flex 2xl:gap-3">
      {LINKS.map((l) => {
        const on = l.kategori === null ? path === '/' : path === '/produk' && kategori === l.kategori;
        return (
          <Link key={l.label} href={l.href} data-swell={l.color ?? ''} aria-current={on ? 'page' : undefined} className="tube-link">
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Live() {
  const path = usePathname();
  const kategori = useSearchParams().get('kategori') ?? '';

  // Halaman katalog mewarnai cairan sesuai kategorinya
  useEffect(() => {
    if (path !== '/produk') return;
    setAroma(kategori === 'unisex' ? UNISEX : (LINKS.find((l) => l.kategori === kategori)?.color ?? GOLD));
    return () => setAroma(GOLD);
  }, [path, kategori]);

  return <List path={path} kategori={kategori} />;
}

export function NavLinks() {
  return (
    <Suspense fallback={<List path="" kategori="" />}>
      <Live />
    </Suspense>
  );
}
