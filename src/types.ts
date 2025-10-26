export type Post = {
  id: string;              // unique ID
  date: string;            // ISO timestamp (e.g. 2025-10-20T18:10:00Z)
  platform: string;        // e.g. "TikTok"
  durationMinutes: number; // how long spent / video length
  likes?: number;
  comments?: number;
  views?: number;
  hashtags?: string[];
};