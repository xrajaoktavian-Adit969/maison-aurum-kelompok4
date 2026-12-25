import Link from 'next/link';
import { SITE } from '@/app/lib/site';
import { ScentVisual } from '@/app/ui/scent-visual';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden lg:block">
        <ScentVisual accent="#b8862c" size={100} className="sticky top-0 h-screen" />
      </aside>

      <main className="flex flex-col justify-center px-6 py-16 sm:px-14">
        <div className="mx-auto w-full max-w-md animate-fade-up">
          <Link href="/" className="mb-12 block text-center">
            <span className="gold-text font-display text-3xl font-semibold uppercase tracking-[0.25em]">{SITE.name}</span>
            <span className="mt-1 block text-[9px] uppercase tracking-[0.4em] text-cream/40">{SITE.tagline}</span>
          </Link>
          {children}
        </div>
      </main>
    </div>
  );
}