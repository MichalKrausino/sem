// Things the golem wears: names, seven sets, properties, strength, and what they add up to.
import { Rng, clamp, lerp } from '../core/math.js';
import { MI, MODS, RAR, REGIONS, type Mission, type Rar } from './defs.js';
import type { Load, Stats } from './world.js';

export type SlotId = 'hlava' | 'trup' | 'pesti' | 'nohy' | 'srdce' | 'sem';
export const SLOTS: SlotId[] = ['hlava', 'trup', 'pesti', 'nohy', 'srdce', 'sem'];
export const SLOTN: Record<SlotId, string> = { hlava: 'Hlava', trup: 'Trup', pesti: 'Pěsti', nohy: 'Nohy', srdce: 'Srdce', sem: 'Šém' };
export interface Bonus { d: string; add?: Partial<Record<keyof Stats, number>>; words?: Record<string, number>; flag?: string }
export interface SetDef { id: string; n: string; sign: string; metal: string; c: number; heart: number; two: Bonus; four: Bonus }
export const SETS: Record<string, SetDef> = Object.fromEntries([
  { id: 'mars', n: 'Mars', sign: '♂', metal: 'zelezo', c: 0xd0563c, heart: 0xff5a30, two: { d: 'Bušíš o 20\u00a0% rychleji.', add: { pspeed: 0.2 } }, four: { d: 'Každých 14 zabitých tě na 5\u00a0s rozzuří: bušíš dvakrát rychleji.', flag: 'zurivost' } },
  { id: 'luna', n: 'Luna', sign: '☽', metal: 'stribro', c: 0xbcd0ee, heart: 0x8fc0ff, two: { d: 'O 12\u00a0% častěji zasáhneš kriticky.', add: { crit: 0.12 } }, four: { d: 'Kritický zásah zmrazí. Kdo zemře zmrzlý, vstane a bojuje za tebe.', flag: 'uplnek' } },
  { id: 'venuse', n: 'Venuše', sign: '♀', metal: 'med', c: 0xe08a55, heart: 0x4cf0bd, two: { d: 'Úder pěstí přeskočí bleskem na 2 další.', words: { jiskra: 1 } }, four: { d: 'Mezi letícími kusy přeskakují silné výboje.', words: { obvod: 2 } } },
  { id: 'jupiter', n: 'Jupiter', sign: '♃', metal: 'cin', c: 0x9fb0dc, heart: 0x8f9dff, two: { d: 'Rozpad ubírá o 25\u00a0% víc.', add: { burst: 0.25 } }, four: { d: 'Když se složíš, udeří tři hromy.', words: { hrom: 2 } } },
  { id: 'merkur', n: 'Merkur', sign: '☿', metal: 'rtut', c: 0xc9a8f0, heart: 0xc08cff, two: { d: 'Běháš o 14\u00a0% rychleji.', add: { speed: 0.14 } }, four: { d: 'Rozpad má o jedno nabití víc a zanechá po tobě dvojníka.', add: { charges: 1 }, words: { dvojnik: 1 } } },
  { id: 'saturn', n: 'Saturn', sign: '♄', metal: 'olovo', c: 0x8ea0bf, heart: 0xb8d4ff, two: { d: 'Každý kus na tobě vydrží o 35\u00a0% víc.', add: { tough: 0.35 } }, four: { d: 'Když se složíš, čas kolem tebe se na 1,4\u00a0s zastaví.', flag: 'cas' } },
  { id: 'slunce', n: 'Slunce', sign: '☉', metal: 'zlato', c: 0xffc94a, heart: 0xffd24a, two: { d: 'Pěsti zapalují.', words: { zar: 2 } }, four: { d: 'S plným tělem záříš a pálíš všechny blízko.', flag: 'zare' } },
].map(s => [s.id, s as SetDef]));

