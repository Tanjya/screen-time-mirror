import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import type { Post } from "../types";

type Props = { posts: Post[] };

export default function ProductivityChart({ posts }: Props) {
  // Aggregate per day
  const perDay = new Map<string, { minutes:number; prodSum:number; prodCount:number }>();
  for (const p of posts) {
    const day = p.date.slice(0,10);
    const rec = perDay.get(day) ?? { minutes:0, prodSum:0, prodCount:0 };
    rec.minutes += p.durationMinutes || 0;
    if (typeof p.productivity === "number") { rec.prodSum += p.productivity; rec.prodCount++; }
    perDay.set(day, rec);
  }

  const data = [...perDay.entries()]
    .map(([date, v]) => ({
      date,
      minutes: v.minutes,
      productivity: v.prodCount ? +(v.prodSum / v.prodCount).toFixed(2) : null
    }))
    .sort((a,b)=> a.date.localeCompare(b.date));

  return (
    <div className="p-4 bg-white rounded-2xl shadow-sm border h-72">
      <div className="mb-2 font-medium">Productivity vs Screen Time (daily)</div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" hide />
          <YAxis yAxisId="left" orientation="left" />
          <YAxis yAxisId="right" orientation="right" domain={[1,5]} />
          <Tooltip />
          <Line yAxisId="left" type="monotone" dataKey="minutes" name="Minutes" strokeWidth={2} dot={false} />
          <Line yAxisId="right" type="monotone" dataKey="productivity" name="Productivity (1–5)" strokeWidth={2} dot />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
