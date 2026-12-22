import { Navbar } from '@/app/ui/navbar';
import { Footer } from '@/app/ui/footer';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
    </>
  );
}
