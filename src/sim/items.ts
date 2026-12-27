// Things the golem wears: pieces of sets, things of their own, binders, companions, relics, properties, strength, and what they add up to.
import { Rng, clamp, lerp } from '../core/math.js';
import { MI, MODS, RAR, REGIONS, type Mission, type Rar } from './defs.js';
import { CNT, REG_SETS, SADY, SETS, TIERS, TMUL, TREG, type Cnt, type Eff, type Tier } from './sady.js';
import { KUSY } from './kusy.js';
import type { Load, Stats } from './world.js';
export { REG_SET, REG_SETS, SADY, SETS, TIERS, TREG, type SetDef, type Tier } from './sady.js';

export type SlotId = 'hlava' | 'trup' | 'pesti' | 'nohy' | 'srdce' | 'sem' | 'pojivo' | 'druh';
export const SLOTS: SlotId[] = ['hlava', 'trup', 'pesti', 'nohy', 'srdce', 'sem', 'pojivo', 'druh'];
export const SLOTN: Record<SlotId, string> = { hlava: 'Hlava', trup: 'Trup', pesti: 'Pěsti', nohy: 'Nohy', srdce: 'Srdce', sem: 'Šém', pojivo: 'Pojivo', druh: 'Společník' };
export interface Base { id: string; slot: SlotId; /** style it belongs to, and which of its four sets */ set?: string; t?: Tier; n: string; d?: string; flag?: string; min?: Rar; mesh?: string; region: number; abil?: string; weapon?: string; heart?: number; /** kind of the companion */ pal?: string; /** what it gives by itself */ add?: Partial<Record<keyof Stats, number>>; words?: Record<string, number> }
const B: Base[] = [
  { id: 'hlava_hlina', slot: 'hlava', n: 'Hliněná hlava', region: 0 }, { id: 'trup_hlina', slot: 'trup', n: 'Hliněný trup', region: 0 }, { id: 'pesti_hlina', slot: 'pesti', n: 'Hliněné pěsti', region: 0, weapon: 'hlina' }, { id: 'nohy_hlina', slot: 'nohy', n: 'Hliněné nohy', region: 0 }, { id: 'srdce_hlina', slot: 'srdce', n: 'Žhavý uhlík', region: 0, abil: 'balvan' }, { id: 'sem_hlina', slot: 'sem', n: 'První šém', region: 0, abil: 'hlina' }, { id: 'poj_hlina', slot: 'pojivo', n: 'Obyčejný jíl', region: 0, d: 'Drží tě pohromadě. Nic víc.' },
];
for (const S of Object.values(SETS)) for (const t of TIERS) (['hlava', 'trup', 'pesti', 'nohy', 'srdce'] as const).forEach((sl, i) => B.push({ id: `${sl}_${S.id}${t}`, slot: sl, set: S.id, t, n: S.names[t][i], region: TREG[t], ...(sl === 'pesti' ? { weapon: S.id } : sl === 'srdce' ? { abil: S.id === 'zrcadlo' ? 'zrcadlo_' : S.id, heart: S.heart } : {}) }));
B.push(...KUSY);
/** Scrolls: found anywhere, better ones deeper. */
for (const [id, n, region, min] of [['kruh', 'Šém kruhu', 0, 0], ['zvon', 'Šém zvonu', 0, 0], ['dopad', 'Šém pádu', 1, 0], ['vyhen', 'Šém výhně', 1, 0], ['vir', 'Šém víru', 2, 1], ['zaval', 'Šém závalu', 3, 1], ['permonici', 'Šém permoníků', 4, 1], ['emet', 'Šém pravdy', 5, 3], ['prach', 'Šém prachu', 0, 0], ['magnet', 'Šém magnetu', 1, 0], ['koreny', 'Šém kořenů', 2, 0], ['vez', 'Šém věže', 3, 1], ['trny', 'Šém trnů', 3, 0], ['pramen', 'Šém pramene', 4, 1], ['ohnivak', 'Šém ohnivého běhu', 6, 1]] as const) B.push({ id: 'sem_' + id, slot: 'sem', n, region, abil: id, min });
/** What holds the pieces together decides what they do when he falls apart. */
for (const [id, n, region, d] of [
  ['magnet', 'Magnetovec', 0, 'Kusy kolem tebe vteřinu krouží a melou, než se vrátí.'], ['led', 'Jinovatka', 1, 'Kde se rozpadneš, zem zamrzne. Kdo na ni vkročí, sotva se hýbe.'], ['popel', 'Dušní popel', 1, 'Kusy si v letu samy najdou nepřítele.'], ['pryskyrice', 'Smrková pryskyřice', 2, 'Kusy se na nepřátele přilepí a za chvíli vybuchnou.'], ['koren', 'Kořenové vlákno', 2, 'Koho kus zasáhne, toho na 1,6\u00a0s připoutá k zemi.'], ['prach', 'Střelný prach', 3, 'Po přenosu za tebou zůstane řada náloží.'], ['zvon', 'Zvonovina', 3, 'Když se složíš, zaduníš jako zvon a všechny blízko omráčíš.'], ['rtut', 'Živé stříbro', 4, 'Po přenosu můžeš hned přenést ještě jednou. Zadarmo.'], ['krevel', 'Krevel', 5, 'Za každé tři nepřátele zasažené rozpadem ti přiroste kus těla.'], ['sklo', 'Vltavínové sklo', 6, 'Kusy se při rozpadu roztříští a střepy letí dál.'],
] as const) B.push({ id: 'poj_' + id, slot: 'pojivo', n, region, d, flag: 'p_' + id });
/** Companions: found in cages and at the bottom of the shafts. They fight, dig and guard beside him. */
for (const [id, n, region, d] of [
  ['permonik', 'Zběhlý permoník', 0, 'Sám kope rudu ze žil a nosí ti ji.'], ['kocour', 'Černý kocour', 0, 'Skáče po nepřátelích z dálky a nosí ti štěstí.'], ['netopyr', 'Ochočený netopýr', 1, 'Pije krev. Každé osmé kousnutí ti přidá kus těla.'], ['vlce', 'Vlče', 2, 'Kouše rychle a rány po něm krvácejí.'], ['bludicka', 'Bludička v lucerně', 2, 'Svítí ti do tmy a střílí světlem.'], ['havran', 'Krakonošův havran', 2, 'Označí nejsilnějšího nepřítele. Označenému ubíráš o 25\u00a0% víc.'], ['vojacek', 'Věrný vojáček', 3, 'Střílí na dálku a nikdy nemine.'], ['kapka', 'Rtuťová kapka', 4, 'Koho se dotkne, toho otráví. Nepřátelé jdou radši po ní.'], ['macarat', 'Malý macarát', 5, 'Jednou za 9\u00a0s vezme ránu za tebe.'], ['brouk', 'Zlatý brouk', 6, 'Kdo zemře poblíž, z toho někdy vypadne kov.'],
] as const) B.push({ id: 'druh_' + id, slot: 'druh', n, region, d, pal: id });
/** Relics of the lords. */
B.push({ id: 'u_hodiny', slot: 'hlava', n: 'Smrtčin ciferník', region: 0, min: 2, flag: 'hodiny', mesh: 'hlava_hodiny', d: 'Jednou za výpravu ti Smrtka vrátí čas: místo smrti vstaneš s celým tělem.' });
B.push({ id: 'u_lustr', slot: 'trup', n: 'Kostěný lustr', region: 1, min: 2, flag: 'lustr', mesh: 'trup_lustr', d: 'Za každý kus, o který přijdeš, vyletí hořící svíce na nejbližšího nepřítele.' });
B.push({ id: 'u_hul', slot: 'pesti', n: 'Krakonošova hůl', region: 2, min: 2, flag: 'hul', weapon: 'hul', mesh: 'pest_hul', d: 'Každý silný úder přivolá blesk z čistého nebe.' });
B.push({ id: 'u_delo', slot: 'srdce', n: 'Srdce děla', region: 3, min: 2, abil: 'delo', heart: 0xffa040, d: 'Místo srdce kanón. Vypálí tři koule, které prorazí všechno.' });
B.push({ id: 'u_zrcadlo', slot: 'sem', n: 'Šém dvojníka', region: 4, min: 2, abil: 'zrcadlo', d: 'Vedle tebe vstane rtuťový dvojník a bojuje s tebou.' });
B.push({ id: 'u_bricho', slot: 'trup', n: 'Požíračovo břicho', region: 5, min: 2, flag: 'bricho', mesh: 'trup_bricho', d: 'Umírající nepřátele poblíž pohltíš a přirostou ti z nich 2 kusy.' });
B.push({ id: 'u_hriva', slot: 'hlava', n: 'Lví hříva', region: 6, min: 2, flag: 'hriva', mesh: 'hlava_hriva', d: 'Při každém rozpadu vyšlehne osm plamenů.' });
/** Second relic of every lord. */
B.push({ id: 'u_poklicka', slot: 'pojivo', n: 'Popraskaná poklička', region: 0, min: 2, flag: 'p_poklicka', d: 'Při každém rozpadu ti uteče dušička. Zasáhne, vyléčí tě o kus těla a vrátí se.' });
B.push({ id: 'u_kroky', slot: 'nohy', n: 'Umrlčí kroky', region: 1, min: 2, flag: 'kroky', mesh: 'noha_kroky', d: 'Kudy projdeš, vylézají ze země ruce a drží každého, kdo jde za tebou.' });
B.push({ id: 'u_mandragora', slot: 'pojivo', n: 'Kořen mandragory', region: 2, min: 2, flag: 'p_mandragora', d: 'Kde se složíš, vyroste mandragora. Křikem nepřátele omráčí a šlehá je kořeny.' });
B.push({ id: 'u_buben', slot: 'trup', n: 'Generálův buben', region: 3, min: 2, flag: 'buben', mesh: 'trup_buben', d: 'Každých 10\u00a0s zabubnuješ: ty i tvoji spojenci 4\u00a0s bijete o 45\u00a0% rychleji.' });
B.push({ id: 'u_maska', slot: 'hlava', n: 'Maska bez tváře', region: 4, min: 2, flag: 'maska', mesh: 'hlava_maska', d: 'Jednou za 11\u00a0s se před ranou rozteče a nic ti neudělá.' });
B.push({ id: 'u_kotva', slot: 'pesti', n: 'Kotva z hlubiny', region: 5, min: 2, weapon: 'kotva', mesh: 'pest_kotva', d: 'Hák na řetězu. Dosáhne daleko a každého přitáhne k tobě.' });
B.push({ id: 'u_kamen', slot: 'srdce', n: 'Kámen proměn', region: 6, min: 3, abil: 'promena', heart: 0xffb84a, d: 'Promění nepřátele kolem v sochy ze zlata. Rozbij je a sbírej.' });
/** Out of the abyss. */
B.push({ id: 'u_konec', slot: 'sem', n: 'Šém konce světa', region: 7, min: 3, abil: 'konec', d: 'Nebe se utrhne: na všechny kolem se pět vteřin sypou hvězdy.' });
B.push({ id: 'u_stin', slot: 'druh', n: 'Tvůj první pokus', region: 7, min: 3, pal: 'golem', d: 'Malý golem, kterého jsi kdysi nechal dole. Bojuje jako ty a taky se rozpadá.' });
export const BASES: Record<string, Base> = Object.fromEntries(B.map(b => [b.id, b]));
/** Scrolls, binders and companions: belong to no set. */
export const LOOSE = B.filter(q => (q.slot === 'sem' || q.slot === 'pojivo' || q.slot === 'druh') && !q.id.endsWith('_hlina') && !q.id.startsWith('u_'));

