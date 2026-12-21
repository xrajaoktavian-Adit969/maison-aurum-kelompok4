'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/produk', label: 'Produk' },
  { href: '/admin/pesanan', label: 'Pesanan' },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <aside className="w-56 shrink-0 border-r p-4">
      <nav className="flex flex-col gap-2">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={pathname === item.href ? 'font-bold text-amber-700' : 'text-neutral-600'}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}