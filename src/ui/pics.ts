// Small pictures of things, taken from their real shapes.
import { FOES, MATS, MI, REGIONS, type Mission } from '../sim/defs.js';
import { file } from '../core/soubor.js';
import { BASES, SETS } from '../sim/items.js';
import type { Foe } from '../sim/foes.js';
import type { World } from '../sim/world.js';
import { meshOf, tail } from '../gfx/skins.js';
import { mk, rx, ry, rz, sc, tr, type Mx, type Put } from '../gfx/batch.js';
import type { Bit, Portraits } from '../gfx/portrait.js';
import { Pen, drawFoe } from '../gfx/rigs.js';
import { CAT, LOOK } from '../gfx/looks.js';

const RIM: [number, number, number][] = [[0.34, 0.4, 0.55], [0.18, 0.5, 1.1], [0.62, 0.3, 1.15], [1.2, 0.68, 0.14], [1.25, 0.35, 0.75]];
/** Scrolls differ by the colour of what they do. */
const SEMC: Record<string, number> = { hlina: 0xff9a4a, kruh: 0x9fb4ff, zvon: 0xffd070, dopad: 0xff7a3c, vyhen: 0xff6a20, vir: 0xc08cff, zaval: 0xb8a890, permonici: 0x7fd0ff, emet: 0xffe08a, zrcadlo: 0xd8b8ff, prach: 0xe0c49a, magnet: 0x7fb0ff, koreny: 0x8ad860, vez: 0xc8ccd8, trny: 0xb0d060, pramen: 0x4fe6c8, ohnivak: 0xff7a30, konec: 0x9dff4a };
export const semColor = (id: string): number => SEMC[id] ?? 0xff9a4a;
const PLACE = ['hlava', 'trup', 'pesti', 'nohy', 'srdce'], mix = (a: number, b: number, k: number): number => [16, 8, 0].reduce((o, s) => o | (Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k) << s), 0);
/** Puts a thing into a picture on the page. The five pieces of a set share one strip. */
export function show(im: HTMLImageElement, P: Portraits, k: string, r: number): void { const b = BASES[k], q = b?.set ? `sada-${b.set}${b.t}` : ''; if (q && P.A.pics.has(q)) { im.src = file(`o_${q}.webp`); im.style.objectFit = 'cover'; im.style.aspectRatio = '1'; im.style.objectPosition = `${PLACE.indexOf(b.slot) * 25}% 0`; } else { im.src = thing(P, k, r); im.style.objectFit = im.style.objectPosition = im.style.aspectRatio = ''; } }
export function thing(P: Portraits, k: string, r: number): string {
  const b = BASES[k]; if (!b) return ''; return P.take(`vec:${k}:${r}`, () => {
    const o: Bit[] = [], set = b.set ? SETS[b.set] : null, glow = set?.heart ?? b.heart ?? 0xff8a3c, crack = [0, 0.1, 0.28, 0.5, 0.8][r], clay = k.endsWith('_hlina'), put: Put = clay ? { tint: 0xb39a7e, glow: 0xff8a3c, crack: 0.35, rough: 0.9 } : { tint: 0xffffff, glow, crack, metal: 1, rough: 0.35 };
    if (b.slot === 'sem') { const m = mk(); ry(m, 0.5); rz(m, -0.5); o.push({ k: 'sem', m, o: { glow: semColor(b.abil ?? 'hlina') } }); return o; }
    if (b.slot === 'srdce') { const m = mk(); ry(m, 0.4); const s = mk(); ry(s, 0.4); sc(s, 0.62); const t = b.t ?? 2, c = set?.c ?? 0xb8864a; o.push({ k: 'srdce_ram' + tail(t), m, o: { tint: clay ? 0x8a6a4c : t === 1 ? mix(0xd8ccb8, c, 0.25) : t === 3 ? mix(c, 0xffe6b0, 0.4) : t === 4 ? mix(c, 0xffffff, 0.55) : c, metal: clay ? 0 : 1, own: true, rough: 0.35 } }, { k: 'srdce', m: s, o: { glow } }); return o; }
    if (b.slot === 'druh') return figure(P, LOOK[b.pal ?? 'kocour'].k, LOOK[b.pal ?? 'kocour'].o); if (b.slot === 'pojivo') return bowl(k); if (b.set === 'zrcadlo' || b.mesh === 'hlava_maska') Object.assign(put, { own: true, rough: 0.07 });
    const m = mk(); if (b.slot === 'hlava') ry(m, -0.42); else if (b.slot === 'trup') ry(m, -0.35); else if (b.slot === 'pesti') { rz(m, 0.12); ry(m, -0.75); rx(m, -0.72); } else ry(m, -0.95); o.push({ k: meshOf(k), m, o: put }); if (b.slot === 'trup') { const h = mk(m[3], m[7], m[11]); ry(h, -0.35); tr(h, 0, 0.1, 0.19); sc(h, 0.26); o.push({ k: 'srdce', m: h, o: { glow } }); /* armour of the body comes with its shoulders */ if (b.set) for (const e of [-1, 1]) { const q = mk(); ry(q, -0.35); tr(q, e * 0.4, 0.27, 0); sc(q, e * 0.88, 0.88, 0.88); o.push({ k: `rameno_${b.set}${tail(b.t)}`, m: q, o: put }); } } return o;
  }, RIM[r] ?? RIM[0]);
}
/** A bowl with what holds the pieces together. */
const BOWL: Record<string, [string, number, Put, number?][]> = {
  poj_hlina: [['hrouda', 0.95, { tint: 0xb39a7e, own: true, rough: 0.95 }]], poj_magnet: [['slitek', 0.85, { tint: 0x5a6478, own: true, metal: 1, rough: 0.4, glow: 0x7fb0ff, crack: 0.6 }], ['nuget', 0.5, { tint: 0x8a93a6, own: true, metal: 1, rough: 0.4 }]], poj_led: [['krystal', 0.95, { tint: 0xbfe8ff, glow: 0x8fdcff, own: true, rough: 0.08 }], ['krystal', 0.6, { tint: 0xd8f2ff, glow: 0x8fdcff, own: true, rough: 0.08 }]], poj_popel: [['hrouda', 0.85, { tint: 0x6a6e78, own: true, rough: 0.95, glow: 0x66d9ff, crack: 0.8 }], ['srdce', 0.3, { glow: 0x66d9ff }]], poj_pryskyrice: [['drahokam', 0.8, { tint: 0xffa52e, glow: 0xffb040, own: true, rough: 0.06 }], ['drahokam', 0.5, { tint: 0xffbe4a, glow: 0xffb040, own: true, rough: 0.06 }]], poj_koren: [['kr_osten', 0.75, {}], ['parez', 0.34, {}]], poj_prach: [['naloz', 1.7, {}], ['kus3', 0.42, { tint: 0x2b2726, own: true, rough: 0.7 }]], poj_zvon: [['zvon', 0.44, {}]], poj_rtut: [['kp_telo', 1.15, { tint: 0xd4e0f0, own: true, metal: 1, rough: 0.04 }]], poj_krevel: [['drahokam', 0.8, { tint: 0xa01424, glow: 0xff2f40, own: true, rough: 0.12, metal: 0.4 }], ['kus1', 0.5, { tint: 0x6a1a1c, own: true, rough: 0.5, metal: 0.6 }]], poj_sklo: [['drahokam', 0.75, { tint: 0x6fc03a, glow: 0x9dff4a, own: true, rough: 0.08 }], ['tr_strep', 0.55, { tint: 0x8fe04e, glow: 0x9dff4a, own: true, rough: 0.08 }]], u_poklicka: [['tr_poklicka', 0.95, {}], ['srdce', 0.26, { glow: 0x4dffc8 }]], u_mandragora: [['mandragora', 0.85, { glow: 0xffd27a }]],
};
function bowl(k: string): Bit[] { const o: Bit[] = []; const m = mk(0, 0, 0); ry(m, 0.4); o.push({ k: 'miska', m, o: {} }); (BOWL[k] ?? BOWL.poj_hlina).forEach(([n, s, put], i) => { const base = n === 'naloz' || n === 'mandragora' || n === 'zvon' || n === 'parez' || n === 'kr_osten', e = mk(i ? 0.3 : -0.03, base ? -0.08 : 0.26 - i * 0.04, i ? 0.24 : 0); ry(e, 0.5 + i * 1.9); if (!base) { rx(e, 0.25 + i * 0.5); rz(e, 0.2 - i * 0.6); } sc(e, s); o.push({ k: n, m: e, o: put }); }); return o; }
/** One creature as a list of parts. */
function figure(P: Portraits, k: string, own?: Put): Bit[] {
  const D = FOES[k] ?? CAT, T: { k: number; m: Mx; o: Put }[] = [], pen = new Pen(null as never, P.A), f = { id: 3, k, d: D, x: 0, y: 0, px: 0, py: 0, a: Math.PI / 2 - 0.45, pa: Math.PI / 2 - 0.45, size: 1, st: 1, t: 1, walk: 0.35, flash: 0, slowT: 0, ice: 0, burnT: 0, poison: 0, el: 0, r: D.r, n: D.tr === 'socha' ? 1 : 0, lost: 0, hop: 0, stun: 0, hp: 1, mhp: 1, z: 0, fade: 0, cd: 9, side: 1 } as unknown as Foe; pen.T = 1.3; drawFoe(pen, f, {} as World, 1, T, own); const N = P.A.shapes; return T.filter(e => e.k >= 0).map(e => ({ k: N[e.k].name, m: e.m, o: e.o }));
}
/** A creature as it stands and waits. */
export function beast(P: Portraits, k: string): string { return FOES[k] ? P.take('tvor:' + k, () => figure(P, k), [0.5, 0.42, 0.75], k === 'smrtka' ? 0.86 : 1) : ''; }
/** What the mission is about. */
export function emblem(P: Portraits, m: Mission): string {
  const G = REGIONS[m.region]; if (m.kind === 'lov') return beast(P, G.boss); return P.take(`mise:${m.kind}:${m.region}`, () => { const o: Bit[] = [], a = mk(); ry(a, 0.4); if (m.kind === 'vozik') { ry(a, 0.5); o.push({ k: 'vuz', m: a, o: { glow: 0xffb060 } }); return o; } if (m.kind === 'straz') { const k = G.foes.map(f => f[0]).filter(f => FOES[f].cost >= 2).pop() ?? G.foes[0][0]; return figure(P, k, { tint: 0xffd9c4, glow: 0xff3a20, crack: 0.55 }); } if (m.kind === 'propast') { o.push({ k: 'vltavin_k', m: a, o: { glow: 0x9dff4a } }); const e = mk(0.62, 0, 0.3); sc(e, 0.8); o.push({ k: 'meteorit', m: e, o: { glow: 0x9dff4a, crack: 1 } }); return o; } if (m.kind === 'hnizda') { o.push({ k: P.A.part('hn_' + G.id) >= 0 ? 'hn_' + G.id : 'hnizdo', m: a, o: {} }); return o; } if (m.kind === 'obrana') { ry(a, -0.75); o.push({ k: 'pec', m: a, o: {} }); return o; } const M = MATS[MI[G.metal]]; o.push({ k: 'zila', m: a, o: {} }); for (let i = 0; i < 6; i++) { const q = i * 2.4 + 0.5, r = 0.14 + 0.5 * ((i * 0.618) % 1), e = mk(Math.cos(q) * r * 1.15, 0.93 - r * r * 1.35, Math.sin(q) * r * 1.05); ry(e, q * 3); rx(e, 0.6 * Math.cos(i)); rz(e, 0.6 * Math.sin(i * 2)); sc(e, 0.4 + 0.1 * ((i * 0.37) % 1)); o.push({ k: M.mesh[i % M.mesh.length], m: e, o: { tint: M.c, glow: M.glow, own: true, metal: M.metal, rough: M.rough, crack: 0.3 } }); } return o; }, [0.6, 0.45, 0.3]);
}
