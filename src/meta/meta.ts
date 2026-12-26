// Life between missions: the workshop, its costs, what a mission offers and what the golem brings home. Only rules, no pictures.
import { Rng, clamp, hash } from '../core/math.js';
import { ABYSS, FOES, MATS, MI, MODS, REGIONS, WORDS, type MisKind, type Mission, type Rar } from '../sim/defs.js';
import { ZNAKY, type Znak } from '../sim/znaky.js';
import { BASES, LOOSE, REG_MYTH, REG_SET, REG_SETS, SETS, SLOTS, dropTable, gemChance, lvCap, missionLuck, loadout, odds, power, roll, rollRar, type Item, type SlotId } from '../sim/items.js';
import type { Load, Stats, World } from '../sim/world.js';

export type Cost = [number, number][];
export interface Save {
  v: 2; mats: number[]; items: Item[]; nid: number; /** what he wears, by slot */ on: number[]; /** levels of the workshop */ up: Record<string, number>; /** deepest hour he may enter */ hour: number; /** regions open */ reg: number; /** finished missions since the last hunt, by region */ done: number[]; slain: number[]; /** offers by region */ off: Mission[][]; at: { reg: number; hour: number };
  pity: { e: number; l: number }; crafts: number; runs: number; wins: number; kills: number; best: number; time: number; floors: number; topHour: number; /** finished in the last open hour */ hw: number; /** seconds per floor, measured on him */ pace: number; seen: string[]; foes: Record<string, number>; words: string[]; found: Record<string, number>; quests: { id: string; have: number }[]; qdone: string[]; mine: number; /** idle miners: last visit */ last: number; day: string; /** offers changed today */ rr: { day: string; n: number }; ban: string[]; word: string; fresh: number[]; /** what he has done, for the signs */ deeds: Record<string, number>; /** signs carved into him now, and those he has already looked at */ zn: string[]; znseen: string[]; /** set he goes after: his way of playing */ styl: string; /** things that may not be melted */ lock: number[]; /** how the bag is ordered */ sort: string; /** which content the record knows */ sv: number; /** how deep he got in the abyss */ deep: number; set: { music: number; sound: number; /** heard even when the phone is set to silent */ loud: boolean; nums: boolean; left: boolean; fps: boolean; /** distance of the camera, 0 near to 2 far */ cam: number };
}
export const NREG = 7;
/** Earliest hour of each region. */
export const BASEH = [1, 2, 4, 6, 9, 12, 15];
/** How many finished missions in the last open hour let the clock strike again; long ones and hunts count twice. */
export const hourNeed = (h: number): number => (h < 3 ? 1 : h < 5 ? 2 : h < 8 ? 3 : h < 12 ? 4 : h < 16 ? 5 : h < 21 ? 6 : h < 26 ? 8 : 10), weight = (m: Mission): number => (m.kind === 'lov' || m.floors >= 8 ? 2 : 1);
export const hourName = (h: number): string => (h <= 24 ? `${h}. hodina` : `${Math.ceil(h / 24)}. den, ${((h - 1) % 24) + 1}. hodina`);
export function fresh(): Save { const s: Save = { v: 2, mats: MATS.map(() => 0), items: [], nid: 1, on: SLOTS.map(() => 0), up: {}, hour: 1, reg: 1, done: Array(NREG).fill(0), slain: Array(NREG).fill(0), off: Array.from({ length: NREG }, () => []), at: { reg: 0, hour: 1 }, pity: { e: 0, l: 0 }, crafts: 0, runs: 0, wins: 0, kills: 0, best: 0, time: 0, floors: 0, topHour: 0, hw: 0, pace: 62, seen: [], foes: {}, words: [], found: {}, quests: [], qdone: [], mine: 0, last: 0, day: '', rr: { day: '', n: 0 }, ban: [], word: '', fresh: [], deeds: {}, zn: [], znseen: [], styl: '', lock: [], sort: 'sila', sv: 2, deep: 0, set: { music: 0.75, sound: 0.9, loud: false, nums: true, left: false, fps: false, cam: 1 } }; const R = new Rng(7); for (const [i, k] of SLOTS.entries()) { if (k === 'druh') continue; const it = roll(R, plain(k), 0, 1); it.a = []; it.id = s.nid++; s.items.push(it); s.on[i] = it.id; s.found[it.k] = 0; } return s; }
/** The clay piece of a slot. */
export const plain = (k: SlotId): string => (k === 'pojivo' ? 'poj_hlina' : `${k}_hlina`);
export const lvl = (s: Save, k: string): number => s.up[k] ?? 0;
export const item = (s: Save, id: number): Item | null => (id ? s.items.find(i => i.id === id) ?? null : null);
export const worn = (s: Save): (Item | null)[] => s.on.map(id => item(s, id));
export const wearing = (s: Save, i: Item): boolean => s.on.includes(i.id);
export const slotOf = (i: Item): SlotId => BASES[i.k].slot;

