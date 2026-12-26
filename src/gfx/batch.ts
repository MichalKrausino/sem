// Placement of rigid parts: small matrices (3 rows of 4) and a list that is handed to the graphics card in one go.
export type Mx = Float32Array;
const POOL: Mx[] = []; let used = 0;
/** A matrix that lives until the end of the frame. */
export const mk = (x = 0, y = 0, z = 0): Mx => { let m = POOL[used]; if (!m) POOL.push((m = new Float32Array(12))); used++; m.fill(0); m[0] = m[5] = m[10] = 1; m[3] = x; m[7] = y; m[11] = z; return m; };
export const freeAll = (): void => { used = 0; };
export const cp = (a: Mx): Mx => { const m = mk(); m.set(a); return m; };
export function tr(m: Mx, x: number, y: number, z: number): Mx { m[3] += m[0] * x + m[1] * y + m[2] * z; m[7] += m[4] * x + m[5] * y + m[6] * z; m[11] += m[8] * x + m[9] * y + m[10] * z; return m; }
export function sc(m: Mx, x: number, y = x, z = x): Mx { for (let r = 0; r < 12; r += 4) { m[r] *= x; m[r + 1] *= y; m[r + 2] *= z; } return m; }
export function rx(m: Mx, a: number): Mx { const c = Math.cos(a), s = Math.sin(a); for (let r = 0; r < 12; r += 4) { const p = m[r + 1], q = m[r + 2]; m[r + 1] = p * c + q * s; m[r + 2] = q * c - p * s; } return m; }
export function ry(m: Mx, a: number): Mx { const c = Math.cos(a), s = Math.sin(a); for (let r = 0; r < 12; r += 4) { const p = m[r], q = m[r + 2]; m[r] = p * c - q * s; m[r + 2] = p * s + q * c; } return m; }
export function rz(m: Mx, a: number): Mx { const c = Math.cos(a), s = Math.sin(a); for (let r = 0; r < 12; r += 4) { const p = m[r], q = m[r + 1]; m[r] = p * c + q * s; m[r + 1] = q * c - p * s; } return m; }
/** Point of a matrix' own space in the world. */
export const pt = (m: Mx, x: number, y: number, z: number): [number, number, number] => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];
/** Limb from a to b: its -Y runs along the bone, its Z stays near the hint. */
export function bone(ax: number, ay: number, az: number, bx: number, by: number, bz: number, hx: number, hy: number, hz: number): Mx {
  const m = mk(ax, ay, az); let yx = ax - bx, yy = ay - by, yz = az - bz, l = Math.hypot(yx, yy, yz) || 1; yx /= l; yy /= l; yz /= l; let xx = yy * hz - yz * hy, xy = yz * hx - yx * hz, xz = yx * hy - yy * hx; l = Math.hypot(xx, xy, xz); if (l < 1e-4) { xx = 1; xy = 0; xz = 0; l = 1; } xx /= l; xy /= l; xz /= l; m[0] = xx; m[4] = xy; m[8] = xz; m[1] = yx; m[5] = yy; m[9] = yz; m[2] = xy * yz - xz * yy; m[6] = xz * yx - xx * yz; m[10] = xx * yy - xy * yx; return m;
}
/** Two bones that reach from a to t, bending towards (bx,by,bz). */
export function limb(a: [number, number, number], t: [number, number, number], l1: number, l2: number, b: [number, number, number]): [Mx, Mx, [number, number, number]] {
  let dx = t[0] - a[0], dy = t[1] - a[1], dz = t[2] - a[2]; const d0 = Math.hypot(dx, dy, dz) || 1e-4, d = Math.min(d0, (l1 + l2) * 0.995); dx /= d0; dy /= d0; dz /= d0; const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), q = b[0] * dx + b[1] * dy + b[2] * dz; let px = b[0] - dx * q, py = b[1] - dy * q, pz = b[2] - dz * q; const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl; const e: [number, number, number] = [a[0] + dx * k + px * h, a[1] + dy * k + py * h, a[2] + dz * k + pz * h], w: [number, number, number] = [a[0] + dx * d, a[1] + dy * d, a[2] + dz * d];
  return [bone(a[0], a[1], a[2], e[0], e[1], e[2], -px, -py, -pz), bone(e[0], e[1], e[2], w[0], w[1], w[2], -px, -py, -pz), w];
}
const swap = (c: number): number => ((c & 255) << 16) | (c & 0xff00) | ((c >> 16) & 255);
export interface Put { tint?: number; glow?: number; /** piece with its own material */ own?: boolean; self?: boolean; flash?: number; crack?: number; metal?: number; rough?: number; /** 0 solid, 1 invisible */ fade?: number }
export const MAXI = 4096;
export class Batch {
  private f = new Float32Array(MAXI * 16); private u = new Uint32Array(this.f.buffer); private mesh = new Uint16Array(MAXI); n = 0; readonly o = new Uint32Array(MAXI * 16); readonly from: Int32Array; readonly len: Int32Array; /** parts that flash */ hot = 0; /** everything that is put in now is this much see-through */ veil = 0;
  constructor(readonly kinds: number) { this.from = new Int32Array(kinds); this.len = new Int32Array(kinds); }
  clear(): void { this.n = 0; this.hot = 0; }
  put(k: number, m: Mx, p: Put): void { if (this.n >= MAXI || k < 0) return; const i = this.n++, b = i * 16; this.mesh[i] = k; this.f.set(m, b); this.u[b + 12] = (swap(p.tint ?? 0xffffff) | (p.own ? 0xff000000 : 0)) >>> 0; this.u[b + 13] = (swap(p.glow ?? 0xffffff) | (p.self ? 0xff000000 : 0)) >>> 0; const q = (v: number | undefined): number => Math.max(0, Math.min(255, Math.round((v ?? 0) * 255))), fl = q(p.flash); if (fl > 8) this.hot++; this.u[b + 14] = (fl | (q(p.crack) << 8) | (q(p.metal) << 16) | (q(p.rough) << 24)) >>> 0; this.u[b + 15] = p.fade || this.veil ? q(Math.max(p.fade ?? 0, this.veil)) : 0; }
  /** Same parts side by side. */
  sort(): void { const { from, len, mesh, n } = this; len.fill(0); for (let i = 0; i < n; i++) len[mesh[i]]++; let s = 0; for (let k = 0; k < this.kinds; k++) { from[k] = s; s += len[k]; } const at = Int32Array.from(from); for (let i = 0; i < n; i++) { const j = at[mesh[i]]++; this.o.set(this.u.subarray(i * 16, i * 16 + 16), j * 16); } }
}
