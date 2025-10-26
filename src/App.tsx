import { useMemo, useState } from "react";
import "./index.css";
import type { Post } from "./types";
import KPI from "./components/KPI";
import TrendsChart from "./components/TrendsChart";
import Heatmap from "./components/Heatmap";
import MoodChart from "./components/MoodChart";
import {
  totalMinutes,
  postsPerDay,
  heatmap,
  avgMood,
  avgProductivity,
  correlationMinutesMood
} from "./lib/metrics";


export default function App() {
  const [posts, setPosts] = useState<Post[]>([]);

  async function loadSample() {
    const res = await fetch("/sample.json");
    const json = await res.json();
    setPosts(json);
  }

  const mins = useMemo(() => totalMinutes(posts), [posts]);
  const perDay = useMemo(() => postsPerDay(posts), [posts]);
  const grid = useMemo(() => heatmap(posts), [posts]);
  const meanMood = useMemo(() => avgMood(posts), [posts]);
  const meanProd = useMemo(() => avgProductivity(posts), [posts]);
  const corr = useMemo(() => correlationMinutesMood(posts), [posts]);

  // Insight sentence based on correlation
  const moodInsight =
    corr == null ? "Not enough mood data yet to estimate correlation."
    : corr <= -0.3 ? `Negative correlation (${corr}). On days with more TikTok time, mood tends to be lower.`
    : corr >= 0.3  ? `Positive correlation (${corr}). On days with more TikTok time, mood tends to be higher.`
    : `Weak/neutral correlation (${corr}). No clear mood change with more TikTok time.`;

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Screen-Time Mirror</h1>
          <button onClick={loadSample} className="px-3 py-2 rounded-xl bg-black text-white hover:bg-neutral-800">
            Load Sample Data
          </button>
        </div>

        <div className="grid gap-4 mt-4 md:grid-cols-5">
          <KPI label="Total minutes" value={`${Math.floor(mins / 60)}h ${mins % 60}m`} />
          <KPI label="Total sessions" value={String(posts.length || 0)} />
          <KPI label="Active days" value={String(new Set(posts.map(p => p.date.slice(0,10))).size)} />
          <KPI label="Avg mood" value={meanMood?.toString() ?? "—"} sub="Scale 1–5" />
          <KPI label="Avg productivity" value={meanProd?.toString() ?? "—"} sub="Scale 1–5" />
        </div>

        <div className="grid gap-4 mt-4 md:grid-cols-2">
          <TrendsChart data={perDay} />
          <Heatmap grid={grid} />
        </div>

        <div className="mt-4 grid gap-4">
          <MoodChart posts={posts} />
          <div className="p-4 bg-white rounded-2xl shadow-sm border text-sm">
            <div className="font-medium mb-1">Insight</div>
            <p>{moodInsight}</p>
            <p className="text-neutral-500 mt-1">Tip: add more mood entries (or regenerate data) to strengthen this estimate.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