/* ───────────── properties ───────────── */
export interface Aff { n: string; k: keyof Stats; lo: number; hi: number; neg?: boolean; flat?: boolean }
export const AFF: Record<string, Aff> = {
  dmg: { n: 'všechno poškození', k: 'dmg', lo: 3, hi: 6 }, punch: { n: 'síla pěstí', k: 'punch', lo: 6, hi: 11 }, burst: { n: 'síla rozpadu', k: 'burst', lo: 6, hi: 11 }, recall: { n: 'síla návratu', k: 'recall', lo: 9, hi: 17 }, pspeed: { n: 'rychlost bušení', k: 'pspeed', lo: 4, hi: 7 }, bcd: { n: 'obnova rozpadu', k: 'bcd', lo: 3, hi: 5, neg: true }, cap: { n: 'kusů těla', k: 'cap', lo: 1, hi: 2, flat: true }, tough: { n: 'odolnost kusů', k: 'tough', lo: 5, hi: 10 }, speed: { n: 'rychlost běhu', k: 'speed', lo: 2, hi: 4 }, crit: { n: 'šance na kritický zásah', k: 'crit', lo: 2, hi: 4 }, critd: { n: 'síla kritického zásahu', k: 'critd', lo: 10, hi: 18 }, luck: { n: 'štěstí', k: 'luck', lo: 5, hi: 9 }, ore: { n: 'rudy z žil', k: 'ore', lo: 5, hi: 10 }, xp: { n: 'učení', k: 'xp', lo: 4, hi: 8 }, abcd: { n: 'obnova schopností', k: 'abcd', lo: 4, hi: 7, neg: true }, magnet: { n: 'dosah magnetu', k: 'magnet', lo: 10, hi: 18 }, regen: { n: 'nabalování hlíny', k: 'regen', lo: 12, hi: 25 }, armor: { n: 'zbroj', k: 'armor', lo: 1.5, hi: 3 }, ally: { n: 'síla spojenců', k: 'ally', lo: 8, hi: 14 }, elem: { n: 'síla živlů', k: 'elem', lo: 6, hi: 11 }, abp: { n: 'síla schopností', k: 'abp', lo: 8, hi: 14 }, area: { n: 'velikost výbuchů', k: 'area', lo: 4, hi: 7 },
};
const POOL: Record<SlotId, string[]> = { hlava: ['dmg', 'crit', 'critd', 'luck', 'xp', 'abcd', 'cap', 'burst', 'elem', 'abp'], trup: ['tough', 'armor', 'cap', 'regen', 'burst', 'recall', 'ore', 'area'], pesti: ['punch', 'pspeed', 'crit', 'critd', 'dmg', 'recall', 'elem'], nohy: ['speed', 'armor', 'bcd', 'magnet', 'tough', 'ore'], srdce: ['burst', 'recall', 'bcd', 'abcd', 'dmg', 'regen', 'abp', 'area'], sem: ['dmg', 'abcd', 'luck', 'xp', 'crit', 'cap', 'burst', 'punch', 'abp', 'elem'], pojivo: ['recall', 'burst', 'bcd', 'area', 'elem', 'magnet', 'tough', 'critd'], druh: ['ally', 'luck', 'crit', 'xp', 'ore', 'magnet', 'speed', 'abcd'] };
export interface Item { id: number; k: string; r: Rar; lv: number; a: [string, number][]; n?: number }
export const RMUL = [1, 1.25, 1.55, 1.9, 2.4], AN = [1, 2, 3, 4, 5];
export const lvCap = (r: Rar): number => 10 * (r + 1);
/** Better sets are made of better stuff; relics are as good as the work of a master, plain clay is the worst. */
export const grade = (k: string): number => (k.endsWith('_hlina') ? 0.8 : TMUL[BASES[k].t ?? (k.startsWith('u_') ? 3 : 2)]);
export const power = (i: Item): number => Math.round((10 + 4 * i.lv) * RMUL[i.r] * grade(i.k));
export const affVal = (i: Item, k: string, roll: number): number => { const A = AFF[k], v = lerp(A.lo, A.hi, roll) * (0.6 + 0.4 * RMUL[i.r]) * (1 + 0.028 * (i.lv - 1)); return A.flat ? Math.max(1, Math.round(v * 0.75)) : v; };
export const affText = (i: Item, k: string, roll: number): [string, string] => { const A = AFF[k], v = affVal(i, k, roll); if (A.flat) return [`+${v}`, bodies(v)]; return [`${A.neg ? '−' : '+'}${v < 10 ? (Math.round(v * 10) / 10).toLocaleString('cs') : Math.round(v)}\u00a0%`, A.n]; };
/** 1 kus, 2 kusy, 5 kusů těla */
export const bodies = (n: number): string => (n === 1 ? 'kus těla' : n > 1 && n < 5 ? 'kusy těla' : 'kusů těla');
/** What the slot itself gives. */
export function main(i: Item): { k: keyof Stats; v: number; t: string; n: string }[] { const P = power(i), p = (v: number): string => `+${v < 10 ? (Math.round(v * 10) / 10).toLocaleString('cs') : Math.round(v)}\u00a0%`; switch (BASES[i.k].slot) { case 'hlava': { const v = Math.max(1, Math.round(P * 0.055)); return [{ k: 'cap', v, t: `+${v}`, n: bodies(v) }]; } case 'trup': return [{ k: 'tough', v: P * 0.0055, t: p(P * 0.55), n: 'odolnost kusů' }]; case 'pesti': return [{ k: 'punch', v: P * 0.0065, t: p(P * 0.65), n: 'síla pěstí' }]; case 'nohy': return [{ k: 'armor', v: Math.min(0.3, P * 0.0008), t: p(Math.min(30, P * 0.08)), n: 'zbroj' }, { k: 'speed', v: Math.min(0.15, P * 0.0004), t: p(Math.min(15, P * 0.04)), n: 'rychlost běhu' }]; case 'srdce': return [{ k: 'burst', v: P * 0.0065, t: p(P * 0.65), n: 'síla rozpadu' }]; case 'pojivo': return [{ k: 'recall', v: P * 0.007, t: p(P * 0.7), n: 'síla návratu' }, { k: 'elem', v: P * 0.0035, t: p(P * 0.35), n: 'síla živlů' }]; case 'druh': return [{ k: 'ally', v: P * 0.009, t: p(P * 0.9), n: 'síla spojenců' }]; default: return [{ k: 'dmg', v: P * 0.0035, t: p(P * 0.35), n: 'všechno poškození' }, { k: 'abp', v: P * 0.0025, t: p(P * 0.25), n: 'síla schopností' }]; } }
export function roll(R: Rng, k: string, r: Rar, lv = 1): Item { const b = BASES[k], P = POOL[b.slot].slice(), a: [string, number][] = []; r = Math.max(r, b.min ?? 0) as Rar; while (a.length < AN[r] && P.length) { const i = R.int(P.length); a.push([P[i], Math.round(R.next() * 100) / 100]); P.splice(i, 1); } return { id: 0, k, r, lv: clamp(lv, 1, lvCap(r)), a, n: 1 }; }
/** A Mastery piece counts twice. */
export const setCount = (i: Item): number => (i.r === 4 ? 2 : 1);
/** In which of the four sets he holds the gifts of a style: each is as good as the weakest of the pieces it needs. */
export function degrees(on: (Item | null)[], id: string): Record<Cnt, number> { const T: number[] = []; for (const i of on) if (i && BASES[i.k].set === id) for (let n = 0; n < setCount(i); n++) T.push(BASES[i.k].t!); T.sort((a, b) => b - a); return { 2: T[1] ?? 0, 4: T[3] ?? 0, 5: T[4] ?? 0 }; }
/** Everything he wears together. `perm` comes from the workshop. */
export function loadout(on: (Item | null)[], perm: Partial<Record<keyof Stats, number>> = {}, clay = 14): Load {
  const L: Load = { add: { ...perm }, weapon: 'hlina', sem: 'hlina', srdce: 'balvan', sets: {}, deg: {}, uni: [], clay, words: {}, look: {}, znaky: [], druh: '' }, add = (k: keyof Stats, v: number): void => { L.add[k] = (L.add[k] ?? 0) + v; }, word = (k: string, n: number): void => { L.words[k] = (L.words[k] ?? 0) + n; };
  for (const i of on) { if (!i) continue; const b = BASES[i.k]; L.look![b.slot] = [i.k, i.r]; for (const m of main(i)) add(m.k, m.v); for (const [k, q] of i.a) { const A = AFF[k], v = affVal(i, k, q); add(A.k, A.flat ? v : (A.neg ? -v : v) / 100); } if (b.set) L.sets[b.set] = (L.sets[b.set] ?? 0) + setCount(i); if (b.weapon) L.weapon = b.weapon; if (b.abil) { if (b.slot === 'sem') L.sem = b.abil; else L.srdce = b.abil; } if (b.flag) L.uni.push(b.flag); for (const k in b.add) add(k as keyof Stats, b.add[k as keyof Stats]!); for (const k in b.words) word(k, b.words[k]); if (b.pal) L.druh = b.pal; if (b.pal === 'kocour') add('luck', 0.12); }
  for (const s in L.sets) { const D = degrees(on, s); for (const n of CNT) { const d = D[n]; if (!d) continue; const G = SETS[s].gift[n], use = (e: Eff): void => { for (const [k, i, c, q] of e.add) add(k, i < 0 ? c : (q * G.v[i][d - 1]) / 100); for (const [k, l] of e.words) word(k, l[d - 1]); }; L.uni.push(s + n); L.deg![s + n] = d; use(G.eff); if (d >= G.at) use(G.peff); } } return L;
}
export const totalPower = (on: (Item | null)[]): number => on.reduce((a, i) => a + (i ? power(i) : 0), 0);
/** Strength that makes a mission at this hour fair. */
export const fairPower = (hour: number, floors: number): number => Math.round((30 + 40 * (hour - 1) + 3.4 * (hour - 1) ** 2) * (0.8 + 0.04 * Math.min(8, floors)));

