// The workshop as a place: where the golem walks, where the camera looks, what the gnomes do.
import { PI, TAU, clamp, dist, turn } from '../core/math.js';
import { PART, PLACES } from '../sim/defs.js';
import { idle, type Input } from '../sim/golem.js';
import { World, type Load } from '../sim/world.js';
import { PAIR } from '../gfx/golemrig.js';
import type { View } from '../gfx/view.js';
import { CLAYS, lvl, pack, type Save } from '../meta/meta.js';

export type Tab = 'mise' | 'vyroba' | 'vybava' | 'dilna' | 'kniha' | 'titul';
interface Shot { x: number; z: number; h: number; p: number; l: number; /** share of the picture that is not under a panel, middle of it */ s: number }
/** Picture of every station: how tall it is on the screen. */
const SEE: Record<string, [number, number]> = { pec: [5.4, 1.4], kovadlina: [4.4, 0.9], orloj: [6.4, 2.3], skriptorium: [5.4, 1.4], alembik: [4.8, 1.2], permonici: [5.2, 1.1], hliniste: [4.4, 0.6] };
export class Home {
  w!: World; tab: Tab = 'mise'; station = 'pec'; private q: Input = idle(); private c: Shot = { x: 0, z: 0, h: 7, p: 0.62, l: 0.9, s: 0 }; private gx = 0; private gy = 1; private ga = PI / 2; yaw = 0; private work = 0; private T = 0; stages: Record<string, number> = {}; private key = ''; /** measured by the interface: middle of the free part, -0.5 to 0.5 */ mid = -0.17;
  constructor(readonly v: View) {}
  /** Levels turned into how the stations look. */
  static look(s: Save): Record<string, number> { const o: Record<string, number> = {}; for (const k in PART) { const l = k === 'hliniste' ? CLAYS.reduce((a, c) => a + lvl(s, c.id), 0) / 5 : lvl(s, k); o[k] = l <= 0 ? 0 : l < 3 ? 1 : l < 6 ? 2 : 3; } return o; }
  open(s: Save): void { this.set(Home.look(s), pack(s), Home.plates(s)); }
  /** Tries a set on, only to see himself in it: `mars3`. */
  private trial = ''; wearing(s: Save, id: string): void { const L = pack(s), it = (q: string): [string, number] => [`${q}_${id}`, Math.max(1, s.found[`${q}_${id}`] ?? 0)]; L.look = { ...L.look, hlava: it('hlava'), trup: it('trup'), pesti: it('pesti'), nohy: it('nohy'), srdce: it('srdce') }; const other = this.trial.slice(0, -1) !== id.slice(0, -1); this.trial = id; this.set(Home.look(s), L, Home.plates(s)); /* he will look at the other three as well */ if (other) this.v.A.ahead([1, 2, 3, 4].map(t => id.slice(0, -1) + t)); }
  plain(s: Save): void { if (this.trial) { this.trial = ''; this.open(s); } }
  /** At home he is laid with what he has dug out most, so the body tells how far he got. */
  private static plates(s: Save): number[] { const M = s.mats.map((n, i) => [n, i]).filter(([n, i]) => n > 0 && i >= 3 && i <= 9).sort((a, b) => b[0] - a[0]).map(q => q[1]); return M.length > 1 ? [1, M[0], M[0], 1, M[1], M[0], 0, M[1]] : M.length ? [1, M[0], 0, 1, M[0], 0] : [0, 1, 0, 0, 1]; }
  /** Before the first step: he stands by the fire with the camera low. Who has not been down yet sees what he can become. */
  title(s: Save): void {
    if (s.runs) this.open(s); else { const L = pack(s); L.look = { hlava: ['hlava_mars4', 4], trup: ['trup_mars4', 4], pesti: ['pesti_mars4', 4], nohy: ['nohy_mars4', 4], srdce: ['srdce_mars4', 3] }; L.add = { ...L.add, cap: 14 }; this.set({ pec: 3, kovadlina: 3, orloj: 3, skriptorium: 3, alembik: 3, permonici: 2, hliniste: 2 }, L, [1, 3, 3, 1, 3, 3, 3, 1]); }
    this.go('titul'); this.jump();
  }
  private set(home: Record<string, number>, L: Load, plates: number[]): void {
    const key = JSON.stringify([home, L.look, L.add.cap, plates]), old = this.w; if (this.key === key && old) return; this.key = key; this.stages = home; this.w = new World({ region: 0, kind: 'tezba', floors: 1, hour: 1, seed: 3, mods: [], home }, L); this.w.kusy.forEach((p, i) => { p.m = plates[PAIR[(p.slot >= 0 ? p.slot : i) % PAIR.length] % plates.length]; }); this.v.dress(this.w); this.v.setCave(this.w.cave, 0, 4242); if (old) { const g = this.w.g, o = old.g; g.x = g.px = o.x; g.y = g.py = o.y; g.a = g.pa = o.a; }
    const n = home.permonici ? 1 + home.permonici : 0; for (let i = 0; i < n; i++) { this.w.pals.push({ id: this.w.id(), k: 'havir', x: -10, y: 0, px: -10, py: 0, a: 0, t: 99, cd: (i / n) * 9, pw: 0, s: '', walk: 0, sw: 9 }); }
  }
  leave(): void { this.key = ''; }
  go(t: Tab, station?: string): void { this.tab = t; if (station) this.station = station; const to = (x: number, y: number, a: number): void => { this.gx = x; this.gy = y; this.ga = a; }; if (t === 'titul') to(-1.9, 0.5, PI / 2 + 0.5); else if (t === 'mise') to(3.7, 2.7, -0.1); else if (t === 'vybava') { to(0, 1.2, PI / 2 - 0.2); this.yaw = 0; } else if (t === 'vyroba') to(-4.9, -0.7, -2.2); else if (t === 'kniha') to(5.4, -2.6, -1.2); else { const [x, y, a] = PLACES[this.station] ?? [0, 0, 0], f = PI / 2 - a, r = this.station === 'orloj' ? 2.2 : this.station === 'kovadlina' ? 1.4 : 2.3; const px = x + Math.cos(f + 0.62) * r, py = y + Math.sin(f + 0.62) * r; to(px, py, Math.atan2(y - py, x - px)); } }
  /** He strikes the anvil. */
  forge(t: number): void { this.work = t; }
  private aim(): Shot { const g = this.w.g; if (this.tab === 'titul') { const k = 0.84 + 0.0205 * Math.min(62, this.w.s.cap); return { x: g.x, z: g.y, h: 0.55 + 2.4 * k, p: 0.15, l: 1.16 * k, s: 0.21 }; } if (this.tab === 'mise') return { x: 2.2, z: -0.6, h: 6.4, p: 0.6, l: 0.9, s: 0 }; if (this.tab === 'vybava') { const k = 0.84 + 0.0205 * Math.min(62, this.w.s.cap); return { x: g.x, z: g.y, h: 1.35 + 2.25 * k, p: 0.3, l: 1.16 * k, s: this.mid }; } if (this.tab === 'vyroba') return { x: -5.2, z: -2.4, h: 5.4, p: 0.5, l: 1.1, s: this.mid }; if (this.tab === 'kniha') return { x: 5.6, z: -3, h: 5, p: 0.5, l: 1.2, s: 0 }; const [x, z] = PLACES[this.station], [h, l] = SEE[this.station]; return { x: x + 0.3, z: z + 0.5, h, p: 0.46, l, s: this.mid }; }
  step(dt: number): void {
    const w = this.w, g = w.g, q = this.q; this.T += dt; const dx = this.gx - g.x, dy = this.gy - g.y, d = Math.hypot(dx, dy); q.mx = q.my = 0; if (d > 0.16) { const k = clamp(d * 0.9, 0.22, 0.62); q.mx = (dx / d) * k; q.my = (dy / d) * k; /* around the anvil and the shaft */ for (const n of ['kovadlina', 'sachta', 'hliniste', 'pec']) { const [x, y] = PLACES[n], r = n === 'kovadlina' ? 1.25 : 1.75, ex = g.x - x, ey = g.y - y, e = Math.hypot(ex, ey) || 1; if (e < r && d > 0.5) { const p = (r - e) / r, s = -ey * dx + ex * dy > 0 ? 1 : -1; q.mx += ((ex / e) * 0.5 + (-ey / e) * s) * p; q.my += ((ey / e) * 0.5 + (ex / e) * s) * p; } } } else { const a = this.ga + (this.tab === 'vybava' ? this.yaw : 0); g.a = turn(g.a, a, dt * 7); } w.step(q);
    if (this.work > 0) { const o = this.work; this.work -= dt; if (Math.floor(o / 0.42) !== Math.floor(this.work / 0.42)) { const [x, y] = PLACES.kovadlina, a = Math.atan2(y - g.y, x - g.x); this.v.rig.blow(Math.floor(o / 0.42) & 1, 0.42, a, false); this.v.fx.event({ k: 'uder', x: x - 0.1, y: y + 0.1, a: 1, b: 0, s: 'k', c: a }, w); } }
    /* gnomes walk between the mine and the cart */ const [mx, my] = PLACES.permonici; for (const p of w.pals) { p.px = p.x; p.py = p.y; p.cd = (p.cd + dt) % 9; const off = ((p.id * 0.37) % 1) - 0.5, ax = mx + 0.7, ay = my + 1.2 + off * 0.8, bx = -8.5, by = 1.1 + off * 1.2, t = p.cd; let x = ax, y = ay, a = -1.9; if (t < 3) { const c = (t % 1) / 1; p.sw = c < 0.42 ? c - 0.42 : c - 0.42 + 0.02; } else { p.sw = 9; const u = t < 5.4 ? (t - 3) / 2.4 : t < 6.6 ? 1 : 1 - (t - 6.6) / 2.4; x = ax + (bx - ax) * u; y = ay + (by - ay) * u; a = t < 5.4 ? Math.atan2(by - ay, bx - ax) : t < 6.6 ? 2.6 : Math.atan2(ay - by, ax - bx); } const m = dist(x, y, p.x, p.y); if (m < 1) p.walk = (p.walk ?? 0) + m; p.x = x; p.y = y; p.a = turn(p.a, a, dt * 9); if (t >= 5.4 && t < 6.6) p.sw = 9; }
    const s = this.aim(), c = this.c, k = 1 - Math.exp(-dt * 3.4); c.x += (s.x - c.x) * k; c.z += (s.z - c.z) * k; c.h += (s.h - c.h) * k; c.p += (s.p - c.p) * k; c.l += (s.l - c.l) * k; c.s += (s.s - c.s) * k; const v = this.v, asp = innerWidth / innerHeight; v.free = true; v.zoom = 1; v.height = c.h / Math.sin(c.p); v.pitch = c.p; v.look = c.l; v.cx = c.x - c.s * c.h * asp * clamp(1.9 / asp, 1, 1.45) + Math.sin(this.T * 0.23) * 0.05; v.cz = c.z; { const g = this.tab === 'vybava' || this.tab === 'titul', c = v.rig.cloak; if (c) { const u = this.tab === 'titul' ? 1 : 0; c.air[0] = u * (4.4 + 1.7 * Math.sin(this.T * 0.7) + 0.8 * Math.sin(this.T * 1.9)); c.air[1] = -u * (0.6 + 0.6 * Math.sin(this.T * 0.9 + 1)); } v.dark += ((g ? 0.4 : 0.72) - v.dark) * k; v.own += ((g ? 0.95 : 0.72) - v.own) * k; v.lampK += ((g ? 0.45 : 1) - v.lampK) * k; v.mist += ((g ? 0.3 : 0.6) - v.mist) * k; } v.front = 3.4; void TAU;
  }
  /** Straight to the right place, without a walk. */
  jump(): void { const g = this.w.g; g.x = g.px = this.gx; g.y = g.py = this.gy; g.a = g.pa = this.ga; const s = this.aim(); this.c = { ...s }; }
}
