// One hall of the underground: its shape as a field of distances to the nearest wall, places for things, and ways for the hunters.
import { Rng, clamp, dist, hash, lerp } from '../core/math.js';

export const CELL = 0.5;
export interface Spot { x: number; y: number; a: number; r: number }
export interface Prop { k: string; x: number; y: number; a: number; s: number; r: number; hp: number; id: number; hit: number; solid: boolean; light?: number; /** ore vein: material, pieces left, pieces at the start, strength at the start */ m?: number; left?: number; full?: number; max?: number; /** what is inside */ what?: string }
export type Shape = 'sin' | 'dvoj' | 'prsten' | 'chodba' | 'kriz' | 'arena' | 'dilna';
interface Blob { x: number; y: number; rx: number; ry: number }
const vn = (x: number, y: number, s: number): number => { const X = Math.floor(x), Y = Math.floor(y); let a = x - X, b = y - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const h = (i: number, j: number): number => hash(i * 7919 + j * 104729, s); return lerp(lerp(h(X, Y), h(X + 1, Y), a), lerp(h(X, Y + 1), h(X + 1, Y + 1), a), b); };
const noise = (x: number, y: number, s: number): number => (vn(x, y, s) * 0.6 + vn(x * 2.1, y * 2.1, s + 1) * 0.28 + vn(x * 4.3, y * 4.3, s + 2) * 0.12) * 2 - 1;

export class Cave {
  readonly W = 120; readonly H = 92; readonly ox = -30; readonly oy = -23;
  /** Metres to the nearest wall; negative inside the rock. */
  readonly d = new Float32Array(this.W * this.H);
  /** The rock alone, without pillars and statues: what is drawn as walls. */
  readonly rock = new Float32Array(this.W * this.H);
  start: Spot = { x: 0, y: 0, a: 0, r: 1 };
  props: Prop[] = []; area = 0; blobs: Blob[] = [];
  /* ways: one metre cells */
  readonly FW = 60; readonly FH = 46; private readonly cost = new Float32Array(this.FW * this.FH); readonly fx = new Float32Array(this.FW * this.FH); readonly fy = new Float32Array(this.FW * this.FH); readonly far = new Float32Array(this.FW * this.FH);

  constructor(readonly rng: Rng, readonly shape: Shape, readonly seed: number, scale = 1) { this.carve(scale); }