export interface Base { id: string; slot: SlotId; set?: string; n: string; d?: string; flag?: string; min?: Rar; mesh?: string; region: number; abil?: string; weapon?: string; heart?: number }
const SN: Record<string, [string, string, string, string, string]> = { mars: ['Martova přilba', 'Martův pancíř', 'Martovy pěsti', 'Martovy škorně', 'Martovo srdce'], luna: ['Lunina maska', 'Lunin kyrys', 'Luniny srpy', 'Luniny střevíce', 'Lunino srdce'], venuse: ['Venušina cívka', 'Venušin trup', 'Venušiny drápy', 'Venušiny pařáty', 'Venušino srdce'], jupiter: ['Jupiterova koruna', 'Jupiterův buben', 'Jupiterovy palice', 'Jupiterovy okovy', 'Jupiterovo srdce'], merkur: ['Merkurova tvář', 'Merkurova kůže', 'Merkurovy biče', 'Merkurova křídla', 'Merkurovo srdce'], saturn: ['Saturnova hlava', 'Saturnův kvádr', 'Saturnova kladiva', 'Saturnovy podstavce', 'Saturnovo srdce'], slunce: ['Sluneční tvář', 'Sluneční kyrys', 'Sluneční dlaně', 'Sluneční kroky', 'Sluneční srdce'] };
export const REG_SET = ['mars', 'luna', 'venuse', 'jupiter', 'merkur', 'saturn', 'slunce'];
const B: Base[] = [
  { id: 'hlava_hlina', slot: 'hlava', n: 'Hliněná hlava', region: 0 }, { id: 'trup_hlina', slot: 'trup', n: 'Hliněný trup', region: 0 }, { id: 'pesti_hlina', slot: 'pesti', n: 'Hliněné pěsti', region: 0, weapon: 'hlina' }, { id: 'nohy_hlina', slot: 'nohy', n: 'Hliněné nohy', region: 0 }, { id: 'srdce_hlina', slot: 'srdce', n: 'Žhavý uhlík', region: 0, abil: 'balvan' }, { id: 'sem_hlina', slot: 'sem', n: 'První šém', region: 0, abil: 'hlina' },
];
REG_SET.forEach((s, r) => (['hlava', 'trup', 'pesti', 'nohy', 'srdce'] as const).forEach((sl, i) => B.push({ id: `${sl}_${s}`, slot: sl, set: s, n: SN[s][i], region: r, ...(sl === 'pesti' ? { weapon: s } : sl === 'srdce' ? { abil: s, heart: SETS[s].heart } : {}) })));
/** Scrolls: found anywhere, better ones deeper. */
for (const [id, n, region, min] of [['kruh', 'Šém kruhu', 0, 0], ['zvon', 'Šém zvonu', 0, 0], ['dopad', 'Šém pádu', 1, 0], ['vyhen', 'Šém výhně', 1, 0], ['vir', 'Šém víru', 2, 1], ['zaval', 'Šém závalu', 3, 1], ['permonici', 'Šém permoníků', 4, 1], ['emet', 'Šém pravdy', 5, 3]] as const) B.push({ id: 'sem_' + id, slot: 'sem', n, region, abil: id, min });
/** Relics of the lords. */
B.push({ id: 'u_hodiny', slot: 'hlava', n: 'Smrtčin ciferník', region: 0, min: 2, flag: 'hodiny', mesh: 'sm_cifernik', d: 'Jednou za výpravu ti Smrtka vrátí čas: místo smrti vstaneš s celým tělem.' });
B.push({ id: 'u_lustr', slot: 'trup', n: 'Kostěný lustr', region: 1, min: 2, flag: 'lustr', mesh: 'trup_luna', d: 'Za každý kus, o který přijdeš, vyletí hořící svíce na nejbližšího nepřítele.' });
B.push({ id: 'u_hul', slot: 'pesti', n: 'Krakonošova hůl', region: 2, min: 2, flag: 'hul', weapon: 'hul', mesh: 'pest_venuse', d: 'Každý silný úder přivolá blesk z čistého nebe.' });
B.push({ id: 'u_delo', slot: 'srdce', n: 'Srdce děla', region: 3, min: 2, abil: 'delo', heart: 0xffa040, d: 'Místo srdce kanón. Vypálí tři koule, které prorazí všechno.' });
B.push({ id: 'u_zrcadlo', slot: 'sem', n: 'Šém dvojníka', region: 4, min: 2, abil: 'zrcadlo', d: 'Vedle tebe vstane rtuťový dvojník a bojuje s tebou.' });
B.push({ id: 'u_bricho', slot: 'trup', n: 'Požíračovo břicho', region: 5, min: 2, flag: 'bricho', mesh: 'trup_saturn', d: 'Umírající nepřátele poblíž pohltíš a přirostou ti z nich 2 kusy.' });
B.push({ id: 'u_hriva', slot: 'hlava', n: 'Lví hříva', region: 6, min: 2, flag: 'hriva', mesh: 'hlava_slunce', d: 'Při každém rozpadu vyšlehne osm plamenů.' });
export const BASES: Record<string, Base> = Object.fromEntries(B.map(b => [b.id, b]));