/* ───────────── the workshop ───────────── */
export interface Built { id: string; n: string; max: number; d: string; now: (l: number) => string; cost: (l: number) => Cost; need?: number }
const mc = (a: number, k: number, l: number): number => Math.round(a * k ** l), METALS = REGIONS.map(r => r.metal);
/** Higher levels ask for metals from further away. */
const met = (l: number, n: number): Cost => { const i = clamp(Math.floor(l / 2), 0, METALS.length - 1); return i ? [[MI[METALS[i - 1]], Math.round(n * 0.5)], [MI[METALS[i]], Math.round(n * 0.6)]] : [[MI.zelezo, n]]; };
const C = (l: number, n: number, k = 1.45, gem?: [string, number, number]): Cost => { const o = met(l, mc(n, k, l)); o.push([MI.kamen, mc(n * 0.42, 1.38, l)]); if (l > 1) o.push([MI.uhli, mc(n * 0.35, 1.4, l)]); if (gem && l >= gem[1]) o.push([MI[gem[0]], Math.round(gem[2] * (1 + 0.6 * (l - gem[1])))]); return o; };
const pct = (x: number): string => `${x.toLocaleString('cs', { maximumFractionDigits: 1 })}\u00a0%`;
export const BUILT: Record<string, Built> = Object.fromEntries(([
  { id: 'pec', n: 'Pec', max: 10, d: 'Čím žhavější pec, tím vzácnější kusy z ní vycházejí. Rudy ale spolyká víc.', now: l => `Epic a lepší z výroby: ${pct(odds(craftLuck(l)).slice(2).reduce((a, b) => a + b, 0) * 100)}`, cost: l => C(l, 45, 1.5, ['granat', 3, 3]) },
  { id: 'kovadlina', n: 'Kovadlina', max: 9, d: 'Na lepší kovadlině vykováš výbavu na vyšší úroveň.', now: l => `Výbava nejvýš na ${10 + 5 * l}. úroveň`, cost: l => C(l, 50, 1.5, ['granat', 2, 4]) },
  { id: 'skriptorium', n: 'Skriptorium', max: 8, d: 'Písař vyrývá do tvé hlíny znaky a připravuje slova do šému.', now: l => [l ? `Místo na znaky: ${2 + l}` : '', `slova můžeš vyměnit ${1 + rer(l)}×`, l >= 2 ? 'začínáš s jedním slovem' : '', l >= 4 ? 'vybíráš ze čtyř' : '', l >= 6 ? 'začínáš se dvěma slovy' : ''].filter(Boolean).join(', '), cost: l => C(l, 40, 1.55, ['granat', 2, 3]) },
  { id: 'permonici', n: 'Permoníci', max: 10, d: 'Kopou, i když nehraješ. Rudu ti nechají ve vozíku.', now: l => (l ? `${mineRate(l)} rudy za hodinu, vozík na ${mineCap(l)} hodin` : 'Zatím nikdo nekope'), cost: l => C(l, 40, 1.42) },
  { id: 'alembik', n: 'Alembik', max: 6, d: 'Mění obyčejné kovy ve vzácnější. Čím lepší sklo, tím méně se ztratí.', now: l => (l ? `Za ${swapIn(l)} kovů dostaneš 10 jiných` : 'Zatím stojí studený'), cost: l => C(l, 60, 1.6, ['granat', 1, 4]) },
  { id: 'orloj', n: 'Orloj', max: 6, d: 'Seřízený orloj ti ukáže lepší výpravy.', now: l => `Kořist z výprav +${6 * l}\u00a0%${l >= 2 ? `, nabídku výprav vyměníš ${swapsADay(l)}× denně` : ''}${l >= 4 ? ', víc zvláštních výprav' : ''}`, cost: l => C(l, 55, 1.6, ['granat', 1, 4]) },
] as Built[]).map(b => [b.id, b]));
export const craftLuck = (l: number): number => 1 + 0.13 * l;
const rer = (l: number): number => (l >= 1 ? 1 : 0) + (l >= 3 ? 1 : 0) + (l >= 5 ? 1 : 0) + (l >= 7 ? 1 : 0) + (l >= 8 ? 1 : 0);
export const mineRate = (l: number): number => Math.round(5 + 4.5 * l + 0.8 * l * l), mineCap = (l: number): number => 6 + l;
/** How many times a day the clock shows other missions. */
export const swapsADay = (l: number): number => (l >= 5 ? 3 : l >= 3 ? 2 : l >= 2 ? 1 : 0);
export const swapsLeft = (s: Save, day: string): number => swapsADay(lvl(s, 'orloj')) - (s.rr.day === day ? s.rr.n : 0);
export function swapOffers(s: Save, reg: number, day: string, R: Rng): boolean { if (swapsLeft(s, day) <= 0) return false; s.rr = { day, n: (s.rr.day === day ? s.rr.n : 0) + 1 }; s.off[reg] = []; offers(s, reg, R); return true; }
export const swapIn = (l: number): number => 40 - 4 * l;
export const maxLv = (s: Save): number => 10 + 5 * lvl(s, 'kovadlina');
/** Permanent growth of the body in the clay pit. */
export interface Clay { id: string; n: string; max: number; k: keyof Stats; v: number; t: (v: number) => string }
export const CLAYS: Clay[] = [
  { id: 'c_telo', n: 'Kusů těla', max: 10, k: 'cap', v: 1, t: v => `+${v}` }, { id: 'c_sila', n: 'Poškození', max: 20, k: 'dmg', v: 0.03, t: v => `+${pct(v * 100)}` }, { id: 'c_pevnost', n: 'Odolnost', max: 20, k: 'tough', v: 0.04, t: v => `+${pct(v * 100)}` }, { id: 'c_rozpad', n: 'Čekání na rozpad', max: 12, k: 'bcd', v: -0.02, t: v => `−${pct(-v * 100)}` }, { id: 'c_ruda', n: 'Rudy z žil', max: 15, k: 'ore', v: 0.05, t: v => `+${pct(v * 100)}` }, { id: 'c_stesti', n: 'Štěstí', max: 12, k: 'luck', v: 0.04, t: v => `+${pct(v * 100)}` },
];
export const clayCost = (c: Clay, l: number): Cost => { const n = Math.round((c.max > 12 ? 14 : 22) * 1.24 ** l), o: Cost = [[MI.hlina, n], [MI.kamen, Math.round(n * 0.6)]]; if (l >= 3) o.push(...met(l - 1, Math.round(n * 0.8))); if (l >= 8) o.push([MI.granat, Math.round(2 + (l - 8) * 1.4)]); return o; };
export const perm = (s: Save): Partial<Record<keyof Stats, number>> => { const o: Partial<Record<keyof Stats, number>> = {}; for (const c of CLAYS) { const l = lvl(s, c.id); if (l) o[c.k] = (o[c.k] ?? 0) + c.v * l; } const col = Object.keys(s.found).length; if (col > 7) o.dmg = (o.dmg ?? 0) + bonusOf(col); return o; };
/** Every new thing he ever held makes him a little stronger; the first hundred more than the rest. */
export const bonusOf = (col: number): number => 0.004 * clamp(col - 7, 0, 100) + 0.0015 * Math.max(0, col - 107);
export const can = (s: Save, c: Cost): boolean => c.every(([m, n]) => s.mats[m] >= n);
export const pay = (s: Save, c: Cost): void => { for (const [m, n] of c) s.mats[m] -= n; };
export function build(s: Save, id: string): boolean { const b = BUILT[id], l = lvl(s, id); if (!b || l >= b.max || !can(s, b.cost(l))) return false; pay(s, b.cost(l)); s.up[id] = l + 1; if (id === 'permonici' && !l) s.last = Date.now(); quest(s, 'stavba', 1); return true; }
export function knead(s: Save, id: string): boolean { const c = CLAYS.find(q => q.id === id), l = lvl(s, id); if (!c || l >= c.max || !can(s, clayCost(c, l))) return false; pay(s, clayCost(c, l)); s.up[id] = l + 1; quest(s, 'hlina', 1); return true; }
/** What the miners have dug since the last visit. */
export function cart(s: Save, now: number): { h: number; full: boolean; n: Cost } { const l = lvl(s, 'permonici'); if (!l || !s.last) return { h: 0, full: false, n: [] }; const h = clamp((now - s.last) / 3.6e6, 0, mineCap(l)), t = Math.floor(mineRate(l) * h * (1 + 0.05 * (s.hour - 1))), m = MI[METALS[clamp(s.mine, 0, s.reg - 1)]]; return { h, full: h >= mineCap(l), n: t ? ([[m, Math.round(t * 0.55)], [MI.kamen, Math.round(t * 0.27)], [MI.uhli, Math.round(t * 0.18)]] as Cost).filter(q => q[1] > 0) : [] }; }
export function empty(s: Save, now: number): Cost { const c = cart(s, now); if (!c.n.length) return []; for (const [m, n] of c.n) s.mats[m] += n; s.last = now; return c.n; }
/** Alchemy: many of one metal for ten of another; garnets for moldavite, moldavite for the stone. */
export interface Swap { from: number; n: number; to: number; m: number }
export function swaps(s: Save, to: number): Swap[] { const l = lvl(s, 'alembik'); if (!l) return []; if (to === MI.kamen || to === MI.uhli) return METALS.slice(0, s.reg).map(m => ({ from: MI[m], n: 12 - l, to, m: to === MI.kamen ? 12 : 8 })); if (to === MI.vltavin) return l >= 3 ? [{ from: MI.granat, n: 16 - l, to, m: 1 }] : []; if (to === MI.lapis) return l >= 5 ? [{ from: MI.vltavin, n: 13 - l, to, m: 1 }] : []; if (to === MI.granat) return l >= 2 ? METALS.slice(0, s.reg).map(m => ({ from: MI[m], n: 110 - 8 * l, to, m: 1 })) : []; return METALS.slice(0, s.reg).filter(m => MI[m] !== to).map(m => ({ from: MI[m], n: swapIn(l), to, m: 10 })); }
export function swap(s: Save, q: Swap, k = 1): boolean { if (s.mats[q.from] < q.n * k) return false; s.mats[q.from] -= q.n * k; s.mats[q.to] += q.m * k; quest(s, 'promena', k); return true; }

