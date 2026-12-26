// Effects of the other regions: what their people throw, how their lords strike.
import { PI, TAU, clamp, lerp } from '../core/math.js';
import type { Ev, Shot, World, Zone } from '../sim/world.js';
import type { Foe } from '../sim/foes.js';
import { mk, rx, ry, rz, sc, type Batch } from './batch.js';
import type { Fx, RGB } from './fx.js';

const R = Math.random, rnd = (a: number, b: number): number => a + (b - a) * R();
export const COLD: RGB = [0.45, 0.75, 1], VENOM: RGB = [0.5, 1, 0.25], QUICK: RGB = [0.75, 0.6, 1], SUN: RGB = [1, 0.8, 0.35], FLAME: RGB = [1, 0.5, 0.16], ICY: RGB = [0.75, 0.9, 1], LIFE: RGB = [0.45, 1, 0.5], ASH: RGB = [0.12, 0.1, 0.09];
type Lit = (x: number, z: number, r: number, c: RGB, occ: boolean) => void;
type Mark = (m: { x: number; z: number; rot: number; sx: number; sz: number; k: number; u: number; w: number; c: RGB; a: number }) => void;
const max = Math.max, cos = Math.cos, sin = Math.sin;
const slam = (F: Fx, x: number, z: number, r: number, c: RGB, k = 1): void => { F.mark(3, x, z, r * 1.25, c, 0.38, { grow: 1, w: 0.25 }); F.mark(5, x, z, r * 0.95, c, 7, { w: 1.2 }); F.dust(14, x, z, r * 0.3, r * 2, 0.5, 0.8); F.chip('kus1', 7, x, 0.2, z, 5, 0.17, { tint: 0x8c8378 }); F.light(x, z, r * 3, [c[0] * 1.8, c[1] * 1.8, c[2] * 1.8], 0.3); F.shake = max(F.shake, 0.42 * k); };
const mercury = (F: Fx, n: number, x: number, y: number, z: number, v: number): void => { F.chip('kp_telo', n, x, y, z, v, 0.3, { own: true, metal: 1, rough: 0.05, tint: 0xd4e0f0 }); F.sparks(n, x, y, z, v * 1.3, QUICK, 0.12); };

