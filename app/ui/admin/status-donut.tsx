export function StatusDonut({ selesai, diproses, dibatalkan }: { selesai: number; diproses: number; dibatalkan: number }) {
  const total = selesai + diproses + dibatalkan;
  const pct = (n: number) => (total ? (n / total) * 100 : 0);
  const a = pct(selesai);
  const b = a + pct(diproses);

  const rows = [
    { label: 'Selesai', n: selesai, color: '#9a6f1f' },
    { label: 'Diproses', n: diproses, color: '#e2c27d' },
    { label: 'Dibatalkan', n: dibatalkan, color: '#efe3c8' },
  ];

  return (
    <div>
      <div className="relative mx-auto mt-6 h-44 w-44">
        <div
          className="h-full w-full rounded-full"
          style={{
            background: total
              ? `conic-gradient(#9a6f1f 0 ${a}%, #e2c27d ${a}% ${b}%, #efe3c8 ${b}% 100%)`
              : '#efe3c8',
          }}
        />
        <div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-[#fffdf8] shadow-inner">
          <span className="font-display text-3xl font-semibold text-stone-900">{total}</span>
          <span className="text-xs text-stone-500">Pesanan</span>
        </div>
      </div>
      <ul className="mt-6 space-y-2 text-sm">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center gap-2 text-stone-700">
            <i className="h-2.5 w-2.5 rounded-full" style={{ background: r.color }} />
            <span className="flex-1">{r.label}</span>
            <span className="w-14 text-right text-stone-500">{pct(r.n).toFixed(1).replace('.', ',')}%</span>
            <span className="w-10 text-right font-medium">({r.n})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
