// ============================================================
//  MOVE ANIMATIONS — full-screen canvas engine (framework-free).
//  Add a move: write a function in buildMoves() that returns
//  { dur, draw(p) } where p goes 0 → 1, then add its name to MoveName.
// ============================================================
import type { MoveName } from "@/data/portfolio";

type Pt = [number, number];
type Effect = { dur: number; draw: (p: number) => void; t?: number };
type Particle = { x: number; y: number; vx: number; vy: number; l: number; d: number; s: number; rgb: string; petal?: boolean; star?: boolean; rot?: number; vr?: number };

export type FxEngine = {
  play: (name: MoveName | "slash", ...args: number[]) => void;
  size: () => { W: number; H: number };
  destroy: () => void;
};

export function createFx(cv: HTMLCanvasElement): FxEngine {
  const c = cv.getContext("2d")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, flash = 0, flashCol = "255,255,255", running = false, raf = 0;
  const live: Effect[] = [];
  const parts: Particle[] = [];
  const R = (a: number, b: number) => a + Math.random() * (b - a);

  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
  }
  resize();
  addEventListener("resize", resize);

  /** Tapered glowing stroke along pts, revealed by progress p. Returns the head point. */
  function trail(pts: Pt[], p: number, col: string, w: number, glow: string, speed = 1.7): Pt | undefined {
    const n = pts.length - 1;
    const head = Math.min(1, p * speed) * n;
    const alpha = p < 0.55 ? 1 : Math.max(0, 1 - (p - 0.55) / 0.45);
    c.save();
    c.globalAlpha = alpha;
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    c.shadowColor = glow; c.shadowBlur = 18; c.strokeStyle = col;
    for (let i = 1; i <= head; i++) {
      c.lineWidth = w * Math.sin((Math.PI * i) / n) + 1;
      c.beginPath();
      c.moveTo(pts[i - 1][0], pts[i - 1][1]);
      c.lineTo(pts[i][0], pts[i][1]);
      c.stroke();
    }
    c.restore();
    return pts[Math.floor(head)];
  }

  function spray(x: number, y: number, rgb: string, n: number, rise = false) {
    for (let i = 0; i < n; i++)
      parts.push({ x, y, vx: R(-3, 3), vy: rise ? R(-4, -1) : R(-3, 3), l: 1, d: R(0.015, 0.035), s: R(1.5, 4), rgb });
  }

  const MOVES: Record<MoveName | "slash", (...a: number[]) => Effect> = {
    slash(x0, y0, x1, y1) {
      const pts: Pt[] = [];
      for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 20]); }
      return { dur: 700, draw(p) {
        const k = trail(pts, p, "#fff", 6, "#e0313a", 2.4);
        trail(pts.map(q => [q[0], q[1] + 5] as Pt), p, "#e0313a", 4, "#e0313a", 2.4);
        if (k && p < 0.4) spray(k[0], k[1], "255,90,90", 2);
      } };
    },

    water() {
      const pts: Pt[] = [], cy = H * 0.5;
      for (let i = 0; i <= 140; i++) { const t = i / 140; pts.push([W * (-0.05 + 1.1 * t), cy + Math.sin(t * Math.PI * 3) * H * 0.2 * (1 - t * 0.35)]); }
      const layers: [number, string, number][] = [[0, "#e8f7ff", 12], [16, "#3aa0ff", 18], [-14, "#1660c9", 12], [30, "#59b8ff", 6]];
      return { dur: 1600, draw(p) {
        let k: Pt | undefined;
        layers.forEach(([o, col, w]) => {
          const r = trail(pts.map(q => [q[0], q[1] + o] as Pt), p, col, w, "#59b8ff");
          if (!o) k = r;
        });
        if (k && p < 0.6) spray(k[0], k[1], "160,215,255", 6);
      } };
    },

    volt() {
      // A flowing purple/pink wave (like water), sweeping right → left — the way the volt girl strikes — with pink sparkles.
      const pts: Pt[] = [], cy = H * 0.48, ph = R(0, Math.PI);
      for (let i = 0; i <= 140; i++) { const t = i / 140; pts.push([W * (1.05 - 1.1 * t), cy + Math.sin(t * Math.PI * 2.6 + ph) * H * 0.18 * (1 - t * 0.3)]); }
      const layers: [number, string, number][] = [[0, "#f3d9ff", 11], [15, "#b45cff", 18], [-13, "#7a2cd6", 12], [28, "#ff5cc8", 6]];
      return { dur: 1500, draw(p) {
        let k: Pt | undefined;
        layers.forEach(([o, col, w]) => {
          const r = trail(pts.map(q => [q[0], q[1] + o] as Pt), p, col, w, "#b45cff");
          if (!o) k = r;
        });
        if (k && p < 0.65) {
          spray(k[0], k[1], "255,140,220", 3);
          for (let n = 0; n < 2; n++) // twinkling 4-point sparkles scattered around the crest
            parts.push({ x: k[0] + R(-40, 40), y: k[1] + R(-50, 50), vx: R(-1, 1), vy: R(-1.2, 0.4), l: 1, d: R(0.02, 0.04), s: R(3, 7), rgb: n ? "255,92,200" : "255,214,245", star: true });
        }
      } };
    },

    flame() {
      const pts: Pt[] = [], cx = W / 2, cy = H / 2, m = Math.min(W, H) * 0.4;
      for (let i = 0; i <= 160; i++) { const t = i / 160, an = t * Math.PI * 3.2, r = 30 + m * t; pts.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.8]); }
      const layers: [number, string, number][] = [[1, "#fff1c2", 10], [1.06, "#ff7a1a", 18], [0.94, "#d7261e", 12]];
      return { dur: 1700, draw(p) {
        let k: Pt | undefined;
        layers.forEach(([s, col, w], j) => {
          const r = trail(pts.map(q => [cx + (q[0] - cx) * s, cy + (q[1] - cy) * s] as Pt), p, col, w, "#ff5a00");
          if (!j) k = r;
        });
        if (k && p < 0.65) spray(k[0], k[1], "255,150,40", 7, true);
      } };
    },

    wind() {
      const arcs = [...Array(6)].map((_, i) => {
        const pts: Pt[] = [], y = H * (0.2 + i * 0.12), bend = R(80, 180) * (i % 2 ? 1 : -1);
        for (let j = 0; j <= 60; j++) { const t = j / 60; pts.push([W * (-0.05 + 1.1 * t), y + Math.sin(t * Math.PI) * bend]); }
        return pts;
      });
      return { dur: 1500, draw(p) {
        arcs.forEach((a, i) => {
          const q = Math.max(0, p * 1.25 - i * 0.05);
          if (q > 0) {
            const k = trail(a, Math.min(1, q), i % 2 ? "#e9fff3" : "#4fd99a", i % 2 ? 3 : 6, "#4fd99a", 1.9);
            if (k && q < 0.5 && Math.random() < 0.5) spray(k[0], k[1], "180,255,215", 1);
          }
        });
        // a few pink petals carried along by the gusts
        if (p < 0.6 && Math.random() < 0.22) {
          const a = arcs[Math.floor(Math.random() * arcs.length)];
          const k = a[Math.floor(Math.min(1, p * 1.9) * (a.length - 1))];
          parts.push({ x: k[0], y: k[1], vx: R(2, 5), vy: R(-1.5, 0.5), l: 1, d: R(0.008, 0.014), s: R(4, 7), rgb: "255,168,205", petal: true, rot: R(0, 6.28), vr: R(-0.15, 0.15) });
        }
      } };
    },
  };

  function loop(now: number) {
    c.clearRect(0, 0, W, H);
    if (flash > 0) { c.fillStyle = `rgba(${flashCol},${flash * 0.35})`; c.fillRect(0, 0, W, H); flash = Math.max(0, flash - 0.06); }
    for (let i = live.length - 1; i >= 0; i--) {
      const p = (now - live[i].t!) / live[i].dur;
      if (p >= 1) { live.splice(i, 1); continue; }
      live[i].draw(p);
    }
    c.save(); c.globalCompositeOperation = "lighter";
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.x += q.vx; q.y += q.vy; q.vy += q.petal || q.star ? 0.012 : 0.05; q.l -= q.d;
      if (q.l <= 0) { parts.splice(i, 1); continue; }
      c.fillStyle = `rgba(${q.rgb},${q.l})`;
      c.beginPath();
      if (q.petal) {
        q.rot! += q.vr!;
        c.ellipse(q.x, q.y, q.s, q.s * 0.45, q.rot!, 0, 7); // tumbling petal
      } else if (q.star) {
        const r = q.s * (0.6 + 0.4 * Math.sin(q.l * 18)), t = r * 0.22; // twinkle: 4-point star
        c.moveTo(q.x, q.y - r); c.lineTo(q.x + t, q.y - t); c.lineTo(q.x + r, q.y); c.lineTo(q.x + t, q.y + t);
        c.lineTo(q.x, q.y + r); c.lineTo(q.x - t, q.y + t); c.lineTo(q.x - r, q.y); c.lineTo(q.x - t, q.y - t); c.closePath();
      } else c.arc(q.x, q.y, q.s * q.l, 0, 7);
      c.fill();
    }
    c.restore();
    if (live.length || parts.length || flash > 0) raf = requestAnimationFrame(loop);
    else { running = false; c.clearRect(0, 0, W, H); }
  }

  return {
    play(name, ...args) {
      if (reduce) return;
      const e = MOVES[name](...args);
      e.t = performance.now();
      live.push(e);
      if (!running) { running = true; raf = requestAnimationFrame(loop); }
    },
    size: () => ({ W, H }),
    destroy() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
    },
  };
}