/* ───────────── things ───────────── */
export const metalOf = (k: string): number => { const b = BASES[k]; return MI[METALS[b.region] ?? 'zelezo']; };
export const upCost = (i: Item, n = 1): Cost => { let a = 0, b = 0, c = 0; for (let l = i.lv; l < i.lv + n; l++) { a += 6 + 2.4 * l + 0.16 * l * l + 0.006 * l ** 3; b += 2 + 1.2 * l + 0.03 * l * l; c += 1 + 0.8 * l + 0.02 * l * l; } return [[metalOf(i.k), Math.round(a)], [MI.kamen, Math.round(b)], [MI.uhli, Math.round(c)]]; };
export const topLv = (s: Save, i: Item): number => Math.min(lvCap(i.r), maxLv(s));
export function levelUp(s: Save, i: Item, n = 1): number { let k = 0; while (k < n && i.lv < topLv(s, i) && can(s, upCost(i))) { pay(s, upCost(i)); i.lv++; k++; } if (k) quest(s, 'uroven', k); return k; }
export const rarCost = (i: Item): Cost => { const m = metalOf(i.k); return [[[m, 60], [MI.kamen, 30]], [[m, 240], [MI.granat, 30]], [[m, 900], [MI.granat, 90], [MI.vltavin, 28]], [[m, 2600], [MI.granat, 200], [MI.vltavin, 90], [MI.lapis, 50]], []][i.r] as Cost; };
/** Promotion keeps everything and adds one more property. */
export function promote(s: Save, i: Item, R: Rng): boolean { if (i.r >= 4 || !can(s, rarCost(i))) return false; pay(s, rarCost(i)); i.r = (i.r + 1) as Rar; const f = roll(R, i.k, i.r, 1); const n = f.a.find(a => !i.a.some(b => b[0] === a[0])); if (n) i.a.push(n); found(s, i); quest(s, 'povyseni', 1); if (i.r === 4) quest(s, 'mastery', 1); return true; }
export const reCost = (i: Item): Cost => [[metalOf(i.k), 20 + 20 * i.r], [MI.granat, 1 + 2 * i.r]];
export function reforge(s: Save, i: Item, at: number, R: Rng): boolean { if (!i.a[at] || !can(s, reCost(i))) return false; pay(s, reCost(i)); let g = 0, n: [string, number]; do n = R.pick(roll(R, i.k, 4, 1).a); while (i.a.some(a => a[0] === n[0]) && g++ < 40); i.a[at] = n; quest(s, 'prekovani', 1); return true; }
export const scrap = (i: Item): Cost => { const m = metalOf(i.k), back = upCost({ ...i, lv: 1 }, Math.max(0, i.lv - 1)), o: Cost = [[m, [12, 26, 50, 90, 150][i.r] + Math.round((back[0]?.[1] ?? 0) * 0.5)], [MI.kamen, [6, 10, 16, 24, 40][i.r] + Math.round((back[1]?.[1] ?? 0) * 0.5)]]; if (i.r >= 2) o.push([MI.granat, [0, 0, 2, 5, 8][i.r]]); if (i.r >= 3) o.push([MI.vltavin, i.r === 3 ? 2 : 5]); if (i.r === 4) o.push([MI.lapis, 2]); return o; };
export const locked = (s: Save, i: Item): boolean => s.lock.includes(i.id);
export function melt(s: Save, i: Item): Cost { if (wearing(s, i) || locked(s, i)) return []; const c = scrap(i); for (const [m, n] of c) s.mats[m] += n; s.items.splice(s.items.indexOf(i), 1); s.fresh = s.fresh.filter(q => q !== i.id); quest(s, 'taveni', 1); return c; }
export function wear(s: Save, i: Item): void { s.on[SLOTS.indexOf(slotOf(i))] = i.id; s.fresh = s.fresh.filter(q => q !== i.id); const L = loadout(worn(s)); quest(s, 'sada', Math.max(0, ...Object.values(L.sets)), true); }
const found = (s: Save, i: Item): void => { s.found[i.k] = Math.max(s.found[i.k] ?? 0, i.r); };
export function give(s: Save, i: Item): Item { i.id = s.nid++; s.items.push(i); s.fresh.push(i.id); found(s, i); quest(s, 'rarita', i.r, true); quest(s, 'druzi', owned(s, 'druh'), true); quest(s, 'pojiva', owned(s, 'pojivo') - 1, true); if (SETS[BASES[i.k].set ?? '']?.myth) quest(s, 'bajne', 1); return i; }
/** A hotter furnace makes better things and eats more. */
export const appetite = (l: number): number => 1 + 0.32 * l + 0.055 * l * l;
export const craftCost = (k: string, pec = 0): Cost => baseCost(k).map(([m, n]) => [m, MATS[m].tier <= 1 && !MATS[m].tr ? Math.round((n * appetite(pec)) / 5) * 5 : n] as [number, number]);
const baseCost = (k: string): Cost => { const m = metalOf(k), b = BASES[k], S = b.set ? SETS[b.set] : null; return S?.myth ? [[MI[S.tr!], 3], [m, 60], [MI.granat, 2]] : b.slot === 'sem' ? [[m, 40], [MI.kamen, 20], [MI.hlina, 15]] : b.slot === 'pojivo' ? [[m, 40], [MI.uhli, 25], [MI.hlina, 15]] : b.slot === 'druh' ? [[m, 45], [MI.hlina, 30], [MI.granat, 1]] : k.startsWith('x_') ? [[m, 35], [MI.kamen, 20], [MI.uhli, 10]] : [[m, 40], [MI.kamen, 15], [MI.uhli, 10]]; };
/** Pieces out of legends can be made once their lord was beaten, or once he holds the first trophy. */
export const mythOpen = (s: Save, set: string): boolean => { const S = SETS[set]; return !!S?.myth && ((s.slain[S.region] ?? 0) > 0 || s.mats[MI[S.tr!]] > 0 || Object.keys(s.found).some(k => BASES[k]?.set === set)); };
/** What can be made: sets of open regions; scrolls, binders and companions after the first one was found. */
export const makes = (s: Save, k: string): boolean => { const b = BASES[k]; if (!b || k.startsWith('u_') || k.endsWith('_hlina')) return false; if (b.set) return SETS[b.set].myth ? mythOpen(s, b.set) : b.region < s.reg; if (k.startsWith('x_')) return b.region < s.reg; return s.found[k] !== undefined; };
/** Best thing of this kind he owns. */
export const bestOf = (s: Save, k: string): Item | null => s.items.filter(i => i.k === k).sort((a, b) => power(b) - power(a) || b.r - a.r)[0] ?? null;
export const PIECES = ['hlava', 'trup', 'pesti', 'nohy', 'srdce'] as const;
/** How many pieces of a set he owns now. */
export const ownSet = (s: Save, id: string): number => PIECES.reduce((n, q) => n + (s.items.some(i => i.k === `${q}_${id}`) ? 1 : 0), 0);
/** Puts on everything he has of this set. Returns how many things changed. */
export function wearSet(s: Save, id: string): number { let n = 0; for (const q of PIECES) { const i = bestOf(s, `${q}_${id}`); if (i && !wearing(s, i)) { wear(s, i); n++; } } return n; }
export function craft(s: Save, k: string, R: Rng): Item | null { const c = craftCost(k, lvl(s, 'pec')); if (!makes(s, k) || !can(s, c)) return null; pay(s, c); s.crafts++; s.pity.e++; s.pity.l++; let r = rollRar(R, craftLuck(lvl(s, 'pec'))); if (s.pity.l >= 50) r = Math.max(r, 3) as Rar; else if (s.pity.e >= 12) r = Math.max(r, 2) as Rar; if (r >= 2) s.pity.e = 0; if (r >= 3) s.pity.l = 0; quest(s, 'vyroba', 1); return give(s, roll(R, k, r, 1)); }

