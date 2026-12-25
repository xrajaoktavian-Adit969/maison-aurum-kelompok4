// Kerangka halaman yang tampil selama data diambil dari database
export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-7xl px-5 py-16 md:px-8">
      <span className="sr-only">Memuat halaman…</span>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        <div className="h-3 w-28 bg-gold-500/20" />
        <div className="mt-5 h-11 w-72 max-w-full bg-cream/10" />
        <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="border border-gold-600/15 bg-ink-800/80 p-4">
              <div className="aspect-[3/4] bg-ink-700" />
              <div className="mt-4 h-4 w-3/4 bg-cream/10" />
              <div className="mt-3 h-4 w-1/2 bg-gold-500/15" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
