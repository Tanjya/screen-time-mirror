type Props = { label: string; value: string; sub?: string };
export default function KPI({ label, value, sub }: Props) {
  return (
    <div className="p-4 bg-white rounded-2xl shadow-sm border">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className="text-2xl font-semibold mt-1">{value}</div>
      {sub && <div className="text-xs text-neutral-500 mt-1">{sub}</div>}
    </div>
  );
}