/* ───────────── missions ───────────── */
export const lootK = (s: Save, m: Mission): number => (1 + 0.12 * (m.hour - 1)) * (1 + 0.06 * lvl(s, 'orloj')) * (1 + m.mods.reduce((a, k) => a + (MODS[k]?.loot ?? 0), 0));
export const FL = [3, 5, 8];
export const minutes = (s: Save, m: Mission): number => (m.kind === 'propast' ? Math.round((s.pace * 6) / 60) : Math.max(2, Math.round((s.pace * m.floors * (1 + 0.05 * (m.floors - 3))) / 60)));
const KINDS: MisKind[] = ['tezba', 'hnizda', 'obrana', 'vozik', 'straz'];
export function offer(s: Save, reg: number, i: number, R: Rng): Mission { const used = s.off[reg].map(m => m?.kind), All = KINDS.slice(0, s.runs < 3 ? 3 : 5), K = All.filter(k => !used.includes(k)), kind = R.pick(K.length ? K : All), h = s.at.hour, P = Object.values(MODS).filter(m => m.from <= h), mods: string[] = []; const n = R.chance(0.3 + 0.03 * h + (lvl(s, 'orloj') >= 4 ? 0.25 : 0)) ? (h > 6 && R.chance(0.35) ? 2 : 1) : 0; while (mods.length < n && P.length) { const j = R.int(P.length); mods.push(P[j].id); P.splice(j, 1); } return { region: reg, kind, floors: FL[i], hour: h, seed: 1 + R.int(1e9), mods, sets: spoils(s, reg, R, s.off[reg].flatMap(m => m?.sets ?? [])) }; }
/** Whose pieces a mission gives: the style he goes after comes often, the rest are sets of the place that no other offer has. */
export function spoils(s: Save, reg: number, R: Rng, used: string[] = []): string[] { const W = SETS[s.styl], mine = W && !W.myth && W.region <= reg ? W.id : '', L = REG_SETS[reg] ?? REG_SETS[0], F = L.filter(k => !used.includes(k) && k !== mine), P = F.length >= 2 ? F : L.filter(k => k !== mine), o: string[] = mine && R.chance(0.62) ? [mine] : []; while (o.length < 2 && P.length) { const j = R.int(P.length); o.push(P[j]); P.splice(j, 1); } return o; }
export function offers(s: Save, reg: number, R: Rng): Mission[] { const o = s.off[reg]; for (let i = 0; i < 3; i++) if (!o[i]) o[i] = offer(s, reg, i, R); for (const m of o) { m.myth = s.slain[reg] > 0; m.hour = Math.max(BASEH[reg], s.at.hour); m.mods = m.mods.filter(k => MODS[k]); if (!m.sets?.length || m.sets.some(k => !SETS[k])) m.sets = spoils(s, reg, R, o.flatMap(q => q?.sets ?? [])); } return o; }
/** The lord of the region can be hunted after three finished missions. */
export const HUNT = 3;
export const hunt = (s: Save, reg: number): Mission => ({ region: reg, kind: 'lov', floors: 4, hour: Math.max(BASEH[reg], s.at.hour), seed: 1 + Math.floor(hash(s.runs + 17, reg + 5) * 1e9), mods: [], sets: spoils(s, reg, new Rng(1 + Math.floor(hash(s.runs + 19, reg + 3) * 1e9))) });
export const huntReady = (s: Save, reg: number): boolean => s.done[reg] >= HUNT && !huntHour(s, reg);
/** The lord of the last open region sleeps until the clock comes far enough for the next one. */
export const huntHour = (s: Save, reg: number): number => (reg === s.reg - 1 && reg < NREG - 1 && s.hour < BASEH[reg + 1] ? BASEH[reg + 1] : 0);
/** The abyss opens after two lords; it starts at the hour he has reached. */
export const abyssOpen = (s: Save): boolean => s.slain.filter(n => n > 0).length >= 2;
export const abyss = (s: Save): Mission => ({ region: ABYSS, kind: 'propast', floors: 999, hour: Math.max(BASEH[2], s.at.hour), seed: 1 + Math.floor(hash(s.runs + 31, 77) * 1e9), mods: [], myth: true });
/** One special mission a day, the same for the whole day. */
export function daily(s: Save, day: string): Mission { let n = 0; for (const c of day) n = (n * 31 + c.charCodeAt(0)) >>> 0; const R = new Rng(n), reg = R.int(s.reg), bad = Object.values(MODS).filter(m => !m.good), a = R.int(bad.length), b = (a + 1 + R.int(bad.length - 1)) % bad.length; return { region: reg, kind: R.pick(KINDS), floors: 5, hour: Math.max(BASEH[reg], s.hour), seed: 1 + (n % 1e9), mods: [bad[a].id, bad[b].id] }; }

