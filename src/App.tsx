import { useState } from "react";
import "./index.css";

type Post = {
  id: string;
  date: string;
  platform: string;
  durationMinutes: number;
  likes?: number;
  comments?: number;
  views?: number;
  hashtags?: string[];
};

export default function App() {
  const [posts, setPosts] = useState<Post[]>([]);

  async function loadSample() {
    const res = await fetch("/sample.json");
    const json = await res.json();
    setPosts(json);
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col items-center p-8">
      <h1 className="text-2xl font-bold mb-4">📊 Screen-Time Mirror</h1>

      <button
        onClick={loadSample}
        className="px-4 py-2 bg-black text-white rounded-xl hover:bg-neutral-800 transition"
      >
        Load Sample Data
      </button>

      <ul className="mt-6 space-y-2 w-full max-w-md">
        {posts.map((p) => (
          <li
            key={p.id}
            className="p-3 bg-white rounded-xl shadow flex justify-between text-sm"
          >
            <span>{new Date(p.date).toLocaleString()}</span>
            <span>{p.durationMinutes} min</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