/* ───────────── chances ───────────── */
/** Odds of the five rarities; `luck` 1 = plain. */
export function odds(luck: number): number[] { const e = 1.6 * (luck - 1), w = [100, 26 * (1 + e * 0.55), 5.2 * (1 + e), 0.55 * (1 + e * 1.7), 0.03 * (1 + e * 2.6)], L = clamp((luck - 1.3) / 0.5, 0, 1); /* the best things only fall deep down */ w[4] *= L; w[0] = Math.max(18, 100 - e * 13); const t = w.reduce((a, b) => a + b, 0); return w.map(x => x / t); }
export const rollRar = (R: Rng, luck: number, min: Rar = 0): Rar => Math.max(min, R.weigh(odds(luck))) as Rar;
/** How well a mission pays in rarity. */
export const missionLuck = (m: Mission): number => 1 + 0.06 * (m.hour - 1) + (m.floors <= 3 ? 0 : m.floors <= 5 ? 0.25 : 0.7) + (m.kind === 'lov' ? 0.5 : m.kind === 'propast' ? 0.3 : 0) + m.mods.reduce((a, k) => a + (MODS[k]?.loot ?? 0), 0);
export interface Chance { k: string; p: number }
const hsh = (n: number): number => { const R = new Rng(n); return R.next(); };
const PARTS = ['hlava', 'trup', 'pesti', 'nohy', 'srdce'];
/** Which of the four sets drop at this hour; `u` is chance. */
export const tierAt = (h: number, u: number): Tier => (h < 2 ? 1 : h < 3 ? (u < 0.55 ? 2 : 1) : h < 6 ? 2 : h < 8 ? (u < 0.5 ? 3 : 2) : h < 12 ? 3 : u < (h < 15 ? 0.2 : 0.34) ? 4 : 3);
/** Which sets a mission gives: known from its offer, otherwise from its number. */
export const setsOf = (m: Mission): string[] => { const S = (m.sets ?? []).filter(k => SADY[k]); if (S.length) return S; const L = REG_SETS[m.region] ?? REG_SETS[0], i = Math.floor(hsh(m.seed + 11) * L.length), j = (i + 1 + Math.floor(hsh(m.seed + 13) * (L.length - 1))) % L.length; return [L[i] + tierAt(m.hour, hsh(m.seed + 7)), L[j] + tierAt(m.hour, hsh(m.seed + 8))]; };
/** Items this very mission can give, with the chance of each. Known before setting out. */
export function dropTable(m: Mission): Chance[] {
  const S = setsOf(m), my = REG_SETS[m.region], lov = m.kind === 'lov', deep = m.kind === 'propast', a = Math.floor(hsh(m.seed) * 5), len = deep ? 1 : m.floors <= 3 ? 0.62 : m.floors <= 5 ? 1 : 1.6, hr = 1 + 0.02 * (m.hour - 1), o: Chance[] = [], add = (k: string, p: number): void => { if (!o.some(c => c.k === k)) o.push({ k, p: Math.min(0.9, p * len * hr) }); };
  S.forEach((s, i) => { const f = (a + i * 2 + Math.floor(hsh(m.seed + 1 + i) * 2)) % 5; add(`${PARTS[f]}_${s}`, i ? 0.34 : 0.4); if (!i && m.floors > 3) add(`${PARTS[(f + 1 + Math.floor(hsh(m.seed + 9) * 3)) % 5]}_${s}`, 0.24); });
  /* lords keep something better than what lies around at this hour */ if (m.myth || lov || deep) add(`${PARTS[Math.floor(hsh(m.seed + 3) * 5)]}_${my[Math.floor(hsh(m.seed + 5) * my.length)]}${Math.min(4, tierAt(m.hour, 1) + 1)}`, lov ? 0.36 : 0.16);
  const K = KUSY.filter(q => q.region <= m.region); add(K[Math.floor(hsh(m.seed + 21) * K.length)].id, 0.34); const T = LOOSE.filter(q => q.region <= m.region); for (let i = 0; i < (m.floors > 5 ? 2 : 1) && T.length; i++) add(T.splice(Math.floor(hsh(m.seed + 2 + i * 5) * T.length), 1)[0].id, 0.2);
  const U = B.filter(q => q.id.startsWith('u_') && q.region === m.region); if (U.length && (lov || deep)) o.push({ k: U[Math.floor(hsh(m.seed + 4) * U.length)].id, p: Math.min(0.6, 0.14 * hr) }); return o;
}
/** Chances of rare stones on a mission. */
export function gemChance(m: Mission): Chance[] { const h = m.hour, len = Math.min(3, m.floors / 5), boss = m.kind === 'lov'; return [{ k: 'granat', p: Math.min(1, 0.7 + 0.1 * m.floors) }, { k: 'vltavin', p: Math.min(1, (boss ? 0.55 : 0.04) + 0.035 * Math.max(0, h - 2) * len) }, { k: 'lapis', p: Math.min(1, h < 7 ? 0 : (boss ? 0.2 : 0.01) + 0.025 * (h - 7) * len) }, { k: REGIONS[m.region].tr, p: boss ? 1 : 1 - (m.kind === 'hnizda' ? 0.6 ** (3 * m.floors) : m.kind === 'propast' ? 0.05 : 0.83 ** (m.kind === 'straz' ? m.floors * 2.4 : 1 + m.floors * (h >= 5 ? 1.1 : 0.35))) }].filter(c => c.p > 0.005); }
void MI; void RAR; void REGIONS;