/** Everything the golem carries into a mission. */
export function pack(s: Save): Load { const L = loadout(worn(s), perm(s)), k = lvl(s, 'skriptorium'); L.clay = 14; L.rerolls = 1 + rer(k); L.cards = k >= 4 ? 4 : 3; L.start = (k >= 6 ? 2 : k >= 2 ? 1 : 0); L.word = s.word; L.ban = s.ban; L.znaky = carved(s); for (const z of L.znaky) L.uni.push('z_' + z); if (L.znaky.includes('zasoba')) L.rerolls += 2; return L; }

/* ───────────── signs ───────────── */
/** Room for signs: grows with the scribe and with every second lord beaten. */
export const znakRoom = (s: Save): number => { const l = lvl(s, 'skriptorium'); return l ? 2 + l + Math.floor(s.slain.filter(n => n > 0).length / 2) : 0; };
export const deed = (s: Save, z: Znak): number => Math.min(z.u[1], Math.floor(s.deeds[z.u[0]] ?? 0));
export const znakOpen = (s: Save, id: string): boolean => deed(s, ZNAKY[id]) >= ZNAKY[id].u[1];
export const znakUsed = (s: Save): number => carved(s).reduce((a, z) => a + ZNAKY[z].c, 0);
/** Only what is earned and fits. */
export function carved(s: Save): string[] { const o: string[] = []; let left = znakRoom(s), law = false; for (const z of s.zn) { const Z = ZNAKY[z]; if (!Z || o.includes(z) || !znakOpen(s, z) || Z.c > left || (Z.t === 'zakon' && law)) continue; o.push(z); left -= Z.c; law ||= Z.t === 'zakon'; } return o; }
/** Carves a sign or scrapes it off. A law replaces another law. Returns why not. */
export function carve(s: Save, id: string): string { const Z = ZNAKY[id]; s.zn = carved(s); if (s.zn.includes(id)) { s.zn = s.zn.filter(z => z !== id); return ''; } if (!znakOpen(s, id)) return Z.u[2]; const rest = Z.t === 'zakon' ? s.zn.filter(z => ZNAKY[z].t !== 'zakon') : s.zn, used = rest.reduce((a, z) => a + ZNAKY[z].c, 0); if (used + Z.c > znakRoom(s)) return `Potřebuješ ${Z.c} místa, volné máš ${znakRoom(s) - used}.`.replace('Potřebuješ 1 místa', 'Potřebuješ 1 místo').replace('Potřebuješ 5 místa', 'Potřebuješ 5 míst'); s.zn = [...rest, id]; quest(s, 'znak', 1); return ''; }
export const newSigns = (s: Save): string[] => (znakRoom(s) ? Object.keys(ZNAKY).filter(z => znakOpen(s, z) && !s.znseen.includes(z)) : []);
/** Adds what happened on a mission to what he has ever done. */
function deeds(s: Save, w: World, fl: number, ore: number): void { const D = s.deeds, S = w.stat, add = (k: string, n: number): void => { if (n) D[k] = (D[k] ?? 0) + n; }, top = (k: string, n: number): void => { D[k] = Math.max(D[k] ?? 0, n); }; for (const k in w.how) add('k:' + k, w.how[k]); top('serie', S.best); top('najednou', S.once); top('kusy', S.size); add('slozil', S.composed); add('rytmus', S.sharp); add('schopnosti', S.casts); add('ztraty', S.lost); add('vstal', S.seal); add('straz', S.elites); add('metry', S.run); add('cista', S.clean); add('hnizda', S.nests); add('patra', fl); add('rudy', ore); if (w.won) { add('vyhry', 1); if (w.mis.kind === 'obrana') add('obrany', 1); } top('slova', s.words.length); }
export interface Spoil { /** signs earned on this mission */ signs: string[]; mats: number[]; items: Item[]; bonus: Item[]; hourUp: boolean; /** still to finish before the clock strikes */ left: number; regUp: number; quests: string[]; day: boolean }
/** Brings the spoils home. What he picked up stays even after death; the reward is only for a finished mission. */
export function settle(s: Save, w: World, R: Rng, day = ''): Spoil {
  const m = w.mis, k = lootK(s, m), mats = w.tally.map((n, i) => Math.round(n * (i <= MI.hlina ? 1 : MATS[i].tier >= 2 ? 1 + (k - 1) * 0.35 : k))), had = new Set(Object.keys(ZNAKY).filter(z => znakOpen(s, z))), o: Spoil = { signs: [], mats, items: [], bonus: [], hourUp: false, left: 0, regUp: -1, quests: [], day: false }; s.runs++; s.kills += w.stat.kills; s.best = Math.max(s.best, w.stat.best); s.time += w.stat.time; s.floors += w.floor + (w.won ? 1 : 0); const fl = w.floor + (w.won ? 1 : 0); if (fl) s.pace = clamp(s.pace * 0.7 + (w.stat.time / fl) * 0.3, 25, 240); for (const f in w.killed) { s.foes[f] = (s.foes[f] ?? 0) + w.killed[f]; } for (const q of Object.keys(w.words)) if (!s.words.includes(q)) s.words.push(q);
  for (const l of w.loot) o.items.push(give(s, roll(R, l.k, l.r as Rar, 1)));
  if (w.won) { s.wins++; s.topHour = Math.max(s.topHour, m.hour); const T = dropTable(m), n = m.kind === 'propast' ? 1 + Math.floor(w.floor / 5) : m.floors >= 8 || m.kind === 'lov' ? 2 : 1, luck = missionLuck(m) * w.s.luck; for (let i = 0; i < n; i++) o.bonus.push(give(s, roll(R, T[R.weigh(T.map(t => t.p))].k, rollRar(R, luck), 1))); for (const g of gemChance(m)) if (MATS[MI[g.k]].tr ? false : R.chance(g.p * 0.6)) mats[MI[g.k]] += 1 + (m.kind === 'lov' ? R.int(3) : 0); if (day) { s.day = day; o.day = true; mats[MI.granat] += 3; mats[MI.vltavin] += m.hour >= 4 ? 2 : 1; }
    if (m.kind === 'propast') mats[MI.prach] += 1 + Math.floor(w.floor / 5); else if (m.kind === 'lov') { s.done[m.region] = 0; s.slain[m.region]++; if (m.region === s.reg - 1 && s.reg < Math.min(NREG, REGIONS.length)) { s.reg++; s.hour = Math.max(s.hour, BASEH[s.reg - 1]); o.regUp = s.reg - 1; } quest(s, 'pan', 1); } else { s.done[m.region]++; const at = s.off[m.region].findIndex(q => q && q.seed === m.seed); if (at >= 0) { s.off[m.region].splice(at, 1, null as unknown as Mission); s.off[m.region][at] = offer(s, m.region, at, R); } }
    if (m.hour >= s.hour && m.kind !== 'propast') { s.hw = (s.hw ?? 0) + weight(m); if (s.hw >= hourNeed(s.hour)) { s.hour++; s.hw = 0; o.hourUp = true; if (s.at.hour === s.hour - 1) s.at.hour = s.hour; } else o.left = hourNeed(s.hour) - s.hw; } quest(s, 'vyhra', 1); quest(s, m.kind, 1); quest(s, 'hodina', m.hour, true); if (w.stat.lost === 0) quest(s, 'cisty', 1); if (m.floors >= 8 && m.kind !== 'propast') quest(s, 'dlouha', 1); }
  if (m.kind === 'propast') { s.deep = Math.max(s.deep, w.floor + 1); quest(s, 'hloubka', w.floor + 1, true); }
  mats.forEach((n, i) => { s.mats[i] += n; }); deeds(s, w, fl, mats.reduce((a, n, i) => a + (MATS[i].tier === 1 ? n : 0), 0)); quest(s, 'spojeni', Object.keys(w.words).filter(k => WORDS[k]?.spoj).length); quest(s, 'zabiti', w.stat.kills); quest(s, 'ruda', mats.reduce((a, n, i) => a + (MATS[i].tier === 1 ? n : 0), 0)); quest(s, 'serie', w.stat.best, true); quest(s, 'granaty', mats[MI.granat]); quest(s, 'straz', w.stat.elites); quest(s, 'pater', fl); o.quests = s.quests.filter(q => q.have >= QUESTS[q.id].need).map(q => q.id); if (znakRoom(s)) o.signs = Object.keys(ZNAKY).filter(z => !had.has(z) && znakOpen(s, z)); return o;
}

