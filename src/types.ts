export type Post = {
  id: string;
  date: string;
  platform: string;
  durationMinutes: number;
  likes?: number;
  comments?: number;
  views?: number;
  hashtags?: string[];
  mood?: number;           // 1-5 scale
  productivity?: number;   // 1-5 scale
};
