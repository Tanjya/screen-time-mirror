type Props = { label: string; value: string; sub?: string };

export default function KPI({ label, value, sub }: Props) {
  return (
    <div className="p-5 bg-white/90 backdrop-blur rounded-2xl shadow-md hover:shadow-lg border border-neutral-100 transition">
      <div className="text-sm text-neutral-500">{label}</div>
      <div className="text-2xl font-bold mt-1">{value}</div>
      {sub && <div className="text-xs text-neutral-400 mt-1">{sub}</div>}
    </div>
  );
}
