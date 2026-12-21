import AdminNav from '@/app/ui/admin/nav';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-light min-h-screen flex">
      <AdminNav />
      <main className="flex-1 p-6 md:p-10">{children}</main>
    </div>
  );
}