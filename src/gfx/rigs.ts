// How everybody else moves. A rig places the parts of one creature for one moment.
import { PI, clamp, lerp, mixAng, outCubic, smooth } from '../core/math.js';
import type { Foe } from '../sim/foes.js';
import type { World } from '../sim/world.js';
import { cp, mk, rx, ry, rz, sc, tr, type Batch, type Mx, type Put } from './batch.js';
import type { Assets } from './assets.js';

export class Pen {
  o: Put = {}; /** when set, parts are collected instead of drawn */ take: { k: number; m: Mx; o: Put }[] | null = null; T = 0; al = 1;
  constructor(readonly B: Batch, readonly A: Assets) {}
  p(n: string, m: Mx, o?: Put): void { const k = this.A.part(n), q = o ? { ...this.o, ...o } : this.o; if (this.take) this.take.push({ k, m: Float32Array.from(m), o: { ...q } }); else this.B.put(k, m, q); }
}
type Rig = (p: Pen, f: Foe, m: Mx, u: number, w: World) => void;
const S = Math.sin, C = Math.cos;
/** 0..1 through the wind-up; after the blow a short way back. */
const pose = (f: Foe): [number, number] => [f.st === 2 ? clamp(f.t / Math.max(0.1, f.d.wind), 0, 1) : 0, f.st === 3 ? clamp(1 - f.t / Math.min(0.45, f.d.rec || 0.45), 0, 1) : 0];
const at = (m: Mx, x: number, y: number, z: number): Mx => tr(cp(m), x, y, z);
const gnome = (lamp: boolean): Rig => (p, f, m) => {
  const [u, r] = pose(f), w = f.walk * 4.6, mv = f.st === 1 ? 1 : 0.2, cloth = lamp ? 0x8fb0d8 : 0xffffff; tr(m, 0, 0.34 + Math.abs(S(w)) * 0.05 * mv, 0); rz(m, S(w) * 0.09 * mv); rx(m, 0.08 - u * 0.28 + r * 0.42); p.p('pm_telo', at(m, 0, 0, 0), { tint: cloth }); const h = at(m, 0, 0.44, 0.02); rx(h, -0.06 + u * 0.2 - r * 0.2); ry(h, S(p.T * 2 + f.id) * 0.12); p.p('pm_hlava', h, { tint: cloth });
  for (const s of [-1, 1]) { const l = at(m, s * 0.12, -0.02, 0); rx(l, S(w + (s > 0 ? PI : 0)) * 0.75 * mv); p.p('pm_noha', l); }
  const a = at(m, 0.24, 0.34, 0.02); rz(a, 0.18); rx(a, lamp ? -0.5 - u * 2.1 + r * 1.6 : -0.75 - outCubic(u) * 2.0 + r * 1.75 + S(w) * 0.25 * mv); p.p('pm_ruka', a, { tint: cloth }); if (lamp) { if (r < 0.2 || f.st === 2) p.p('pm_lampa', at(a, 0, -0.4, 0.08)); } else { const k = at(a, 0, -0.35, 0.08); rx(k, 1.25 - u * 0.3); p.p('pm_krumpac', k); }
  const b = at(m, -0.24, 0.34, 0.02); rz(b, -0.18); rx(b, -0.35 - u * 0.5 - S(w) * 0.4 * mv); p.p('pm_ruka', sc(b, -1, 1, 1), { tint: cloth }); if (lamp) p.p('pm_lampa', at(b, 0, -0.38, 0.08));
};
const RIG: Record<string, Rig> = {
  krysa: (p, f, m) => { const [u, r] = pose(f), w = f.walk * 6.5, mv = f.st === 1 ? 1 : 0.15; tr(m, 0, 0.29 + Math.abs(S(w)) * 0.05 * mv - u * 0.08 + r * 0.12, -u * 0.14 + r * 0.4); rx(m, -S(w) * 0.1 * mv - u * 0.2 + r * 0.35); p.p('krysa_telo', cp(m)); const h = at(m, 0, 0.06, 0.29); rx(h, u * 0.45 - r * 0.5 + S(w + 1) * 0.08 * mv); ry(h, S(p.T * 5 + f.id) * 0.1); p.p('krysa_hlava', h); const t = at(m, 0, 0.0, -0.32); ry(t, S(p.T * 7 + f.id) * 0.5); rx(t, 0.2); p.p('krysa_ocas', t); for (const [x, z, o] of [[-0.13, 0.17, 0], [0.13, 0.17, PI], [-0.14, -0.2, PI], [0.14, -0.2, 0]]) { const l = at(m, x, -0.06, z); rx(l, S(w + o) * 0.9 * mv + r * 0.7 * (z > 0 ? -1 : 1)); p.p('krysa_noha', l); } },
  permonik: gnome(false), lampar: gnome(true),
  zmetek: (p, f, m) => { const [u, r] = pose(f), w = f.walk * 3.4, mv = f.st === 1 ? 1 : 0.15; tr(m, 0, 0.43 + Math.abs(S(w)) * 0.05 * mv + u * 0.06 - r * 0.12, 0); rz(m, S(w) * 0.13 * mv); rx(m, 0.12 - u * 0.4 + r * 0.55); p.p('zm_telo', cp(m)); const h = at(m, 0.03, 0.6, 0.13); rx(h, u * 0.3 - r * 0.3); rz(h, S(p.T * 1.7 + f.id) * 0.1); p.p('zm_hlava', h); for (const s of [-1, 1]) { const l = at(m, s * 0.17, -0.02, 0); rx(l, S(w + (s > 0 ? PI : 0)) * 0.55 * mv); p.p('zm_noha', l); const a = at(m, s * 0.33, 0.44, 0.02); rz(a, s * (0.28 - u * 0.1)); rx(a, -0.2 - outCubic(u) * 2.5 + r * 1.9 * (f.st === 3 ? 0.4 : 1) - (f.st === 3 ? r * 1.7 : 0) + S(w + (s > 0 ? 0 : PI)) * 0.4 * mv); p.p('zm_ruka', sc(a, s * (s < 0 ? 1.16 : 0.92), s < 0 ? 1.16 : 0.92, s < 0 ? 1.16 : 0.92)); } },
  chrlic: (p, f, m) => { const [u, r] = pose(f), t = p.T * 9 + f.id, fl = S(t); tr(m, 0, 1.28 + S(p.T * 2.2 + f.id) * 0.12 - fl * 0.07, 0); rx(m, 0.3 - u * 0.45 + r * 0.4); p.p('ch_telo', cp(m)); const h = at(m, 0, 0.42, 0.2); rx(h, -0.25 - u * 0.4 + r * 0.5); p.p('ch_hlava', h); for (const s of [-1, 1]) { const a = at(m, s * 0.14, 0.26, -0.06); ry(a, s * 0.25); rz(a, s * (0.12 + fl * 0.62)); p.p('ch_kridlo', sc(a, s, 1, 1)); const l = at(m, s * 0.13, -0.1, 0.02); rx(l, 0.6 + S(t * 0.5 + s) * 0.15); p.p('ch_noha', l); } },
  kolecko: (p, f, m) => { const [u] = pose(f), rush = f.st === 4, k = f.stun > 0 ? 1 : 0; tr(m, 0, 0.55, 0); if (k) { rz(m, S(p.T * 16) * 0.22); } else rz(m, S(f.walk * 2) * 0.06); if (f.st === 2) tr(m, S(p.T * 60) * 0.015, 0, -u * 0.25); const q = cp(m); rx(q, f.walk / 0.55 + (f.st === 2 ? -p.T * 22 * u : 0)); p.p('ko_kolo', q, { crack: 0 }); const e = cp(m); rx(e, S(p.T * 3 + f.id) * 0.1); p.p('ko_oko', e); const open = rush ? 1 : u; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const b = at(m, s * 0.2, 0, 0); rx(b, p.T * (rush ? 26 : 3) + i * PI); p.p('ko_noz', sc(b, s * lerp(0.5, 1.5, open), 1, lerp(0.8, 1.4, open))); } },
  hnizdo: (p, f, m) => { sc(m, 1 + S(p.T * 2.4) * 0.015 + f.flash * 0.04, 1 - f.flash * 0.07 + S(p.T * 2.4 + 1) * 0.03, 1 + f.flash * 0.04); p.p('hnizdo', m); },
  smrtka: (p, f, m, _u, w) => { const n = f.n, t = f.lost, T = p.T; const wd = f.st === 2 ? clamp(t / 0.8, 0, 1) : 0, bk = f.st === 3 ? clamp(1 - f.t / 0.55, 0, 1) : 0; let gone = 0; if (n === 6 && t < 0.45) gone = smooth(0, 0.4, t); else if (n === 6 && t < 0.75) gone = 1 - smooth(0.45, 0.7, t); if (gone > 0.96) return; tr(m, 0, 1.78 + S(T * 1.7) * 0.1 - gone * 1.4, 0); sc(m, 1.18 * (1 - gone * 0.7), 1.18, 1.18 * (1 - gone * 0.7)); rx(m, 0.08 + (n === 1 || n === 6 ? wd * -0.2 + bk * 0.35 : 0)); const mad = f.hop ? 1 : 0;
    const R = cp(m); rx(R, 0.1 + S(T * 1.3) * 0.03); ry(R, S(T * 0.7) * 0.1); p.p('sm_roucho', R); const c = at(m, 0, 0.38, 0); ry(c, n === 1 || n === 6 ? -wd * 0.8 + bk * 1.2 : 0); p.p('sm_hrud', c); const h = at(c, 0, 0.52, 0.03); rx(h, 0.05 + (n === 2 ? -wd * 0.4 : 0)); ry(h, S(T * 0.9) * 0.15); p.p('sm_lebka', h);
    const cl = at(c, 0, 0.72, -0.34); rz(cl, T * 0.12 * (1 + mad * 3)); p.p('sm_cifernik', cl); for (const [s, l] of [[1, 1], [-0.31, 0.72]]) { const e = at(c, 0, 0.72, -0.28); rz(e, -T * s * (n === 5 ? 9 : 1.1 + mad)); p.p('sm_rucicka', sc(e, l)); }
    const arm = (s: number, a1: number, a2: number, out: number): Mx => { const u = at(c, s * 0.4, 0.44, 0); rz(u, s * out); rx(u, a1); p.p('sm_paze', cp(u)); const l = at(u, 0, -0.5, 0); rx(l, a2); p.p('sm_predlokti', sc(cp(l), s, 1, 1)); return at(l, 0, -0.56, 0.04); };
    const sweep = n === 1 || (n === 6 && t > 0.7), ra = sweep ? -0.6 - wd * 1.5 + bk * 1.2 : n === 5 ? -1.5 : -0.75, hr = arm(1, ra, -0.7 + (sweep ? wd * 0.3 : 0), 0.35 + (sweep ? wd * 0.5 : 0)); rx(hr, 1.2 + (sweep ? wd * 0.5 - bk * 0.8 : 0)); ry(hr, sweep ? 0.6 + bk * 2.2 : 0.4); p.p('sm_kosa', hr); const la = n === 3 ? -2.4 : n === 2 ? -2.7 + S(t * 9) * 0.35 : n === 4 ? -1.5 : -0.9, hl = arm(-1, la, n === 3 ? -0.2 : -0.9, 0.3); rx(hl, -la + 0.9); if (n === 3) rz(hl, smooth(0.35, 0.75, t) * PI); p.p('sm_hodiny', tr(hl, 0, 0.12, 0.08)); void w; },
};
export const RIGS = RIG;
/** Places one creature, with its colours for burning, frost and blows. */
export function drawFoe(p: Pen, f: Foe, w: World, al: number, take?: { k: number; m: Mx; o: Put }[], own?: Put): void {
  const x = lerp(f.px, f.x, al), z = lerp(f.py, f.y, al), a = mixAng(f.pa, f.a, al), m = mk(x, 0, z); let y = 0; if (f.st === 0) y = -(1 - outCubic(clamp(f.t / 0.55, 0, 1))) * f.d.h * f.size * 1.1; tr(m, 0, y, 0); ry(m, PI / 2 - a); sc(m, f.size); const fr = f.ice > 0, sl = f.slowT > 0, bu = f.burnT > 0; p.o = { flash: f.flash * f.flash * 0.6, tint: fr ? 0x9fdcff : sl ? 0xc4dcff : bu ? 0xffc9a0 : f.poison > 0 ? 0xc8ffb0 : f.el ? 0xffd9c4 : 0xffffff, glow: fr ? 0x8fdcff : bu ? 0xff6a20 : f.el ? 0xff3a20 : 0xff7030, crack: fr ? 0.5 : bu ? 0.8 : f.el ? 0.55 : 0 }; if (own) p.o = own; p.take = take ?? null; const r = RIG[f.k]; if (r) r(p, f, m, 0, w); p.take = null;
}
