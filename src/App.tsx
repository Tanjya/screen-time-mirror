import { useMemo, useState } from "react";
import "./index.css";
import type { Post } from "./types";
import KPI from "./components/KPI";
import TrendsChart from "./components/TrendsChart";
import Heatmap from "./components/Heatmap";
import { totalMinutes, postsPerDay, heatmap } from "./lib/metrics";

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

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Screen-Time Mirror</h1>
          <button onClick={loadSample} className="px-3 py-2 rounded-xl bg-black text-white hover:bg-neutral-800">
            Load Sample Data
          </button>
        </div>

        <div className="grid gap-4 mt-4 md:grid-cols-4">
          <KPI label="Total minutes" value={`${Math.floor(mins / 60)}h ${mins % 60}m`} />
          <KPI label="Total sessions" value={String(posts.length || 0)} />
          <KPI label="Active days" value={String(new Set(posts.map(p => p.date.slice(0,10))).size)} />
          <KPI label="Platform" value={posts[0]?.platform ?? "—"} />
        </div>

        <div className="grid gap-4 mt-4 md:grid-cols-2">
          <TrendsChart data={perDay} />
          <Heatmap grid={grid} />
        </div>
      </div>
    </div>
  );
}
