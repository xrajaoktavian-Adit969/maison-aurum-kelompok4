import Link from 'next/link';
import { Bars3Icon, HeartIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import { auth } from '@/auth';
import { fetchActiveOrders, fetchCartCount, fetchPendingOrderCount, fetchWishlistCount } from '@/app/lib/data';
import { SITE } from '@/app/lib/site';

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
    <header className="sticky top-0 z-50 border-b border-gold-600/25 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="flex flex-col leading-none">
          <span className="gold-text font-display text-2xl font-semibold uppercase tracking-[0.25em]">{SITE.name}</span>
          <span className="mt-1 text-[9px] uppercase tracking-[0.4em] text-cream/40">{SITE.tagline}</span>
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="relative text-xs uppercase tracking-[0.25em] text-cream/75 transition hover:text-gold-300 after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-gold-400 after:transition-all hover:after:w-full"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <Link href="/wishlist" aria-label="Wishlist" className="relative text-cream/80 transition hover:text-gold-300">
            <HeartIcon className="h-6 w-6" />
            <Badge n={wish} />
          </Link>
          <Link href="/keranjang" aria-label="Keranjang" className="relative text-cream/80 transition hover:text-gold-300">
            <ShoppingBagIcon className="h-6 w-6" />
            <Badge n={cart} />
          </Link>

          <div className="hidden items-center gap-4 border-l border-gold-600/30 pl-5 md:flex">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <>
                    <Link href="/admin" className="text-[11px] uppercase tracking-[0.2em] text-gold-400 hover:text-gold-200">
                      Admin
                    </Link>
                    <Link href="/admin/pesanan" className="relative pr-4 text-[11px] uppercase tracking-[0.2em] text-gold-400 hover:text-gold-200">
                      Transaksi
                      <Badge n={pending} />
                    </Link>
                  </>
                )}
                <Link href="/pesanan" className="relative pr-4 text-[11px] uppercase tracking-[0.2em] text-cream/75 hover:text-gold-300">
                  Pesanan
                  <Badge n={active} />
                </Link>
                <a href="/logout" className="btn-outline btn-sm">
                  Keluar
                </a>
              </>
            ) : (
              <>
                <Link href="/login" className="text-[11px] uppercase tracking-[0.2em] text-cream/75 hover:text-gold-300">
                  Masuk
                </Link>
                <Link href="/register" className="btn-gold btn-sm">
                  Daftar
                </Link>
              </>
            )}
          </div>

          {/* Menu HP */}
          <details className="group relative md:hidden">
            <summary className="flex cursor-pointer list-none items-center text-gold-300 [&::-webkit-details-marker]:hidden">
              <Bars3Icon className="h-7 w-7" />
            </summary>
            <div className="absolute right-0 top-10 w-56 border border-gold-600/30 bg-ink-800 p-5 shadow-2xl">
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
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
