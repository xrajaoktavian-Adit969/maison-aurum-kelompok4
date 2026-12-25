export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Memuat data…</span>
      <div aria-hidden="true" className="animate-pulse space-y-6 motion-reduce:animate-none">
        <div className="h-12 w-64 max-w-full rounded-xl bg-[#eadcbc]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="card-lux h-36" />
          ))}
        </div>
        <div className="card-lux h-96" />
      </div>
    </div>
  );
}
