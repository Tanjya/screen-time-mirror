/**
 * Generate realistic screen-time / TikTok-like data.
 * Output: public/sample.json and public/sample.csv
 */
import { writeFileSync } from "node:fs";
import { mkdirSync } from "node:fs";
import { existsSync } from "node:fs";
import { join } from "node:path";

const outDir = "public";
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

// --- SETTINGS ---
const DAYS = 30;          // how many days back to generate data
const MIN_PER_DAY = 1;    // min sessions per day
const MAX_PER_DAY = 3;    // max sessions per day

// Pool of hashtags
const TAGS = [
  "#fyp","#fashion","#makeup","#travel","#food","#tech",
  "#coding","#react","#study","#music","#fitness","#ootd"
];

// Helper functions
function randInt(min, max){ return Math.floor(Math.random()*(max-min+1))+min; }
function pick(arr){ return arr[randInt(0, arr.length-1)]; }
function pickMany(arr, k){
  const copy = [...arr];
  const out = new Set();
  while (out.size < k && copy.length){
    out.add(pick(copy));
  }
  return [...out];
}
function isoDateFromNow(daysBack, hour, minute){
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysBack);
  d.setUTCHours(hour, minute, 0, 0);
  return d.toISOString();
}

// Main generation logic
const rows = [];
let id = 1;
const eveningBiasHours = [17,18,19,20,21,22];
const morningHours = [7,8,9,10];
const middayHours = [11,12,13,14,15,16];

for (let day = DAYS; day >= 0; day--){
  const sessionsToday = randInt(MIN_PER_DAY, MAX_PER_DAY);

  for (let s = 0; s < sessionsToday; s++){
    const hourPool = Math.random() < 0.6 ? eveningBiasHours : (Math.random() < 0.5 ? middayHours : morningHours);
    const hour = pick(hourPool);
    const minute = randInt(0, 59);

    const durationMinutes = Math.max(5, Math.round((Math.random() < 0.6 ? 35 : 18) + (Math.random()*15 - 7)));
    const views = Math.max(100, Math.round(durationMinutes * (60 + randInt(-10, 40))));
    const likes = Math.round(views * (0.06 + Math.random()*0.08));
    const comments = Math.round(likes * (0.05 + Math.random()*0.15));

    const hashtags = pickMany(TAGS, randInt(0, 3));
    const platform = "TikTok";

    // Mood (1–5): longer use = slightly worse mood
    const mood = Math.max(1, Math.min(5, 5 - Math.round(durationMinutes / 20) + randInt(-1, 1)));

    // Productivity (1–5): inverse of duration, biased lower on long usage days
    const productivity = Math.max(1, Math.min(5, 5 - Math.round(durationMinutes / 25) + randInt(-1, 1)));

    rows.push({
      id: String(id++),
      date: isoDateFromNow(day, hour, minute),
      platform,
      durationMinutes,
      likes,
      comments,
      views,
      hashtags,
      mood,
      productivity
    });

  }
}

rows.sort((a,b)=> a.date.localeCompare(b.date));

// Save JSON
const jsonPath = join(outDir, "sample.json");
writeFileSync(jsonPath, JSON.stringify(rows, null, 2), "utf8");

// Save CSV
const headers = ["id","date","platform","durationMinutes","likes","comments","views","hashtags"];
const csvLines = [headers.join(",")];
for (const r of rows){
  const hs = (r.hashtags || []).join("|");
  csvLines.push([r.id, r.date, r.platform, r.durationMinutes, r.likes ?? "", r.comments ?? "", r.views ?? "", `"${hs}"`].join(","));
}
const csvPath = join(outDir, "sample.csv");
writeFileSync(csvPath, csvLines.join("\n"), "utf8");

console.log(`✅ Generated ${rows.length} rows → ${jsonPath} & ${csvPath}`);