/* ───────────── tasks ───────────── */
export interface Quest { id: string; k: string; need: number; n: string; give: Cost; item?: Rar; /** this very thing */ thing?: string }
const Q = (k: string, need: number, n: string, give: [string, number][], item?: Rar, thing?: string): Quest => ({ id: `${k}${need}`, k, need, n, give: give.map(([m, c]) => [MI[m], c]), item, thing });
const LIST: Quest[] = [
  Q('vyhra', 1, 'Dokonči první výpravu', [['zelezo', 30], ['kamen', 20]], 0, 'druh_kocour'), Q('vyroba', 1, 'Vyrob první kus výbavy', [['zelezo', 40], ['hlina', 20]]), Q('uroven', 5, 'Zvyš úroveň výbavy pětkrát', [['kamen', 60], ['granat', 2]]), Q('stavba', 1, 'Postav něco v dílně', [['zelezo', 40], ['uhli', 30]], 0, 'poj_magnet'), Q('sada', 2, 'Obleč dva kusy jedné sady', [['granat', 4]]), Q('zabiti', 500, 'Zabij 500 nepřátel', [['zelezo', 120]]), Q('serie', 60, 'Zabij 60 nepřátel v řadě', [['granat', 3]]), Q('pan', 1, 'Skol pána hlubiny', [['vltavin', 1], ['granat', 4]], 2), Q('povyseni', 1, 'Povyš kus na vyšší raritu', [['granat', 4]]), Q('znak', 1, 'Vyryj si první znak', [['granat', 3], ['zelezo', 60]]), Q('spojeni', 1, 'Nech dvě slova splynout v jedno', [['granat', 5]]), Q('hnizda', 2, 'Dokonči dvakrát hnízda', [['kamen', 120], ['uhli', 60]]), Q('hlina', 5, 'Uhněť pětkrát silnější tělo', [['granat', 4]]), Q('straz', 15, 'Poraž 15 strážců', [['granat', 6]]), Q('dlouha', 1, 'Dokonči dlouhou výpravu', [], 2), Q('ruda', 1500, 'Přines 1 500 kusů kovu', [['granat', 6]]), Q('sada', 4, 'Obleč čtyři kusy jedné sady', [['vltavin', 1]]), Q('bajne', 1, 'Vyrob první kus bájné sady', [['granat', 6]]), Q('druzi', 3, 'Najdi tři společníky', [['granat', 6]]), Q('pojiva', 4, 'Najdi čtyři pojiva', [['granat', 6]]), Q('vyroba', 15, 'Vyrob 15 kusů výbavy', [['granat', 6]]), Q('hodina', 5, 'Dokonči výpravu v 5. hodině', [['vltavin', 1]]), Q('obrana', 2, 'Dvakrát ubraň pec', [['granat', 6]]), Q('zabiti', 5000, 'Zabij 5 000 nepřátel', [['vltavin', 1]]), Q('pan', 3, 'Skol tři pány hlubin', [['vltavin', 2]], 3), Q('prekovani', 3, 'Překovej tři vlastnosti', [['granat', 8]]), Q('serie', 200, 'Zabij 200 nepřátel v řadě', [['vltavin', 1]]), Q('cisty', 1, 'Dokonči výpravu a neztrať jediný kus těla', [['vltavin', 1]]), Q('stavba', 15, 'Vylepši dílnu patnáctkrát', [['vltavin', 1]]), Q('hodina', 10, 'Dokonči výpravu v 10. hodině', [['vltavin', 2]], 3), Q('straz', 100, 'Poraž 100 strážců', [['vltavin', 2]]), Q('dlouha', 5, 'Dokonči pět dlouhých výprav', [['vltavin', 2]]), Q('pater', 200, 'Projdi 200 pater', [['vltavin', 2]]), Q('hodina', 15, 'Dokonči výpravu v 15. hodině', [['lapis', 1]]), Q('hloubka', 10, 'Dojdi v Propasti do 10. patra', [['prach', 4], ['vltavin', 1]]), Q('hloubka', 20, 'Dojdi v Propasti do 20. patra', [['prach', 8], ['lapis', 1]]), Q('pan', 7, 'Skol sedm pánů hlubin', [['lapis', 2]]), Q('mastery', 1, 'Povyš kus na Mastery', [['lapis', 3]]), Q('zabiti', 50000, 'Zabij 50 000 nepřátel', [['lapis', 3]]), Q('hodina', 20, 'Dokonči výpravu ve 20. hodině', [['lapis', 4]], 3), Q('hodina', 24, 'Dočkej se půlnoci: dokonči 24. hodinu', [['lapis', 8]], 4),
];
export const QUESTS: Record<string, Quest> = Object.fromEntries(LIST.map(q => [q.id, q]));
export const QMAX = 3;
/** Fills up the list of current tasks. */
export function tasks(s: Save): { q: Quest; have: number }[] { for (const q of LIST) { if (s.quests.length >= QMAX) break; if (!s.qdone.includes(q.id) && !s.quests.some(a => a.id === q.id)) s.quests.push({ id: q.id, have: already(s, q) }); } return s.quests.map(a => ({ q: QUESTS[a.id], have: Math.min(a.have, QUESTS[a.id].need) })); }
/** Some of them may be done before they are given. */
function already(s: Save, q: Quest): number { switch (q.k) { case 'vyhra': return s.wins; case 'vyroba': return s.crafts; case 'pan': return s.slain.reduce((a, b) => a + b, 0); case 'hodina': return s.topHour; case 'zabiti': return s.kills; case 'serie': return s.best; case 'sada': return Math.max(0, ...Object.values(loadout(worn(s)).sets)); case 'stavba': return Object.keys(BUILT).reduce((a, k) => a + lvl(s, k), 0); case 'hlina': return CLAYS.reduce((a, c) => a + lvl(s, c.id), 0); case 'mastery': return s.items.some(i => i.r === 4) ? 1 : 0; case 'pater': return s.floors; case 'hloubka': return s.deep; case 'druzi': return owned(s, 'druh'); case 'pojiva': return owned(s, 'pojivo') - 1; case 'bajne': return Object.keys(s.found).some(k => SETS[BASES[k]?.set ?? '']?.myth) ? 1 : 0; case 'znak': return carved(s).length ? 1 : 0; default: return 0; } }
const owned = (s: Save, k: SlotId): number => Object.keys(s.found).filter(q => BASES[q]?.slot === k).length;
export function quest(s: Save, k: string, n: number, max = false): void { for (const a of s.quests) { const q = QUESTS[a.id]; if (q && q.k === k) a.have = max ? Math.max(a.have, n) : a.have + n; } }
export function claim(s: Save, id: string, R: Rng): Item | null { const i = s.quests.findIndex(a => a.id === id), q = QUESTS[id]; if (i < 0 || s.quests[i].have < q.need) return null; s.quests.splice(i, 1); s.qdone.push(id); for (const [m, n] of q.give) s.mats[m] += n; const P = Object.keys(BASES).filter(k => makes(s, k) && BASES[k].slot !== 'sem'), it = q.thing ? give(s, roll(R, q.thing, q.item ?? 0, 1)) : q.item !== undefined ? give(s, roll(R, R.pick(P), q.item, 1)) : null; tasks(s); return it; }
/** Things worth a look: a mark on the tabs. */
export function news(s: Save, now: number): Record<string, number> { return { vybava: s.fresh.length + newSigns(s).length, zakladna: Object.keys(BUILT).filter(k => lvl(s, k) < BUILT[k].max && can(s, BUILT[k].cost(lvl(s, k)))).length + (cart(s, now).full ? 1 : 0), kniha: s.quests.filter(q => q.have >= (QUESTS[q.id]?.need ?? 9e9)).length }; }
export { ABYSS, SETS, REG_SET, REG_SETS, REG_MYTH, LOOSE, ZNAKY, FOES, WORDS, MODS, missionLuck, power };
