import express from "express";
import { kv } from "@vercel/kv";

const app = express();
app.use(express.json());

const GAME_ID = "voidmote";
const SCORE_KEY = `scores:${GAME_ID}`;
const memoryScores = [];

function kvReady() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

async function readScores() {
  if (kvReady()) {
    const rows = await kv.zrange(SCORE_KEY, 0, 19, { rev: true, withScores: true });
    const out = [];
    for (let i = 0; i < rows.length; i += 2) {
      out.push({ name: rows[i], score: Number(rows[i + 1]) });
    }
    return out;
  }
  return [...memoryScores].sort((a, b) => b.score - a.score).slice(0, 20);
}

async function writeScore(name, score) {
  const entry = {
    name: String(name || "Anonymous").slice(0, 24),
    score: Math.max(0, Math.floor(Number(score) || 0)),
    at: new Date().toISOString(),
  };
  if (kvReady()) {
    await kv.zadd(SCORE_KEY, { score: entry.score, member: `${entry.name}::${Date.now()}` });
    const count = await kv.zcard(SCORE_KEY);
    if (count > 100) await kv.zremrangebyrank(SCORE_KEY, 0, count - 101);
    return entry;
  }
  memoryScores.push(entry);
  if (memoryScores.length > 100) memoryScores.shift();
  return entry;
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    game: GAME_ID,
    storage: kvReady() ? "vercel-kv" : "memory",
    url: "https://voidmote.vercel.app",
  });
});

app.get("/api/scores", async (_req, res) => {
  try {
    const scores = await readScores();
    res.json({ game: GAME_ID, scores });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/scores", async (req, res) => {
  try {
    const { name, score } = req.body || {};
    if (typeof score !== "number" && typeof score !== "string") {
      return res.status(400).json({ error: "score required" });
    }
    const saved = await writeScore(name, score);
    const scores = await readScores();
    res.status(201).json({ saved, scores });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default app;
