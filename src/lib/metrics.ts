import type { Post } from "../types";

// --- existing ones ---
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
    const js = dt.getUTCDay();        // 0=Sun..6=Sat
    const weekday = (js + 6) % 7;     // 0=Mon..6=Sun
    const hour = dt.getUTCHours();
    grid[weekday][hour] += 1;
  }
  return grid;
}

// --- add these: averages + correlation ---
export function avgMood(posts: Post[]) {
  const vals = posts
    .map(p => p.mood)
    .filter((x): x is number => typeof x === "number");
  if (!vals.length) return null;
  return +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
}

export function avgProductivity(posts: Post[]) {
  const vals = posts
    .map(p => p.productivity)
    .filter((x): x is number => typeof x === "number");
  if (!vals.length) return null;
  return +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
}

/** Pearson correlation between *daily* minutes and *daily* average mood.
 * Returns a number in [-1, 1] or null if not enough data.
 */
export function correlationMinutesMood(posts: Post[]) {
  const byDay = new Map<string, { mins: number; moodSum: number; moodCount: number }>();

  for (const p of posts) {
    const day = p.date.slice(0, 10);
    const rec = byDay.get(day) ?? { mins: 0, moodSum: 0, moodCount: 0 };
    rec.mins += p.durationMinutes || 0;
    if (typeof p.mood === "number") {
      rec.moodSum += p.mood;
      rec.moodCount++;
    }
    byDay.set(day, rec);
  }

  const rows = [...byDay.values()].filter(r => r.moodCount > 0);
  if (rows.length < 3) return null; // need at least 3 points for a meaningful r

  const xs = rows.map(r => r.mins);
  const ys = rows.map(r => r.moodSum / r.moodCount);

  const mean = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const mx = mean(xs), my = mean(ys);

  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < xs.length; i++) {
    const ax = xs[i] - mx;
    const ay = ys[i] - my;
    num += ax * ay;
    dx += ax * ax;
    dy += ay * ay;
  }
  const denom = Math.sqrt(dx * dy);
  if (!denom) return 0;
  return +(num / denom).toFixed(2);
}
