export default function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border p-5">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}