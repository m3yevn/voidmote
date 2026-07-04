/** Void mote collector — gather luminous motes in the dark */
export function createGame(canvas) {
  const state = { score: 0, over: false, px: 0, py: 0, motes: [], voids: [] };

  state.px = canvas.clientWidth / 2;
  state.py = canvas.clientHeight / 2;

  let mx = state.px,
    my = state.py;
  canvas.onpointermove = (e) => {
    mx = e.clientX;
    my = e.clientY;
  };

  let last = 0;
  return {
    get score() {
      return state.score;
    },
    get over() {
      return state.over;
    },
    update(t) {
      if (state.over) return;
      state.px += (mx - state.px) * 0.12;
      state.py += (my - state.py) * 0.12;
      if (t - last > 500) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (Math.random() < 0.6) {
          state.motes.push({
            x: 40 + Math.random() * (w - 80),
            y: 40 + Math.random() * (h - 80),
            pulse: Math.random() * 6,
          });
        } else {
          state.voids.push({
            x: 40 + Math.random() * (w - 80),
            y: 40 + Math.random() * (h - 80),
            r: 20 + Math.random() * 25,
          });
        }
        last = t;
      }
      state.motes = state.motes.filter((m) => {
        m.pulse += 0.08;
        const d = Math.hypot(m.x - state.px, m.y - state.py);
        if (d < 24) {
          state.score += 10;
          return false;
        }
        return true;
      });
      state.voids.forEach((v) => {
        if (Math.hypot(v.x - state.px, v.y - state.py) < v.r + 10) state.over = true;
      });
      if (state.score >= 250) state.over = true;
    },
    draw(ctx, w, h) {
      ctx.fillStyle = "#030712";
      ctx.fillRect(0, 0, w, h);
      state.voids.forEach((v) => {
        ctx.fillStyle = "rgba(0,0,0,0.9)";
        ctx.strokeStyle = "#312e81";
        ctx.beginPath();
        ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      state.motes.forEach((m) => {
        const a = 0.5 + Math.sin(m.pulse) * 0.3;
        ctx.fillStyle = `rgba(167, 139, 250, ${a})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 8 + Math.sin(m.pulse) * 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = "#e0e7ff";
      ctx.beginPath();
      ctx.arc(state.px, state.py, 12, 0, Math.PI * 2);
      ctx.fill();
    },
  };
}
