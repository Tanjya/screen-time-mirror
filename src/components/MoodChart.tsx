import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import type { Post } from "../types";

type Props = { posts: Post[] };

export default function MoodChart({ posts }: Props) {
  // Aggregate mood + minutes per day
  const perDay = new Map<string, { minutes: number; moodSum: number; moodCount: number }>();

  for (const p of posts) {
    const day = p.date.slice(0, 10);
    const rec = perDay.get(day) ?? { minutes: 0, moodSum: 0, moodCount: 0 };
    rec.minutes += p.durationMinutes || 0;
    if (typeof p.mood === "number") {
      rec.moodSum += p.mood;
      rec.moodCount++;
    }
    perDay.set(day, rec);
  }

  const data = [...perDay.entries()]
    .map(([date, v]) => ({
      date,
      minutes: v.minutes,
      mood: v.moodCount ? +(v.moodSum / v.moodCount).toFixed(2) : null,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="p-4 bg-white rounded-2xl shadow-sm border h-72">
      <div className="mb-2 font-medium">Mood vs Screen Time (daily)</div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" hide />
          <YAxis yAxisId="left" orientation="left" />
          <YAxis yAxisId="right" orientation="right" domain={[1, 5]} />
          <Tooltip />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="minutes"
            name="Minutes"
            strokeWidth={2}
            dot={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="mood"
            name="Mood (1–5)"
            strokeWidth={2}
            dot
            stroke="#ef4444"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
