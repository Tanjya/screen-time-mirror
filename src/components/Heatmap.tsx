const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
type Props = { grid: number[][] };

export default function Heatmap({ grid }: Props) {
  const max = Math.max(1, ...grid.flat());
  return (
    <div className="p-4 bg-white rounded-2xl shadow-sm border">
      <div className="mb-2 font-medium">Activity heatmap (UTC)</div>
      <div className="grid" style={{ gridTemplateColumns: `60px repeat(24, minmax(0,1fr))`, gap: 4 }}>
        <div></div>
        {Array.from({ length: 24 }, (_, h) => (
          <div key={h} className="text-[10px] text-center text-neutral-500">{h}</div>
        ))}
        {grid.map((row, d) => (
          <div key={d} className="contents">
            <div className="text-xs text-neutral-700">{days[d]}</div>
            {row.map((v, h) => {
              const intensity = v / max; // 0..1
              const bg = `rgba(0,0,0,${0.06 + 0.5 * intensity})`;
              return <div key={h} title={`${days[d]} ${h}:00 — ${v}`} style={{ background: bg }} className="h-5 rounded" />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
