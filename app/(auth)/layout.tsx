import Link from 'next/link';
import { SITE } from '@/app/lib/site';
import { Bottle } from '@/app/ui/bottle';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden border-r border-gold-600/25 bg-[radial-gradient(ellipse_at_50%_40%,#2a251c_0%,#0a0a0a_75%)] lg:flex lg:flex-col lg:items-center lg:justify-center">
        <div className="absolute h-96 w-96 animate-glow rounded-full bg-gold-500/20 blur-[100px]" />
        <Bottle accent="#b8862c" size={100} className="relative h-96 w-auto animate-float drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)]" />
        <p className="relative mt-10 max-w-xs text-center font-display text-3xl italic text-cream/80">
          “Parfum adalah pakaian yang tak terlihat.”
        </p>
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