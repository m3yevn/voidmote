import { createGame } from "./game.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("start");
const lbEl = document.getElementById("lb");

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

async function loadLeaderboard() {
  try {
    const res = await fetch("/api/scores");
    const data = await res.json();
    if (!data.scores?.length) {
      lbEl.innerHTML = "<p>No scores yet — be first!</p>";
      return;
    }
    lbEl.innerHTML =
      "<strong>Leaderboard</strong><ol>" +
      data.scores.slice(0, 5).map((s) => `<li>${s.name} — ${s.score}</li>`).join("") +
      "</ol>";
  } catch {
    lbEl.innerHTML = "<p>Scores offline — play anyway!</p>";
  }
}

async function submitScore(score) {
  const name = prompt("Your name for the leaderboard?", "Player") || "Anonymous";
  try {
    await fetch("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, score }),
    });
  } catch {
    /* local-only */
  }
}

let game;
let running = false;
let raf;

function loop(t) {
  if (!running) return;
  game.update(t);
  game.draw(ctx, canvas.width / (window.devicePixelRatio || 1), canvas.height / (window.devicePixelRatio || 1));
  scoreEl.textContent = String(game.score);
  if (game.over) {
    running = false;
    overlay.classList.remove("hidden");
    startBtn.textContent = "Play again";
    submitScore(game.score);
    loadLeaderboard();
    return;
  }
  raf = requestAnimationFrame(loop);
}

function start() {
  game = createGame(canvas);
  running = true;
  overlay.classList.add("hidden");
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
}

startBtn.addEventListener("click", start);
loadLeaderboard();
