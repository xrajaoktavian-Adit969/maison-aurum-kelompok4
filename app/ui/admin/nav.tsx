'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import {
  ArrowLeftStartOnRectangleIcon,
  ChartBarIcon,
  ClipboardDocumentListIcon,
  CubeIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';

const links = [
  { href: '/admin', label: 'Dashboard', icon: ChartBarIcon, exact: true },
  { href: '/admin/produk', label: 'Produk & Stok', icon: CubeIcon },
  { href: '/admin/pesanan', label: 'Transaksi', icon: ClipboardDocumentListIcon },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
      {links.map((l) => {
        const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={clsx(
              'flex shrink-0 items-center gap-3 border-l-2 px-4 py-3 text-xs uppercase tracking-[0.2em] transition',
              active
                ? 'rounded-r-xl border-gold-600 bg-gold-500/15 font-medium text-stone-900'
                : 'border-transparent text-stone-600 hover:bg-gold-500/10 hover:text-stone-900',
            )}
          >
            <l.icon className="h-5 w-5" />
            {l.label}
          </Link>
        );
      })}
      <div className="hidden h-px bg-[#eadcbc] md:my-3 md:block" />
      <Link
        href="/"
        className="flex shrink-0 items-center gap-3 border-l-2 border-transparent px-4 py-3 text-xs uppercase tracking-[0.2em] text-stone-600 hover:text-stone-900"
      >
        <GlobeAltIcon className="h-5 w-5" />
        Lihat Toko
      </Link>
      <a
        href="/logout"
        className="flex shrink-0 items-center gap-3 border-l-2 border-transparent px-4 py-3 text-xs uppercase tracking-[0.2em] text-stone-600 hover:text-rose-700"
      >
        <ArrowLeftStartOnRectangleIcon className="h-5 w-5" />
        Keluar
      </a>
    </nav>
  );
}