/* ───────────── properties ───────────── */
export interface Aff { n: string; k: keyof Stats; lo: number; hi: number; neg?: boolean; flat?: boolean }
export const AFF: Record<string, Aff> = {
  dmg: { n: 'všechno poškození', k: 'dmg', lo: 3, hi: 6 }, punch: { n: 'síla pěstí', k: 'punch', lo: 6, hi: 11 }, burst: { n: 'síla rozpadu', k: 'burst', lo: 6, hi: 11 }, recall: { n: 'síla návratu', k: 'recall', lo: 9, hi: 17 }, pspeed: { n: 'rychlost bušení', k: 'pspeed', lo: 4, hi: 7 }, bcd: { n: 'obnova rozpadu', k: 'bcd', lo: 3, hi: 5, neg: true }, cap: { n: 'kusů těla', k: 'cap', lo: 1, hi: 2, flat: true }, tough: { n: 'odolnost kusů', k: 'tough', lo: 5, hi: 10 }, speed: { n: 'rychlost běhu', k: 'speed', lo: 2, hi: 4 }, crit: { n: 'šance na kritický zásah', k: 'crit', lo: 2, hi: 4 }, critd: { n: 'síla kritického zásahu', k: 'critd', lo: 10, hi: 18 }, luck: { n: 'štěstí', k: 'luck', lo: 5, hi: 9 }, ore: { n: 'rudy z žil', k: 'ore', lo: 5, hi: 10 }, xp: { n: 'učení', k: 'xp', lo: 4, hi: 8 }, abcd: { n: 'obnova schopností', k: 'abcd', lo: 4, hi: 7, neg: true }, magnet: { n: 'dosah magnetu', k: 'magnet', lo: 10, hi: 18 }, regen: { n: 'nabalování hlíny', k: 'regen', lo: 12, hi: 25 }, armor: { n: 'zbroj', k: 'armor', lo: 1.5, hi: 3 },
};
const POOL: Record<SlotId, string[]> = { hlava: ['dmg', 'crit', 'critd', 'luck', 'xp', 'abcd', 'cap', 'burst'], trup: ['tough', 'armor', 'cap', 'regen', 'burst', 'recall', 'ore'], pesti: ['punch', 'pspeed', 'crit', 'critd', 'dmg', 'recall'], nohy: ['speed', 'armor', 'bcd', 'magnet', 'tough', 'ore'], srdce: ['burst', 'recall', 'bcd', 'abcd', 'dmg', 'regen'], sem: ['dmg', 'abcd', 'luck', 'xp', 'crit', 'cap', 'burst', 'punch'] };
export interface Item { id: number; k: string; r: Rar; lv: number; a: [string, number][]; n?: number }
export const RMUL = [1, 1.25, 1.55, 1.9, 2.4], AN = [1, 2, 3, 4, 5];
export const lvCap = (r: Rar): number => 10 * (r + 1);
export const power = (i: Item): number => Math.round((10 + 4 * i.lv) * RMUL[i.r]);
export const affVal = (i: Item, k: string, roll: number): number => { const A = AFF[k], v = lerp(A.lo, A.hi, roll) * (0.6 + 0.4 * RMUL[i.r]) * (1 + 0.028 * (i.lv - 1)); return A.flat ? Math.max(1, Math.round(v * 0.75)) : v; };
export const affText = (i: Item, k: string, roll: number): [string, string] => { const A = AFF[k], v = affVal(i, k, roll); if (A.flat) return [`+${v}`, bodies(v)]; return [`${A.neg ? '−' : '+'}${v < 10 ? (Math.round(v * 10) / 10).toLocaleString('cs') : Math.round(v)}\u00a0%`, A.n]; };
/** 1 kus, 2 kusy, 5 kusů těla */
export const bodies = (n: number): string => (n === 1 ? 'kus těla' : n > 1 && n < 5 ? 'kusy těla' : 'kusů těla');
/** What the slot itself gives. */
export function main(i: Item): { k: keyof Stats; v: number; t: string; n: string }[] { const P = power(i), p = (v: number): string => `+${v < 10 ? (Math.round(v * 10) / 10).toLocaleString('cs') : Math.round(v)}\u00a0%`; switch (BASES[i.k].slot) { case 'hlava': { const v = Math.max(1, Math.round(P * 0.055)); return [{ k: 'cap', v, t: `+${v}`, n: bodies(v) }]; } case 'trup': return [{ k: 'tough', v: P * 0.0055, t: p(P * 0.55), n: 'odolnost kusů' }]; case 'pesti': return [{ k: 'punch', v: P * 0.0065, t: p(P * 0.65), n: 'síla pěstí' }]; case 'nohy': return [{ k: 'armor', v: Math.min(0.3, P * 0.0008), t: p(Math.min(30, P * 0.08)), n: 'zbroj' }, { k: 'speed', v: Math.min(0.15, P * 0.0004), t: p(Math.min(15, P * 0.04)), n: 'rychlost běhu' }]; case 'srdce': return [{ k: 'burst', v: P * 0.0065, t: p(P * 0.65), n: 'síla rozpadu' }]; default: return [{ k: 'dmg', v: P * 0.0035, t: p(P * 0.35), n: 'všechno poškození' }]; } }
export function roll(R: Rng, k: string, r: Rar, lv = 1): Item { const b = BASES[k], P = POOL[b.slot].slice(), a: [string, number][] = []; r = Math.max(r, b.min ?? 0) as Rar; while (a.length < AN[r] && P.length) { const i = R.int(P.length); a.push([P[i], Math.round(R.next() * 100) / 100]); P.splice(i, 1); } return { id: 0, k, r, lv: clamp(lv, 1, lvCap(r)), a, n: 1 }; }
/** A Mastery piece counts twice. */
export const setCount = (i: Item): number => (i.r === 4 ? 2 : 1);
/** Everything he wears together. `perm` comes from the workshop. */
export function loadout(on: (Item | null)[], perm: Partial<Record<keyof Stats, number>> = {}, clay = 14): Load {
  const L: Load = { add: { ...perm }, weapon: 'hlina', sem: 'hlina', srdce: 'balvan', sets: {}, uni: [], clay, words: {}, look: {} }, add = (k: keyof Stats, v: number): void => { L.add[k] = (L.add[k] ?? 0) + v; }; for (const i of on) { if (!i) continue; const b = BASES[i.k]; L.look![b.slot] = [i.k, i.r]; for (const m of main(i)) add(m.k, m.v); for (const [k, q] of i.a) { const A = AFF[k], v = affVal(i, k, q); add(A.k, A.flat ? v : (A.neg ? -v : v) / 100); } if (b.set) L.sets[b.set] = (L.sets[b.set] ?? 0) + setCount(i); if (b.weapon) L.weapon = b.weapon; if (b.abil) { if (b.slot === 'sem') L.sem = b.abil; else L.srdce = b.abil; } if (b.flag) L.uni.push(b.flag); }
  for (const s in L.sets) for (const [n, q] of [[2, SETS[s].two], [4, SETS[s].four]] as const) if (L.sets[s] >= n) { for (const k in q.add) add(k as keyof Stats, q.add[k as keyof Stats]!); for (const k in q.words) L.words[k] = (L.words[k] ?? 0) + q.words[k]; if (q.flag) L.uni.push(q.flag); } return L;
}
export const totalPower = (on: (Item | null)[]): number => on.reduce((a, i) => a + (i ? power(i) : 0), 0);
/** Strength that makes a mission at this hour fair. */
export const fairPower = (hour: number, floors: number): number => Math.round((30 + 40 * (hour - 1) + 2.9 * (hour - 1) ** 2) * (0.85 + 0.03 * floors));

