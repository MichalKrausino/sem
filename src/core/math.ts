// Small math and a repeatable random source: the same seed always gives the same mission.
export const PI = Math.PI, TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wrap = (a: number): number => a - TAU * Math.floor((a + PI) / TAU);
export const turn = (a: number, b: number, s: number): number => { const d = wrap(b - a); return d > s ? wrap(a + s) : d < -s ? wrap(a - s) : b; };
export const mixAng = (a: number, b: number, t: number): number => a + wrap(b - a) * t;
export const dist = (ax: number, ay: number, bx: number, by: number): number => { const x = ax - bx, y = ay - by; return Math.sqrt(x * x + y * y); };
export const outCubic = (t: number): number => 1 - (1 - t) ** 3;
export const outBack = (t: number): number => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
/** Distance from a point to a segment. */
export const segDist = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return dist(px, py, ax + dx * t, ay + dy * t); };

export class Rng {
  s: number;
  constructor(seed: number) { this.s = (seed ^ 0x9e3779b9) >>> 0; this.next(); this.next(); }
  next(): number { let t = (this.s = (this.s + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  range(a: number, b: number): number { return a + (b - a) * this.next(); }
  int(n: number): number { return Math.floor(this.next() * n); }
  sign(): number { return this.next() < 0.5 ? -1 : 1; }
  chance(p: number): boolean { return this.next() < p; }
  pick<T>(a: readonly T[]): T { return a[this.int(a.length)]; }
  /** Index chosen by weight. */
  weigh(w: readonly number[]): number { let s = 0; for (const x of w) s += x; let r = this.next() * s; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return w.length - 1; }
  shuffle<T>(a: T[]): T[] { for (let i = a.length - 1; i > 0; i--) { const j = this.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
}
export const hash = (a: number, b = 0): number => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