export function regionEvent(F: Fx, e: Ev, w: World): boolean {
  const { x, y: z } = e, a = e.a ?? 0, b = e.b ?? 0, s = e.s ?? '', an = e.c ?? 0;
  switch (e.k) {
    case 'odraz_': F.dust(4, x, z, 0.2, 2, 0.4, 0.45); break;
    case 'doskok': F.dust(8, x, z, 0.25, 3, 0.45, 0.55); F.mark(3, x, z, 1.5 * a, s === 'lebka' ? COLD : [0.9, 0.75, 0.6], 0.26, { grow: 1, w: 0.22 }); F.shake = max(F.shake, 0.08); break;
    case 'zavrta': F.dust(14, x, z, 0.4 * a, 2.6, 0.6, 0.7 * a); F.chip('kus3', 8, x, 0.1, z, 3.8, 0.16 * a, { tint: 0x6a5a48 }); F.mark(5, x, z, 1.2 * a, [0.5, 0.35, 0.2], 5, { w: 0.4 }); F.shake = max(F.shake, 0.15 * a); break;
    case 'hlina': F.dust(1, x, z, 0.4, 0.9, 0.5, 0.6); F.chip('kus3', a ? 2 : 1, x + rnd(-0.3, 0.3), 0.1, z + rnd(-0.3, 0.3), 2.4, 0.15, { tint: 0x6a5a48 }, 1.3); if (R() < 0.3) F.mark(5, x, z, 0.8, [0.4, 0.3, 0.2], 2.5, { w: 0.2 }); break;
    case 'vyrazi': slam(F, x, z, a, [0.9, 0.7, 0.45], a > 2 ? 1.5 : 0.7); F.chip('kus2', 12, x, 0.2, z, 6.5, 0.2, { tint: 0x6a5a48 }, 1.5); F.dust(16, x, z, 0.4, 3, 0.6, 1); break;
    case 'uzdrav': { const n = 14; for (let i = 0; i < n; i++) { const u = i / n, q = sin(u * PI) * 0.9; F.p(0, lerp(x, a, u) + rnd(-0.1, 0.1), 0.9 + q, lerp(z, b, u) + rnd(-0.1, 0.1), 0, 0.5, 0, 0.26, 0.03, 0.35 + u * 0.35, LIFE, 0.9); } F.light(a, b, 5, [0.6, 1.8, 0.7], 0.5); F.mark(3, a, b, 1.6, LIFE, 0.5, { grow: 1, w: 0.2 }); for (let i = 0; i < 10; i++) F.p(0, a + rnd(-0.5, 0.5), rnd(0, 0.6), b + rnd(-0.5, 0.5), 0, rnd(1, 2.6), 0, 0.17, 0.02, 0.8, LIFE, 1); break; }
    case 'buben': for (let i = 0; i < 3; i++) F.mark(3, x, z, a * (1.1 - i * 0.3), [1, 0.62, 0.3], 0.45 + i * 0.12, { grow: 1, w: 0.05 }); F.light(x, z, 6, [1.6, 0.9, 0.4], 0.3); break;
    case 'cink': F.sparks(5, x, 0.6, z, 5, ICY, 0.1); break;
    case 'korenizdvih': F.dust(8, x, z, 0.5, 2, 0.5, 0.6); break;
    case 'trn': F.grow('kr_osten', x, z, 0.75, 0.62 * a); F.dust(5, x, z, 0.3, 2.4, 0.5, 0.5); F.chip('kus3', 3, x, 0.1, z, 3.4, 0.12, { tint: 0x6a5a48 }); F.shake = max(F.shake, 0.1); break;
    case 'bankarozb': F.light(x, z, 5, [0.8, 1.8, 0.4], 0.35); F.sparks(16, x, 0.3, z, 6, VENOM, 0.14); F.chip('kus3', 4, x, 0.3, z, 4, 0.08, { tint: 0xcfe6d8 }); for (let i = 0; i < 6; i++) F.p(2, x + rnd(-0.5, 0.5), 0.3, z + rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(0.5, 1.2), rnd(-0.5, 0.5), 0.5, 1.5, rnd(0.8, 1.5), [0.1, 0.2, 0.05], 0.5, -0.2, 1.5); break;
    case 'balvanrozb': slam(F, x, z, a, s === 'olovo' ? [0.5, 0.65, 1] : [0.8, 0.8, 0.75], 0.6); F.chip(s === 'olovo' ? 'kus2' : 'kus0', 6, x, 0.4, z, 5, 0.26, { tint: s === 'olovo' ? 0x6b7890 : 0x8c958f, own: s === 'olovo', metal: s === 'olovo' ? 1 : 0, rough: 0.4 }); break;
    case 'bum': case 'pal_': if (e.k === 'pal_') { F.light(x, z, 9, [2, 1.2, 0.5], 0.3); break; } F.light(x, z, a * 3.6, [3.4, 1.9, 0.7], 0.34); F.p(0, x, 0.8, z, 0, 0, 0, a * 1.3, a * 0.4, 0.22, FLAME, 1.3); F.mark(3, x, z, a * 1.25, FLAME, 0.34, { grow: 1, w: 0.26 }); F.mark(5, x, z, a * 0.85, FLAME, 7, { w: 1.4 }); F.sparks(18, x, 0.6, z, 10, FLAME, 0.16); for (let i = 0; i < 9; i++) F.p(2, x + rnd(-0.6, 0.6), rnd(0.3, 1.2), z + rnd(-0.6, 0.6), rnd(-1.6, 1.6), rnd(0.8, 2.4), rnd(-1.6, 1.6), 0.7, 1.9, rnd(0.6, 1.2), ASH, 0.6, -0.4, 2); F.shake = max(F.shake, 0.36); break;
    case 'zarez': { const c = cos(an), q = sin(an), n = Math.ceil(a / 0.42); for (let i = 1; i < n; i++) { const r = i * 0.42; F.p(0, x + c * r, 1, z + q * r, 0, 0, 0, 0.75, 0.1, 0.26, SUN, 1); if (i % 3 === 0) F.sparks(1, x + c * r, 1, z + q * r, 3, SUN, 0.1); } for (let i = 0; i < 4; i++) F.light(x + c * a * (i + 0.5) / 4, z + q * a * (i + 0.5) / 4, 4.5, [2.6, 1.9, 0.7], 0.25); F.mark(2, x, z, a, SUN, 0.35, { rot: an, sz: 0.45, w: 0, u: 1, a: 1.4 }); F.shake = max(F.shake, 0.15); break; }
    case 'odrazil': { const c = cos(an), q = sin(an); F.sparks(8, x + c * 0.6, 0.9, z + q * 0.6, 6, ICY, 0.12, c * 3, q * 3); F.p(4, x + c * 0.6, 0.95, z + q * 0.6, 0, 0, 0, 0.9, 0.2, 0.12, ICY, 1); break; }
    case 'mine': F.p(0, x, 0.9, z, 0, 0.3, 0, 0.7, 0.2, 0.25, [0.4, 0.8, 1], 0.5); break;
    case 'vstava': F.light(x, z, 5, [0.6, 1.2, 2.4], 0.6); for (let i = 0; i < 14; i++) F.p(0, x + rnd(-0.5, 0.5), 0.1, z + rnd(-0.5, 0.5), 0, rnd(1, 3), 0, 0.18, 0.02, 0.8, COLD, 1); break;
    case 'kostpryc': F.chip('kl_noha', 6, x, 0.2, z, 5, 0.9, {}); F.dust(5, x, z, 0.3, 2.2, 0.4, 0.5); break;
    case 'probudil': F.chip('kus3', 10, x, 0.9, z, 3.2, 0.13, { tint: 0x9a8f7c }); F.dust(9, x, z, 0.4, 2, 0.6, 0.7); F.light(x, z, 5, [2, 1.4, 0.5], 0.5); break;
    case 'deli': mercury(F, 6, x, 0.4, z, 4); break;
    case 'rozstrik': mercury(F, 16, x, 1, z, 7); F.mark(3, x, z, 3, QUICK, 0.4, { grow: 1, w: 0.3 }); F.light(x, z, 9, [1.8, 1.4, 3], 0.4); F.shake = max(F.shake, 0.4); F.chroma = 0.7; break;
    case 'slozilse': slam(F, x, z, a, QUICK, 1); mercury(F, 7, x, 0.5, z, 5); break;
    case 'leti': { const m = mk(x, 9, z), T = max(0.2, a), n = s === 'svice_' ? 'mc_mince' : s === 'bum' ? 'gr_bomba' : 'kus1'; rx(m, R() * 6); rz(m, R() * 6); sc(m, s === 'bum' ? 1.5 : s === 'svice_' ? 0.9 : 1.1); F.ds.push({ k: F.A.part(n), m: Float32Array.from(m), vx: 0, vy: (8.5 * T * T - 8.8) / T, vz: 0, ax: 4, ay: 2, az: 3, t: 0, life: T - 0.01, o: s === 'kroupa_' ? { tint: 0xcfe8ff, own: true, metal: 0, rough: 0.2, glow: 0x9fd4ff, crack: 0.5 } : s === 'svice_' ? { tint: 0xf6eed6, glow: 0x8fd0ff, own: true, crack: 1 } : {}, r: 0.1 }); F.mark(6, x, z, 1.2, [0, 0, 0], T, { u: 1, w: 1 }); break; }
    case 'svice_': F.light(x, z, 5, [0.8, 1.5, 2.8], 0.4); F.sparks(12, x, 0.3, z, 6, COLD, 0.14); F.mark(3, x, z, a * 1.2, COLD, 0.3, { grow: 1, w: 0.25 }); for (let i = 0; i < 6; i++) F.p(5, x + rnd(-0.4, 0.4), 0.4, z + rnd(-0.4, 0.4), 0, 1.4, 0, 0.7, 0.1, 0.4, COLD, 0.9); break;
    case 'kroupa_': F.chip('kus1', 6, x, 0.3, z, 5, 0.2, { tint: 0xcfe8ff, own: true, rough: 0.2, glow: 0x9fd4ff, crack: 0.4 }); F.sparks(9, x, 0.4, z, 7, ICY, 0.12); F.mark(3, x, z, a * 1.15, ICY, 0.3, { grow: 1, w: 0.22 }); F.dust(5, x, z, 0.4, 3, 0.4, 0.6); F.shake = max(F.shake, 0.16); break;
    case 'hrom_': F.bolt(x + rnd(-1, 1), 8.5, z - 1, x, 0.2, z, [0.7, 0.86, 1], 0.66); F.bolt(x + rnd(-1, 1), 8.5, z - 1, x, 0.2, z, [0.7, 0.86, 1], 0.4); F.light(x, z, 10, [2, 2.6, 4], 0.24); F.mark(5, x, z, a, [0.55, 0.75, 1], 5, { w: 1.6 }); F.mark(3, x, z, a * 1.2, [0.6, 0.8, 1], 0.3, { grow: 1, w: 0.2 }); F.sparks(12, x, 0.3, z, 8, [0.6, 0.8, 1], 0.15); F.shake = max(F.shake, 0.26); break;
    case 'zeh': for (let i = 0; i < 7; i++) F.p(5, x + rnd(-0.5, 0.5), 0.4, z + rnd(-0.5, 0.5), 0, 1.8, 0, rnd(0.6, 1.1), 0.15, 0.5, FLAME, 0.95); F.light(x, z, 4.4, [2.4, 1.2, 0.4], 0.35); break;
    case 'retez': F.sparks(16, x, 3, z, 5, COLD, 0.13); F.shake = max(F.shake, 0.15); break;
    case 'pad': case 'dupl': slam(F, x, z, a, e.k === 'pad' ? COLD : [1, 0.75, 0.4], 1.6); if (e.k === 'pad') F.chip('kl_noha', 10, x, 0.4, z, 7, 1, {}); F.stop = max(F.stop, 0.06); break;
    case 'zahorel': case 'kolotoc': F.light(x, z, 12, [0.9, 1.6, 3], 0.7); F.sparks(26, x, 2, z, 9, COLD, 0.15); break;
    case 'svolal': case 'trubka': case 'vyti': F.mark(3, x, z, 6, e.k === 'vyti' ? LIFE : SUN, 0.7, { grow: 1, w: 0.06 }); F.mark(3, x, z, 4, e.k === 'vyti' ? LIFE : SUN, 0.6, { grow: 1, w: 0.06 }); break;
    case 'salva': F.flash = [1, 0.85, 0.6, 0.25]; F.shake = max(F.shake, 0.3); break;
    case 'vystrelil': { const r = a ? 1.25 : 0.85, X = x + cos(an) * r, Z = z + sin(an) * r; F.light(X, Z, a ? 8 : 5, [3, 1.9, 0.8], 0.16); F.p(4, X, 0.85, Z, 0, 0, 0, a ? 1.7 : 1, 0.3, 0.14, [1, 0.85, 0.5], 1.2); for (let i = 0; i < (a ? 9 : 4); i++) F.p(2, X, 0.8, Z, cos(an) * rnd(1, 4) + rnd(-0.6, 0.6), rnd(0.2, 1), sin(an) * rnd(1, 4) + rnd(-0.6, 0.6), 0.35, a ? 1.6 : 1, rnd(0.6, 1.2), [0.3, 0.28, 0.26], 0.45, -0.2, 2.6); if (a) F.shake = max(F.shake, 0.2); break; }
    case 'vichr': case 'sani': F.shake = max(F.shake, 0.3); break;
    case 'kousl': { for (let i = 0; i < 16; i++) { const q = an + rnd(-0.9, 0.9), r = rnd(1.5, a); F.p(1, x + cos(q) * r, rnd(0.4, 1.6), z + sin(q) * r, -sin(q) * 9 * (i & 1 ? 1 : -1), 0, cos(q) * 9 * (i & 1 ? 1 : -1), 0.26, 0.05, rnd(0.14, 0.28), [1, 0.5, 0.35], 1, 0, 3); } const X = x + cos(an) * a * 0.7, Z = z + sin(an) * a * 0.7; F.dust(12, X, Z, 0.6, 4, 0.5, 0.8); F.chip('kus1', 6, X, 0.2, Z, 5, 0.2, { tint: 0x6a6f7c }); F.mark(1, x, z, a, [1, 0.45, 0.3], 0.24, { rot: an, w: 0.9, u: 1 }); F.shake = max(F.shake, 0.5); break; }
    case 'rev': { for (let i = 0; i < 9; i++) for (let j = -1; j < 2; j++) { const q = an + j * 0.36, r = 1.4 + i * 0.8; F.p(3, x + cos(q) * r, 1.2, z + sin(q) * r, cos(q) * 6, 0, sin(q) * 6, 0.5 + i * 0.12, 1.3 + i * 0.2, 0.3 + i * 0.05, SUN, 0.55); } F.dust(26, x + cos(an) * 3, z + sin(an) * 3, 1.6, 8, 0.5, 0.9); F.mark(1, x, z, a, SUN, 0.45, { rot: an, w: 0.62, u: 1 }); F.light(x, z, 11, [3, 2.1, 0.8], 0.6); F.shake = 0.9; F.chroma = 1; break; }
    case 'drap': for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const u = i / 8, q = an + (u - 0.5) * 1.9 * b, r = 2 + k * 0.75; F.p(1, x + cos(q) * r, 1.3 - u * 0.9, z + sin(q) * r, -sin(q) * 12 * b, -2, cos(q) * 12 * b, 0.22, 0.04, 0.16 + u * 0.12, SUN, 1, 0, 3); } F.shake = max(F.shake, 0.3); F.light(x + cos(an) * 2, z + sin(an) * 2, 5, [2, 1.4, 0.5], 0.2); break;
    case 'slunce_': F.light(x, z, 15, [3.4, 2.4, 0.9], 0.9); F.mark(3, x, z, 5, SUN, 0.6, { grow: 1, w: 0.12 }); F.sparks(30, x, 1.4, z, 10, SUN, 0.17); break;
    case 'dech': F.light(x + cos(an) * 2, z + sin(an) * 2, 9, [3, 1.6, 0.5], 0.6); break;
    case 'skocil': F.dust(12, x, z, 0.8, 3.4, 0.5, 0.9); break;
    default: void w; return false;
  }
  return true;
}
/** Things thrown by the enemies. */
export function regionShot(F: Fx, s: Shot, x: number, y: number, z: number, B: Batch, L: Lit, tick: boolean): boolean {
  const T = F.T, put = (n: string, k: number, o: object, spin = 9): void => { const m = mk(x, y, z); ry(m, PI / 2 - s.a); rx(m, s.t * spin); sc(m, k); B.put(F.A.part(n), m, o); };
  if (s.k === 'mince') { const m = mk(x, 0.5, z); ry(m, s.t * 13); B.put(F.A.part('mc_mince'), m, {}); F.one(0, x, 0.5, z, 0.5, ICY, 0.45); L(x, z, 2.2, [0.5, 0.7, 1], false); }
  else if (s.k === 'svetlo') { const c = LIFE, k = 1 + 0.15 * sin(T * 9); F.one(0, x, 1, z, 0.85 * k, c, 0.7); F.one(0, x, 1, z, 0.36, [0.9, 1, 0.9], 1); L(x, z, 4, [0.4, 1.2, 0.6], false); if (tick) F.p(0, x, 1, z, rnd(-0.2, 0.2), rnd(0, 0.4), rnd(-0.2, 0.2), 0.36, 0.03, 0.5, c, 0.7); }
  else if (s.k === 'kamen') { put('kus0', 1.25, { tint: 0x8c958f }, 6); if (tick) F.dust(1, x, z, 0.1, 0.3, 0.2, 0.3); }
  else if (s.k === 'kula' || s.k === 'salva') { for (let i = 0; i < 6; i++) F.one(0, x - cos(s.a) * i * 0.24, 0.9, z - sin(s.a) * i * 0.24, 0.3 - i * 0.035, SUN, 0.9 - i * 0.12); L(x, z, 2.4, [1.2, 0.9, 0.4], false); }
  else if (s.k === 'koule_d') { const m = mk(x, 0.75, z); ry(m, PI / 2 - s.a); rx(m, s.t * 18); sc(m, 0.9); B.put(F.A.part('kus2'), m, { tint: 0x3c3a3a, own: true, metal: 1, rough: 0.4, glow: 0xff7a30, crack: 0.5 }); F.one(0, x, 0.75, z, 0.8, FLAME, 0.35); L(x, z, 4, [1.4, 0.8, 0.3], false); if (tick) F.p(2, x, 0.8, z, 0, 0.4, 0, 0.4, 1.1, 0.7, [0.2, 0.18, 0.17], 0.4); }
  else if (s.k === 'bomba') { const lie = s.n ? 1 : 0, bl = lie ? 0.5 + 0.5 * sin(s.t * s.t * 60) : 0, m = mk(x, lie ? 0.15 : y, z); ry(m, s.id); if (!lie) rx(m, s.t * 8); sc(m, 1.1 + bl * 0.14); B.put(F.A.part('gr_bomba'), m, { flash: bl * 0.5 }); if (tick) { F.p(1, x + 0.08, (lie ? 0.15 : y) + 0.32, z, rnd(-2, 2), rnd(1, 3), rnd(-2, 2), 0.09, 0.02, 0.25, FLAME, 1, 6, 1); F.p(0, x + 0.08, (lie ? 0.15 : y) + 0.32, z, 0, 0, 0, 0.3, 0.1, 0.1, FLAME, 1); } L(x, z, 3, [1.2, 0.6, 0.2], false); }
  else if (s.k === 'banka') { put('tv_banka', 1.15, {}, 9); F.one(0, x, y, z, 0.55, VENOM, 0.5); L(x, z, 2.8, [0.5, 1.2, 0.3], false); if (tick) F.p(0, x, y, z, 0, 0, 0, 0.2, 0.03, 0.35, VENOM, 0.7); }
  else if (s.k === 'louze' || s.k === 'rtut') { const m = mk(x, s.k === 'rtut' ? 0.45 + 0.15 * sin(s.t * 14) : y - 0.1, z); ry(m, s.t * 6); sc(m, s.k === 'rtut' ? 0.62 : 0.5); B.put(F.A.part('kp_telo'), m, { own: true, metal: 1, rough: 0.05, tint: 0xd4e0f0, glow: 0xc77dff }); L(x, z, 2.4, [0.7, 0.5, 1.1], false); if (tick) F.p(0, x, 0.4, z, 0, 0, 0, 0.3, 0.03, 0.3, QUICK, 0.5); }
  else if (s.k === 'kroupa') { put('kus1', 0.5, { tint: 0xcfe8ff, own: true, rough: 0.2, glow: 0x9fd4ff, crack: 0.5 }, 12); F.one(0, x, y, z, 0.4, ICY, 0.5); if (tick) F.p(0, x, y, z, 0, 0, 0, 0.16, 0.02, 0.3, ICY, 0.6); }
  else if (s.k === 'olovo') { put('kus2', 0.9, { tint: 0x6b7890, own: true, metal: 1, rough: 0.35, glow: 0x7fa8ff, crack: 0.3 }, 7); if (tick) F.p(2, x, y, z, 0, 0, 0, 0.3, 0.7, 0.4, [0.1, 0.11, 0.14], 0.4); }
  else return false;
  return true;
}
export function regionZone(F: Fx, z: Zone, B: Batch, L: Lit, M: Mark, tick: boolean): boolean {
  if (z.k === 'nic') return true; const u = clamp(z.t / z.t0, 0, 1);
  if (z.k === 'kosti') { const m = mk(z.x, 0, z.y), k = 1 - u; if (k > 0.6) { m[3] += rnd(-1, 1) * 0.04 * k; m[11] += rnd(-1, 1) * 0.04 * k; } ry(m, z.id); sc(m, 0.75); B.put(F.A.part('kosti'), m, { glow: 0x7fc4ff, crack: k }); L(z.x, z.y, 2.6 + k, [0.35 * k, 0.7 * k, 1.4 * k], false); M({ x: z.x, z: z.y, rot: 0, sx: 0.8, sz: 0.8, k: 0, u: k, w: 0.1, c: COLD, a: 0.5 }); return true; }
  if (z.k === 'ohen_m') { M({ x: z.x, z: z.y, rot: 0, sx: z.r * 1.15, sz: z.r * 1.15, k: 7, u, w: 0, c: [0.3, 0.6, 1], a: 0.9 }); L(z.x, z.y, z.r * 2.6, [0.5, 0.95, 1.9], false); if (tick) for (let i = 0; i < 2; i++) { const q = R() * TAU, r = Math.sqrt(R()) * z.r; F.p(5, z.x + cos(q) * r, 0.35, z.y + sin(q) * r, 0, 0.9, 0, rnd(0.3, 0.55), 0.1, 0.42, COLD, 0.8); } return true; }
  return false;
}
/** What surrounds a lord as long as he lives. */
export function lordAura(F: Fx, f: Foe, w: World, x: number, z: number, L: Lit, M: Mark, tick: boolean): void {
  const t = f.lost, T = F.T;
  if (f.k === 'lustr') { if (f.under) return; const y = f.z + 1.7, spin = f.n === 5 && t > 0.9; L(x, z, 5.5, [0.24, 0.46, 0.9], false); if (tick) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + (spin ? (t - 0.9) * 7 : T * 0.25), r = spin ? 2.4 : 2; F.p(5, x + cos(a) * r, y + 0.1, z + sin(a) * r, 0, 0.6, 0, spin ? 0.5 : 0.34, 0.1, 0.3, COLD, spin ? 0.5 : 0.85); } if (spin) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + (t - 0.9) * 7; for (let j = 0; j < 4; j++) F.one(0, x + cos(a - j * 0.13) * 3.3, 0.8, z + sin(a - j * 0.13) * 3.3, 0.8 - j * 0.16, COLD, 0.26 - j * 0.05); L(x + cos(a) * 3, z + sin(a) * 3, 2.6, [0.25, 0.45, 0.85], false); } if (spin) { M({ x, z, rot: 0, sx: 4.4, sz: 4.4, k: 3, u: 1, w: 0.1, c: COLD, a: 0.8 }); M({ x, z, rot: 0, sx: 1.8, sz: 1.8, k: 8, u: 1, w: 0, c: LIFE, a: 0.8 }); } }
  else if (f.k === 'krakonos') { L(x, z, 5, [0.2, 0.42, 0.3], false); if (f.n === 3 && f.guard) for (let i = 0; i < 9; i++) { const q = f.a + rnd(-0.55, 0.55), r = rnd(1.5, 9), v = 15; F.p(i % 3 ? 1 : 0, x + cos(q) * r, rnd(0.2, 2), z + sin(q) * r, cos(q) * v, 0, sin(q) * v, i % 3 ? 0.12 : 0.13, 0.03, 0.3, ICY, 0.7); } }
  else if (f.k === 'general') { L(x, z, 5, [0.45, 0.38, 0.26], false); if (f.st === 4 && tick) { F.dust(3, x, z, 0.6, 2, 0.5, 0.8); F.sparks(2, x, 0.2, z, 5, SUN, 0.12); } }
  else if (f.k === 'rtutnik') { if (f.under) { F.one(0, x, 0.6, z, 0.8, QUICK, 0.7); L(x, z, 5, [1, 0.8, 1.7], false); return; } L(x, z, 5, [0.36, 0.27, 0.62], false); if (f.fade > 0.4) for (let i = 0; i < 6; i++) F.p(0, x + rnd(-0.6, 0.6), rnd(0.2, 1.6), z + rnd(-0.6, 0.6), 0, 0, 0, 0.5, 0.05, 0.25, QUICK, 0.8); }
  else if (f.k === 'pozirac') { if (f.under) return; L(x, z, 5, [0.4, 0.28, 0.13], false); if (f.n === 3 && f.guard) for (let i = 0; i < 10; i++) { const q = f.a + rnd(-0.55, 0.55), r = rnd(2, 9.5), v = 11; F.p(i % 2 ? 1 : 2, x + cos(q) * r, rnd(0.2, 1.8), z + sin(q) * r, -cos(q) * v, 0, -sin(q) * v, i % 2 ? 0.12 : 0.3, i % 2 ? 0.03 : 0.1, 0.35, i % 2 ? [1, 0.75, 0.45] : [0.16, 0.15, 0.17], 0.6); } }
  else if (f.k === 'lev') { L(x, z, 5, [0.55, 0.38, 0.14], false); if (f.n === 4 && t > 1 && f.guard) { const n = f.hop ? 4 : 3, a0 = f.tx + 0.8 + f.side * (t - 1) * 0.55; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, l = w.cave.reach(x, z, cos(a), sin(a), 12, 0.1), k = Math.ceil(l / 0.5); for (let j = 1; j < k; j++) { const r = j * 0.5; F.one(0, x + cos(a) * r, 0.9, z + sin(a) * r, 0.5 + 0.06 * sin(T * 40 + j), [1, 0.55, 0.14], 0.42); F.one(0, x + cos(a) * r, 0.9, z + sin(a) * r, 0.2, [1, 0.92, 0.7], 0.85); } M({ x, z, rot: a, sx: l, sz: 0.5, k: 2, u: 1, w: 0, c: SUN, a: 0.55 }); for (let j = 1; j < 4; j++) L(x + cos(a) * l * j / 4, z + sin(a) * l * j / 4, 3, [0.7, 0.45, 0.14], false); if (tick) F.sparks(1, x + cos(a) * l, 0.9, z + sin(a) * l, 5, SUN, 0.13); } } }
}
