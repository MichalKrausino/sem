// Small pictures of things, taken from their real shapes.
import { FOES, MATS, MI, REGIONS, type Mission } from '../sim/defs.js';
import { BASES, SETS } from '../sim/items.js';
import type { Foe } from '../sim/foes.js';
import type { World } from '../sim/world.js';
import { meshOf } from '../gfx/skins.js';
import { mk, rx, ry, rz, sc, tr, type Mx, type Put } from '../gfx/batch.js';
import type { Bit, Portraits } from '../gfx/portrait.js';
import { Pen, drawFoe } from '../gfx/rigs.js';

const RIM: [number, number, number][] = [[0.34, 0.4, 0.55], [0.18, 0.5, 1.1], [0.62, 0.3, 1.15], [1.2, 0.68, 0.14], [1.25, 0.35, 0.75]];
/** Scrolls differ by the colour of what they do. */
const SEMC: Record<string, number> = { hlina: 0xff9a4a, kruh: 0x9fb4ff, zvon: 0xffd070, dopad: 0xff7a3c, vyhen: 0xff6a20, vir: 0xc08cff, zaval: 0xb8a890, permonici: 0x7fd0ff, emet: 0xffe08a, zrcadlo: 0xd8b8ff };
export const semColor = (id: string): number => SEMC[id] ?? 0xff9a4a;
export function thing(P: Portraits, k: string, r: number): string {
  const b = BASES[k]; if (!b) return ''; return P.take(`vec:${k}:${r}`, () => {
    const o: Bit[] = [], set = b.set ? SETS[b.set] : null, glow = set?.heart ?? b.heart ?? 0xff8a3c, crack = [0, 0.1, 0.28, 0.5, 0.8][r], clay = k.endsWith('_hlina'), put: Put = clay ? { tint: 0xb39a7e, glow: 0xff8a3c, crack: 0.35, rough: 0.9 } : { tint: 0xffffff, glow, crack, metal: 1, rough: 0.35 };
    if (b.slot === 'sem') { const m = mk(); ry(m, 0.5); rz(m, -0.5); o.push({ k: 'sem', m, o: { glow: semColor(b.abil ?? 'hlina') } }); return o; }
    if (b.slot === 'srdce') { const m = mk(); ry(m, 0.4); const s = mk(); ry(s, 0.4); sc(s, 0.62); o.push({ k: 'srdce_ram', m, o: { tint: clay ? 0x8a6a4c : set?.c ?? 0xb8864a, metal: clay ? 0 : 1, own: true, rough: 0.35 } }, { k: 'srdce', m: s, o: { glow } }); return o; }
    const m = mk(); if (b.slot === 'hlava') ry(m, -0.42); else if (b.slot === 'trup') ry(m, -0.35); else if (b.slot === 'pesti') { rz(m, 0.12); ry(m, -0.75); rx(m, -0.72); } else ry(m, -0.95); o.push({ k: meshOf(k), m, o: put }); if (b.slot === 'trup') { const h = mk(m[3], m[7], m[11]); ry(h, -0.35); tr(h, 0, 0.1, 0.19); sc(h, 0.26); o.push({ k: 'srdce', m: h, o: { glow } }); } return o;
  }, RIM[r] ?? RIM[0]);
}
/** A creature as it stands and waits. */
export function beast(P: Portraits, k: string): string {
  const D = FOES[k]; if (!D) return ''; return P.take('tvor:' + k, () => {
    const T: { k: number; m: Mx; o: Put }[] = [], pen = new Pen(null as never, P.A), f = { id: 3, k, d: D, x: 0, y: 0, px: 0, py: 0, a: Math.PI / 2 - 0.45, pa: Math.PI / 2 - 0.45, size: 1, st: 1, t: 1, walk: 0.35, flash: 0, slowT: 0, ice: 0, burnT: 0, poison: 0, el: 0, r: D.r, n: D.tr === 'socha' ? 1 : 0, lost: 0, hop: 0, stun: 0, hp: 1, mhp: 1, z: 0, fade: 0, cd: 9, side: 1 } as unknown as Foe; pen.T = 1.3; drawFoe(pen, f, {} as World, 1, T); const N = P.A.shapes; return T.filter(e => e.k >= 0).map(e => ({ k: N[e.k].name, m: e.m, o: e.o }));
  }, [0.5, 0.42, 0.75], k === 'smrtka' ? 0.86 : 1);
}
/** What the mission is about. */
export function emblem(P: Portraits, m: Mission): string {
  const G = REGIONS[m.region]; if (m.kind === 'lov') return beast(P, G.boss); return P.take(`mise:${m.kind}:${m.region}`, () => { const o: Bit[] = [], a = mk(); ry(a, 0.4); if (m.kind === 'hnizda') { o.push({ k: P.A.part('hn_' + G.id) >= 0 ? 'hn_' + G.id : 'hnizdo', m: a, o: {} }); return o; } if (m.kind === 'obrana') { ry(a, -0.75); o.push({ k: 'pec', m: a, o: {} }); return o; } const M = MATS[MI[G.metal]]; o.push({ k: 'zila', m: a, o: {} }); for (let i = 0; i < 6; i++) { const q = i * 2.4 + 0.5, r = 0.14 + 0.5 * ((i * 0.618) % 1), e = mk(Math.cos(q) * r * 1.15, 0.93 - r * r * 1.35, Math.sin(q) * r * 1.05); ry(e, q * 3); rx(e, 0.6 * Math.cos(i)); rz(e, 0.6 * Math.sin(i * 2)); sc(e, 0.4 + 0.1 * ((i * 0.37) % 1)); o.push({ k: M.mesh[i % M.mesh.length], m: e, o: { tint: M.c, glow: M.glow, own: true, metal: M.metal, rough: M.rough, crack: 0.3 } }); } return o; }, [0.6, 0.45, 0.3]);
}
