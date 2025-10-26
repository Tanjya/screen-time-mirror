import { useMemo, useState } from "react";
import "./index.css";
import type { Post } from "./types";

import KPI from "./components/KPI";
import TrendsChart from "./components/TrendsChart";
import Heatmap from "./components/Heatmap";
import MoodChart from "./components/MoodChart";
import ProductivityChart from "./components/ProductivityChart";


import {
  totalMinutes,
  postsPerDay,
  heatmap,
  avgMood,
  avgProductivity,
  correlationMinutesMood,
  correlationMinutesProductivity,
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
  const corrMood = useMemo(() => correlationMinutesMood(posts), [posts]);
  const corrProd = useMemo(() => correlationMinutesProductivity(posts), [posts]);

  const moodInsight =
    corrMood == null
      ? "Not enough mood data yet to estimate correlation."
      : corrMood <= -0.3
      ? `Negative correlation (${corrMood}). On days with more TikTok time, mood tends to be lower.`
      : corrMood >= 0.3
      ? `Positive correlation (${corrMood}). On days with more TikTok time, mood tends to be higher.`
      : `Weak/neutral correlation (${corrMood}). No clear mood change with more TikTok time.`;

  const prodInsight =
    corrProd == null
      ? "Not enough productivity data yet to estimate correlation."
      : corrProd <= -0.3
      ? `Negative correlation (${corrProd}). More TikTok time tends to coincide with lower productivity.`
      : corrProd >= 0.3
      ? `Positive correlation (${corrProd}). More TikTok time tends to coincide with higher productivity.`
      : `Weak/neutral correlation (${corrProd}). No clear productivity change with more TikTok time.`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-100 via-neutral-50 to-neutral-200">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold tracking-tight">
            Screen-Time Mirror <span className="text-neutral-400 text-lg">📱</span>
          </h1>
          <button
            onClick={loadSample}
            className="px-4 py-2 bg-black text-white rounded-xl hover:bg-neutral-800 transition"
          >
            Load Sample Data
          </button>
        </header>

        {/* Upload panel */}
   

        {/* KPIs */}
        <div className="grid gap-4 md:grid-cols-5">
          <KPI label="Total minutes" value={`${Math.floor(mins / 60)}h ${mins % 60}m`} />
          <KPI label="Total sessions" value={String(posts.length || 0)} />
          <KPI label="Active days" value={String(new Set(posts.map(p => p.date.slice(0, 10))).size)} />
          <KPI label="Avg mood" value={meanMood?.toString() ?? "—"} sub="Scale 1–5" />
          <KPI label="Avg productivity" value={meanProd?.toString() ?? "—"} sub="Scale 1–5" />
        </div>

        {/* Charts */}
        <div className="grid gap-4 md:grid-cols-2">
          <TrendsChart data={perDay} />
          <Heatmap grid={grid} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <MoodChart posts={posts} />
          <ProductivityChart posts={posts} />
        </div>

        {/* Insights */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="p-5 bg-white/90 backdrop-blur rounded-2xl shadow-md border border-neutral-100 text-sm">
            <div className="font-medium mb-1">Mood Insight</div>
            <p>{moodInsight}</p>
          </div>
          <div className="p-5 bg-white/90 backdrop-blur rounded-2xl shadow-md border border-neutral-100 text-sm">
            <div className="font-medium mb-1">Productivity Insight</div>
            <p>{prodInsight}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