  private carve(k: number): void {
    const R = this.rng, B: Blob[] = [], S: Blob[] = [], tubes: number[][] = [], add = (x: number, y: number, rx: number, ry = rx): void => { B.push({ x, y, rx, ry }); };
    const lobes = (x: number, y: number, r: number, ry: number, n: number, a0 = R.range(0, 6)): void => { for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283 + R.range(-0.35, 0.35), q = R.range(3.4, 5); add(x + Math.cos(a) * r, y + Math.sin(a) * ry, q * k); } };
    if (this.shape === 'sin') { add(0, 0, 12.5 * k, 8.2 * k); lobes(0, 0, 11 * k, 7 * k, 5); }
    else if (this.shape === 'arena') { add(0, 0, 13.5 * k, 9.5 * k); }
    else if (this.shape === 'dilna') { add(-7.5, -0.4, 7.4, 6.6); add(0, -0.8, 7.6, 7.2); add(7.5, -0.4, 7.4, 6.6); }
    else if (this.shape === 'dvoj') { const y = R.range(-3, 3); add(-10 * k, y, 8 * k, 7.4 * k); add(10 * k, -y, 8.4 * k, 7.6 * k); tubes.push([-10 * k, y, 10 * k, -y, 3 * k]); lobes(-10 * k, y, 7 * k, 6 * k, 3); lobes(10 * k, -y, 7 * k, 6 * k, 3); }
    else if (this.shape === 'prsten') { add(0, 0, 14.5 * k, 10.4 * k); S.push({ x: R.range(-1.5, 1.5), y: R.range(-1, 1), rx: 5.2 * k, ry: 3.1 * k }); lobes(0, 0, 13 * k, 9 * k, 4); }
    else if (this.shape === 'chodba') { let x = -20 * k, y = R.range(-4, 4), a = R.range(-0.5, 0.5); for (let i = 0; i < 6; i++) { const q = R.range(4.6, 6.6) * k; add(x, y, q, q * 0.92); const nx = x + 8 * k, ny = clamp(y + Math.sin(a) * 7, -9, 9); if (i < 5) tubes.push([x, y, nx, ny, 3.2 * k]); x = nx; y = ny; a = R.range(-1.2, 1.2); } }
    else { add(0, 0, 7.5 * k, 6.5 * k); const L = 13 * k; add(-L, R.range(-2, 2), 6.2 * k, 5.6 * k); add(L, R.range(-2, 2), 6.2 * k, 5.6 * k); add(R.range(-3, 3), -10.5 * k, 6 * k, 4.8 * k); add(R.range(-3, 3), 10.5 * k, 6 * k, 4.8 * k); for (let i = 1; i < 5; i++) tubes.push([0, 0, B[i].x, B[i].y, 2.9 * k]); }
    this.blobs = B; if (this.shape !== 'arena' && this.shape !== 'dilna' && this.shape !== 'chodba') { const n = R.int(3); for (let i = 0; i < n; i++) { const b = R.pick(B), a = R.range(0, 6.28), t = R.range(0.35, 0.75), x = b.x + Math.cos(a) * b.rx * t, y = b.y + Math.sin(a) * b.ry * t; if (dist(x, y, 0, 0) > 3.4 && dist(x, y, B[0].x, B[0].y) > 3.2) S.push({ x, y, rx: R.range(1.3, 2.3), ry: R.range(1.1, 1.8) }); } }
    // raw shape, fine grid
    const N = 2, W = this.W * N, H = this.H * N, c = CELL / N, raw = new Uint8Array(W * H), s = this.seed % 9973, rough = this.shape === 'arena' ? 0.35 : this.shape === 'dilna' ? 0.22 : 1;
    const ell = (x: number, y: number, b: Blob): number => { const dx = (x - b.x) / b.rx, dy = (y - b.y) / b.ry; return (1 - Math.sqrt(dx * dx + dy * dy)) * Math.min(b.rx, b.ry); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = this.ox + (i + 0.5) * c, y = this.oy + (j + 0.5) * c; let f = -9; for (const b of B) { const e = ell(x, y, b); f = Math.max(f, e) + Math.max(0, 1.2 - Math.abs(f - e)) ** 2 * 0.2; } for (const t of tubes) { const dx = t[2] - t[0], dy = t[3] - t[1], u = clamp(((x - t[0]) * dx + (y - t[1]) * dy) / (dx * dx + dy * dy), 0, 1); f = Math.max(f, t[4] - dist(x, y, t[0] + dx * u, t[1] + dy * u)); } f += noise(x * 0.23, y * 0.23, s) * 1.25 * rough; for (const b of S) f = Math.min(f, -ell(x, y, b) + noise(x * 0.6, y * 0.6, s + 9) * 0.3); if (x < this.ox + 1.5 || y < this.oy + 1.5 || x > -this.ox - 1.5 || y > -this.oy - 1.5) f = -1; raw[j * W + i] = f > 0 ? 1 : 0; }
    // only the largest joined part stays: a pillar may stand right in the middle of the first room
    const joined = (a: Uint8Array): Uint8Array => { let best = new Uint8Array(W * H), most = 0; const seen = new Uint8Array(W * H); for (let i = 0; i < a.length; i++) if (a[i] && !seen[i]) { const me = new Uint8Array(W * H), q = [i]; let n = 0; seen[i] = me[i] = 1; while (q.length) { const e = q.pop()!; n++; for (const o of [1, -1, W, -W]) { const z = e + o; if (z >= 0 && z < a.length && a[z] && !seen[z]) { seen[z] = me[z] = 1; q.push(z); } } } if (n > most) { most = n; best = me; } } return best; };
    /* and nothing that hangs on it by a neck narrower than three metres: a big golem would get stuck there */ let keep = joined(raw); { const e = edt(keep, W, H, 0), wide = new Uint8Array(W * H); for (let i = 0; i < wide.length; i++) wide[i] = e[i] * c > 1.5 ? 1 : 0; const f = edt(joined(wide), W, H, 1); keep = keep.map((v, i) => (v && f[i] * c < 1.55 ? 1 : 0)); }
    const field = (): Float32Array => { const inn = edt(keep, W, H, 0), out = edt(keep, W, H, 1), D = new Float32Array(W * H); for (let i = 0; i < D.length; i++) D[i] = (keep[i] ? inn[i] - 0.5 : -(out[i] - 0.5)) * c; blur(D, W, H, 3); blur(D, W, H, 2); return D; }; let D = field();
    /* where two rooms still meet in a place too narrow for the biggest golem, it is dug wider */ for (let turn = 0; turn < 4; turn++) { const w = D.map(v => (v > 1.17 ? 1 : 0)) as unknown as Uint8Array, main = joined(Uint8Array.from(w)), rest = Uint8Array.from(w, (v, i) => (v && !main[i] ? 1 : 0)), S = joined(rest), edge = (a: Uint8Array): number[] => { const o: number[] = []; for (let i = W; i < a.length - W; i++) if (a[i] && !(a[i - 1] && a[i + 1] && a[i - W] && a[i + W])) o.push(i); return o; }; let n = 0; for (const v of S) n += v; if (n * c * c < 2.5) break; let bd = 1e9, A = 0, Q = 0; const E = edge(main); for (const i of edge(S)) for (const j of E) { const x = (i % W) - (j % W), y = Math.floor(i / W) - Math.floor(j / W), d = x * x + y * y; if (d < bd) { bd = d; A = i; Q = j; } } const ax = A % W, ay = Math.floor(A / W), bx = Q % W, by = Math.floor(Q / W), r = 2 / c; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const dx = bx - ax, dy = by - ay, u = clamp(((i - ax) * dx + (j - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(i - ax - dx * u, j - ay - dy * u) < r) keep[j * W + i] = 1; } D = field(); }
    for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) { let v = 0; for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) v += D[(j * N + b) * W + i * N + a]; v /= N * N; this.d[j * this.W + i] = v; if (v > 0.4) this.area += CELL * CELL; }
    this.rock.set(this.d); const b0 = this.shape === 'dilna' ? { x: 0, y: 1 } : this.shape === 'prsten' ? { x: -9.8 * k, y: 0 } : B[0]; let sx = b0.x, sy = b0.y; if (this.at(sx, sy) < 1.7) { let best = 1e9; for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) if (this.d[j * this.W + i] > 1.9) { const x = this.ox + (i + 0.5) * CELL, y = this.oy + (j + 0.5) * CELL, q = dist(x, y, b0.x, b0.y); if (q < best) { best = q; sx = x; sy = y; } } } this.start = { x: sx, y: sy, a: 0, r: 1 };
  }
  /** Distance to the wall anywhere, smooth. */
  at(x: number, y: number): number { const u = (x - this.ox) / CELL - 0.5, v = (y - this.oy) / CELL - 0.5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= this.W - 1 || j >= this.H - 1) return -2; const a = u - i, b = v - j, k = j * this.W + i, D = this.d; return (D[k] * (1 - a) + D[k + 1] * a) * (1 - b) + (D[k + this.W] * (1 - a) + D[k + this.W + 1] * a) * b; }
  /** Direction away from the wall. */
  out(x: number, y: number): [number, number] { const e = 0.3, gx = this.at(x + e, y) - this.at(x - e, y), gy = this.at(x, y + e) - this.at(x, y - e), l = Math.sqrt(gx * gx + gy * gy) || 1; return [gx / l, gy / l]; }
  /** Free line between two points? */
  sees(ax: number, ay: number, bx: number, by: number, r = 0.1): boolean { const L = dist(ax, ay, bx, by); let t = 0; for (let i = 0; i < 40 && t < L; i++) { const k = t / (L || 1), d = this.at(ax + (bx - ax) * k, ay + (by - ay) * k); if (d < r) return false; t += Math.max(0.25, d * 0.9); } return true; }
  /** How far one can go in a direction. */
  reach(x: number, y: number, dx: number, dy: number, max: number, r: number): number { let t = 0; while (t < max) { const d = this.at(x + dx * t, y + dy * t) - r; if (d < 0) return Math.max(0, t - 0.15); t += Math.max(0.12, d * 0.8); } return max; }
  /** A round thing that nobody walks through. */
  block(x: number, y: number, r: number): void { const n = Math.ceil((r + 3) / CELL), ci = Math.round((x - this.ox) / CELL), cj = Math.round((y - this.oy) / CELL); for (let j = Math.max(0, cj - n); j <= Math.min(this.H - 1, cj + n); j++) for (let i = Math.max(0, ci - n); i <= Math.min(this.W - 1, ci + n); i++) { const k = j * this.W + i, q = dist(this.ox + (i + 0.5) * CELL, this.oy + (j + 0.5) * CELL, x, y) - r; if (q < this.d[k]) this.d[k] = q; } }
  /** The same, but only where it closes no way; otherwise nothing happens. */
  tryBlock(x: number, y: number, r: number): boolean { const count = (): number => { this.reflow(); this.flow(this.start.x, this.start.y); let n = 0; for (const f of this.far) if (f < 1e8) n++; return n; }, old = this.d.slice(), a = count(), m = this.room(); this.block(x, y, r); if (a - count() <= 5 && m - this.room() <= Math.PI * (r + 1.08) ** 2 * 4 + 14) return true; this.d.set(old); count(); return false; }
  /** Floor the biggest golem can get to, in cells. */
  private room(): number { const { W, H, d } = this, on = new Uint8Array(W * H), q: number[] = []; let s = -1, bd = 1e9, n = 0; for (let i = 0; i < d.length; i++) if (d[i] > 1.02) { const e = dist(this.ox + ((i % W) + 0.5) * CELL, this.oy + (Math.floor(i / W) + 0.5) * CELL, this.start.x, this.start.y); if (e < bd) { bd = e; s = i; } } if (s < 0) return 0; on[s] = 1; q.push(s); while (q.length) { const e = q.pop()!; n++; for (const o of [1, -1, W, -W]) { const z = e + o; if (z >= 0 && z < W * H && !on[z] && d[z] > 1.02) { on[z] = 1; q.push(z); } } } return n; }
  /** Is it on this side of the rock? Known once a way has been looked for. */
  private known = false; near(x: number, y: number): boolean { if (!this.known) return true; const i = Math.floor(x - this.ox), j = Math.floor(y - this.oy); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const I = i + a, J = j + b; if (I >= 0 && J >= 0 && I < this.FW && J < this.FH && this.far[J * this.FW + I] < 1e8) return true; } return false; }
  /** Random free place that can be reached. */
  spot(min: number, max: number, ok: (x: number, y: number) => boolean = () => true, tries = 400): Spot | null { const R = this.rng; for (let i = 0; i < tries; i++) { const x = R.range(this.ox + 2, -this.ox - 2), y = R.range(this.oy + 2, -this.oy - 2), d = this.at(x, y); if (d < min || d > max || !this.near(x, y) || !ok(x, y)) continue; const [gx, gy] = this.out(x, y); return { x, y, a: Math.atan2(gy, gx), r: d }; } return null; }
  /** Fills in the way to one place for everybody at once. */
  flow(tx: number, ty: number): void {
    const { FW, FH, cost, far } = this; if (!cost[0]) for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { const d = Math.min(this.at(this.ox + i + 0.5, this.oy + j + 0.5), 3); cost[j * FW + i] = d < 0.25 ? 1e9 : 1 + Math.max(0, 1.1 - d) * 3; }
    far.fill(1e9); this.known = true; const ti = clamp(Math.floor(tx - this.ox), 0, FW - 1), tj = clamp(Math.floor(ty - this.oy), 0, FH - 1); let cur = [this.open(tj * FW + ti)]; far[cur[0]] = 0; const N8 = [1, 1, -1, 1, FW, 1, -FW, 1, FW + 1, 1.42, FW - 1, 1.42, -FW + 1, 1.42, -FW - 1, 1.42];
    for (let guard = 0; cur.length && guard < 200; guard++) { const nx: number[] = []; for (const e of cur) { const base = far[e], ei = e % FW; for (let n = 0; n < 16; n += 2) { const z = e + N8[n]; if (z < 0 || z >= far.length || Math.abs((z % FW) - ei) > 1 || cost[z] > 1e8) continue; const v = base + N8[n + 1] * cost[z]; if (v < far[z] - 0.01) { far[z] = v; nx.push(z); } } } cur = nx; }
    for (let j = 1; j < FH - 1; j++) for (let i = 1; i < FW - 1; i++) { const e = j * FW + i; if (far[e] > 1e8) continue; let bx = 0, by = 0; for (let n = 0; n < 16; n += 2) { const z = e + N8[n]; if (far[z] > 1e8) continue; const g = (far[e] - far[z]) / N8[n + 1]; if (g > 0) { const dx = (z % FW) - i, dy = Math.floor(z / FW) - j, l = dx && dy ? 0.707 : 1; bx += dx * l * g * g; by += dy * l * g * g; } } const l = Math.sqrt(bx * bx + by * by) || 1; this.fx[e] = bx / l; this.fy[e] = by / l; }
  }
  /** The nearest cell where one can stand. */
  private open(e: number): number { const { FW, FH, cost } = this; if (cost[e] < 1e8) return e; const ei = e % FW, ej = Math.floor(e / FW); let b = e, bd = 99; for (let j = Math.max(0, ej - 4); j <= Math.min(FH - 1, ej + 4); j++) for (let i = Math.max(0, ei - 4); i <= Math.min(FW - 1, ei + 4); i++) { const k = j * FW + i, q = (i - ei) ** 2 + (j - ej) ** 2; if (cost[k] < 1e8 && q < bd) { bd = q; b = k; } } return b; }
  reflow(): void { this.cost[0] = 0; }
  way(x: number, y: number): [number, number, number] { const i = clamp(Math.floor(x - this.ox), 0, this.FW - 1), j = clamp(Math.floor(y - this.oy), 0, this.FH - 1), e = j * this.FW + i; if (this.far[e] > 1e8) { const o = this.open(e); if (o !== e) { const dx = this.ox + (o % this.FW) + 0.5 - x, dy = this.oy + Math.floor(o / this.FW) + 0.5 - y, l = Math.sqrt(dx * dx + dy * dy) || 1; return [dx / l, dy / l, this.far[o]]; } } return [this.fx[e], this.fy[e], this.far[e]]; }
}
/** Distance (in cells) to the nearest cell with the given value. */
function edt(a: Uint8Array, W: number, H: number, v: number): Float32Array {
  const INF = 1e9, g = new Float32Array(W * H), o = new Float32Array(W * H), n = Math.max(W, H), z = new Float32Array(n + 1), p = new Int32Array(n), f = new Float32Array(n);
  for (let x = 0; x < W; x++) { let d = INF; for (let y = 0; y < H; y++) { d = a[y * W + x] === v ? 0 : d + 1; g[y * W + x] = d; } d = INF; for (let y = H - 1; y >= 0; y--) { d = a[y * W + x] === v ? 0 : d + 1; if (d < g[y * W + x]) g[y * W + x] = d; } }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) { const q = Math.min(g[y * W + x], 9999); f[x] = q * q; } let k = 0; p[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < W; q++) { let s = (f[q] + q * q - (f[p[k]] + p[k] * p[k])) / (2 * q - 2 * p[k]); while (s <= z[k]) { k--; s = (f[q] + q * q - (f[p[k]] + p[k] * p[k])) / (2 * q - 2 * p[k]); } k++; p[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < W; q++) { while (z[k + 1] < q) k++; o[y * W + q] = Math.sqrt((q - p[k]) ** 2 + f[p[k]]); } }
  return o;
}
function blur(a: Float32Array, W: number, H: number, r: number): void { const t = new Float32Array(a.length), w = 1 / (2 * r + 1); for (let y = 0; y < H; y++) { let s = 0; for (let i = -r; i <= r; i++) s += a[y * W + clamp(i, 0, W - 1)]; for (let x = 0; x < W; x++) { t[y * W + x] = s * w; s += a[y * W + Math.min(W - 1, x + r + 1)] - a[y * W + Math.max(0, x - r)]; } } for (let x = 0; x < W; x++) { let s = 0; for (let i = -r; i <= r; i++) s += t[clamp(i, 0, H - 1) * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = s * w; s += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x]; } } }
