import Link from 'next/link';
import { HeartIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import { auth } from '@/auth';
import { fetchActiveOrders, fetchCartCount, fetchPendingOrderCount, fetchWishlistCount } from '@/app/lib/data';
import { SITE } from '@/app/lib/site';
import { LiquidBar } from '@/app/ui/liquid-bar';
import { MobileMenu } from '@/app/ui/mobile-menu';
import { NavLinks } from '@/app/ui/nav-links';

const links = [
  { href: '/', label: 'Beranda' },
  { href: '/produk', label: 'Koleksi' },
  { href: '/produk?kategori=pria', label: 'Pria' },
  { href: '/produk?kategori=wanita', label: 'Wanita' },
];

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-semibold text-ink">
      {n}
    </span>
  );
}

export async function Navbar() {
  const session = await auth();
  const user = session?.user;
  const [cart, wish, active, pending] = user?.id
    ? await Promise.all([
        fetchCartCount(user.id),
        fetchWishlistCount(user.id),
        fetchActiveOrders(user.id).then((o) => o.length),
        user.role === 'admin' ? fetchPendingOrderCount() : Promise.resolve(0),
      ])
    : [0, 0, 0, 0];

  return (
    <LiquidBar>
      <Link href="/" className="-mt-1.5 flex flex-col leading-none">
        <span className="gold-text whitespace-nowrap font-display text-base font-semibold uppercase tracking-[0.1em] sm:text-2xl sm:tracking-[0.25em]">{SITE.name}</span>
        <span className="mt-1.5 whitespace-nowrap text-[7px] uppercase tracking-[0.16em] text-cream/90 sm:text-[9px] sm:tracking-[0.4em]">{SITE.tagline}</span>
      </Link>

      <NavLinks />

      <div className="flex items-center gap-4 sm:gap-5">
        <Link href="/wishlist" aria-label="Wishlist" className="relative text-cream transition hover:text-gold-200">
          <HeartIcon className="h-6 w-6" />
          <Badge n={wish} />
        </Link>
        <Link href="/keranjang" aria-label="Keranjang" className="relative text-cream transition hover:text-gold-200">
          <ShoppingBagIcon className="h-6 w-6" />
          <Badge n={cart} />
        </Link>

        <div className="hidden items-center gap-4 border-l border-cream/30 pl-5 xl:flex">
          {user ? (
            <>
              {user.role === 'admin' && (
                <>
                  <Link href="/admin" className="text-[11px] uppercase tracking-[0.2em] text-gold-200 hover:text-cream">
                    Admin
                  </Link>
                  <Link href="/admin/pesanan" className="relative pr-4 text-[11px] uppercase tracking-[0.2em] text-gold-200 hover:text-cream">
                    Transaksi
                    <Badge n={pending} />
                  </Link>
                </>
              )}
              <Link href="/pesanan" className="relative pr-4 text-[11px] uppercase tracking-[0.2em] text-cream hover:text-gold-200">
                Pesanan
                <Badge n={active} />
              </Link>
              <a href="/logout" className="tube-cta">
                Keluar
              </a>
            </>
          ) : (
            <>
              <Link href="/login" className="text-[11px] uppercase tracking-[0.2em] text-cream hover:text-gold-200">
                Masuk
              </Link>
              <Link href="/register" className="tube-cta">
                Daftar
              </Link>
            </>
          )}
        </div>

        {/* Menu HP */}
        <MobileMenu>
          <div className="flex flex-col gap-4 text-xs uppercase tracking-[0.2em]">
            {links.map((l) => (
              <Link key={l.label} href={l.href} className="text-cream/80 hover:text-gold-300">
                {l.label}
              </Link>
            ))}
            <div className="h-px bg-gold-600/30" />
            {user ? (
              <>
                {user.role === 'admin' && (
                  <>
                    <Link href="/admin" className="text-gold-400">
                      Panel Admin
                    </Link>
                    <Link href="/admin/pesanan" className="text-gold-400">
                      Transaksi {pending > 0 && `(${pending} baru)`}
                    </Link>
                  </>
                )}
                <Link href="/pesanan" className="text-cream/80">
                  Pesanan Saya {active > 0 && `(${active})`}
                </Link>
                <a href="/logout" className="text-gold-300">
                  Keluar
                </a>
              </>
            ) : (
              <>
                <Link href="/login" className="text-cream/80">
                  Masuk
                </Link>
                <Link href="/register" className="text-gold-300">
                  Daftar
                </Link>
              </>
            )}
          </div>
        </MobileMenu>
      </div>
    </LiquidBar>
  );
}
