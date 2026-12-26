// From what he wears to how he looks.
import { BASES, SETS } from '../sim/items.js';
import type { Load } from '../sim/world.js';
export interface Wear { k: string; tint: number; metal: number; rough: number; crack: number; own?: boolean }
export interface Skin { head: Wear; torso: Wear; fist: Wear; foot: Wear; heart: number; /** rarity of the best thing, for the shine around him */ r: number; c: number }
const RC = [0, 0x4ba6ff, 0xb469ff, 0xffb02e, 0xff6fb0];
const clay = (k: string, tint: number): Wear => ({ k, tint, metal: 0, rough: 0.9, crack: 1 });
export const CLAY: Skin = { head: clay('hlava_hlina', 0xa98a6a), torso: clay('trup_hlina', 0x9c7f62), fist: clay('pest_hlina', 0xa98a6a), foot: clay('noha_hlina', 0x927658), heart: 0xff8a3c, r: 0, c: 0 };
/** Cloth, fur and skin crack less than metal and stone. */
const SOFT = new Set(['vodnik', 'vlk', 'garda', 'hlubina', 'cisar']);
const P: Record<string, string> = { hlava: 'hlava', trup: 'trup', pesti: 'pest', nohy: 'noha' };
/** Shape of one item, for the body and for its picture. */
export const meshOf = (id: string): string => { const b = BASES[id]; return b.mesh ?? (b.set ? `${P[b.slot] ?? b.slot}_${b.set}` : `${P[b.slot] ?? b.slot}_hlina`); };
export function skinOf(L: Load): Skin {
  const s: Skin = { ...CLAY }, one = (id: string | undefined, r: number, old: Wear): Wear => { const b = id ? BASES[id] : null; const glass = b && (b.set === 'zrcadlo' || b.mesh === 'hlava_maska'); return !b || (!b.set && !b.mesh) ? old : { k: meshOf(b.id), tint: 0xffffff, metal: 1, rough: glass ? 0.07 : 0.35, own: glass || undefined, crack: [0, 0.12, 0.3, 0.55, 0.85][r] * (b.set && SOFT.has(b.set) ? 0.4 : 1) }; };
  const W = L.look ?? {}; s.head = one(W.hlava?.[0], W.hlava?.[1] ?? 0, s.head); s.torso = one(W.trup?.[0], W.trup?.[1] ?? 0, s.torso); s.fist = one(W.pesti?.[0], W.pesti?.[1] ?? 0, s.fist); s.foot = one(W.nohy?.[0], W.nohy?.[1] ?? 0, s.foot); const h = W.srdce ? BASES[W.srdce[0]] : null; if (h?.heart) s.heart = h.heart; const top = Math.max(0, ...Object.values(W).map(q => q?.[1] ?? 0)); s.r = top; s.c = RC[top]; void SETS; return s;
}
