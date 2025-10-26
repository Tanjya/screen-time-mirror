import type { Post } from "../types";

export function totalMinutes(posts: Post[]) {
  return posts.reduce((s, p) => s + (p.durationMinutes || 0), 0);
}

export function postsPerDay(posts: Post[]) {
  const m = new Map<string, number>();
  for (const p of posts) {
    const d = p.date.slice(0, 10);
    m.set(d, (m.get(d) || 0) + 1);
  }
  return [...m.entries()]
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function heatmap(posts: Post[]) {
  // 0 = Mon ... 6 = Sun (UTC)
  const grid: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const p of posts) {
    const dt = new Date(p.date);
    const js = dt.getUTCDay();         // 0=Sun..6=Sat
    const weekday = (js + 6) % 7;      // 0=Mon..6=Sun
    const hour = dt.getUTCHours();
    grid[weekday][hour] += 1;
  }
  return grid;
}
