import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { SITE } from '@/app/lib/site';
import { AdminNav } from '@/app/ui/admin/nav';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  // Lapis kedua setelah middleware
  if (session?.user?.role !== 'admin') redirect('/login');

  return (
    <div className="admin-light min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <aside className="border-b border-[#eadcbc] bg-[#fffaf0]/80 p-5 backdrop-blur md:min-h-screen md:border-b-0 md:border-r md:p-6">
        <Link href="/admin" className="mb-6 block md:mb-10">
          <span className="gold-text font-display text-2xl font-semibold uppercase tracking-[0.2em]">{SITE.name}</span>
          <span className="mt-1 block text-[9px] uppercase tracking-[0.4em] text-stone-500">Panel Admin</span>
        </Link>
        <AdminNav />
        <p className="mt-8 hidden border-t border-[#eadcbc] pt-5 text-xs text-stone-500 md:block">
          Masuk sebagai
          <span className="block text-sm font-medium text-stone-800">{session?.user?.name}</span>
        </p>
      </aside>
      <main className="min-w-0 p-5 md:p-8">{children}</main>
    </div>
  );
}