/* ───────────── chances ───────────── */
/** Odds of the five rarities; `luck` 1 = plain. */
export function odds(luck: number): number[] { const e = 1.6 * (luck - 1), w = [100, 26 * (1 + e * 0.55), 5.2 * (1 + e), 0.55 * (1 + e * 1.7), 0.03 * (1 + e * 2.6)], s = w.reduce((a, b) => a + b, 0); w[0] = Math.max(18, 100 - e * 13); const t = s - 100 + w[0]; return w.map(x => x / t); }
export const rollRar = (R: Rng, luck: number, min: Rar = 0): Rar => Math.max(min, R.weigh(odds(luck))) as Rar;
/** How well a mission pays in rarity. */
export const missionLuck = (m: Mission): number => 1 + 0.06 * (m.hour - 1) + (m.floors <= 3 ? 0 : m.floors <= 5 ? 0.25 : 0.7) + (m.kind === 'lov' ? 0.5 : 0) + m.mods.reduce((a, k) => a + (MODS[k]?.loot ?? 0), 0);
export interface Chance { k: string; p: number }
const hsh = (n: number): number => { const R = new Rng(n); return R.next(); };
/** Items this very mission can give, with the chance of each. Known before setting out. */
export function dropTable(m: Mission): Chance[] {
  const set = REG_SET[m.region], sl = ['hlava', 'trup', 'pesti', 'nohy', 'srdce'], a = Math.floor(hsh(m.seed) * 5), b = (a + 1 + Math.floor(hsh(m.seed + 1) * 4)) % 5, len = m.floors <= 3 ? 0.62 : m.floors <= 5 ? 1 : 1.6, hr = 1 + 0.02 * (m.hour - 1), o: Chance[] = [{ k: `${sl[a]}_${set}`, p: 0.3 * len * hr }, { k: `${sl[b]}_${set}`, p: 0.22 * len * hr }], sems = B.filter(q => q.slot === 'sem' && q.id !== 'sem_hlina' && !q.id.startsWith('u_') && q.region <= m.region); if (sems.length) o.push({ k: sems[Math.floor(hsh(m.seed + 2) * sems.length)].id, p: 0.13 * len * hr }); const u = B.find(q => q.id.startsWith('u_') && q.region === m.region); if (u && m.kind === 'lov') o.push({ k: u.id, p: Math.min(0.6, 0.12 * hr) }); return o.map(c => ({ k: c.k, p: Math.min(0.9, c.p) }));
}
/** Chances of rare stones on a mission. */
export function gemChance(m: Mission): Chance[] { const h = m.hour, len = m.floors / 5, boss = m.kind === 'lov'; return [{ k: 'granat', p: Math.min(1, 0.7 + 0.1 * m.floors) }, { k: 'vltavin', p: Math.min(1, (boss ? 0.55 : 0.04) + 0.035 * Math.max(0, h - 2) * len) }, { k: 'lapis', p: Math.min(1, h < 7 ? 0 : (boss ? 0.2 : 0.01) + 0.025 * (h - 7) * len) }].filter(c => c.p > 0.005); }
void MI; void RAR; void REGIONS;
