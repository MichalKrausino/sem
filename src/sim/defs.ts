// What exists in the game: materials, inhabitants, words, regions, missions. Only data and texts.
import type { Shape } from './cave.js';

/* ───────────── materials ───────────── */
export type Rar = 0 | 1 | 2 | 3 | 4;
export const RAR = ['Common', 'Rare', 'Epic', 'Legendary', 'Mastery'] as const;
export interface Mat { id: string; n: string; /** in the second case, "3 kusy čeho" */ g: string; dur: number; pow: number; tier: Rar; c: number; glow: number; mesh: string[]; metal: number; rough: number; d: string }
const M = (id: string, n: string, g: string, dur: number, pow: number, tier: Rar, c: number, glow: number, mesh: string[], metal: number, rough: number, d: string): Mat => ({ id, n, g, dur, pow, tier, c, glow, mesh, metal, rough, d });
export const MATS: Mat[] = [
  M('hlina', 'Hlína', 'hlíny', 10, 1, 0, 0xb08a66, 0xff8a3c, ['hrouda', 'kus0', 'kus2'], 0, 0.95, 'Základ těla. Nabalí se sama.'),
  M('kamen', 'Kámen', 'kamene', 14, 1.1, 0, 0x8f9096, 0xff8a3c, ['kus0', 'kus1', 'kus2', 'kus3', 'plat'], 0, 0.88, 'Vydrží víc než hlína.'),
  M('uhli', 'Uhlí', 'uhlí', 8, 1.15, 0, 0x2b2726, 0xff5a1e, ['kus1', 'kus3'], 0, 0.6, 'Při rozpadu zapálí, koho zasáhne.'),
  M('zelezo', 'Železo', 'železa', 21, 1.5, 1, 0x9a8a82, 0xff7a3a, ['nuget', 'plat', 'slitek'], 1, 0.44, 'Tvrdé a těžké. Odhazuje nepřátele.'),
  M('stribro', 'Stříbro', 'stříbra', 15, 1.35, 1, 0xdfe7f2, 0x9cc8ff, ['nuget', 'krystal', 'slitek'], 1, 0.25, 'Častěji zasáhne kriticky a zpomaluje.'),
  M('med', 'Měď', 'mědi', 15, 1.2, 1, 0xd9733c, 0x55f0c0, ['nuget', 'plat', 'slitek'], 1, 0.36, 'Přeskakují z ní blesky.'),
  M('cin', 'Cín', 'cínu', 14, 1.25, 1, 0xb9c3cf, 0x9fb4ff, ['slitek', 'nuget', 'plat'], 1, 0.3, 'Kde dopadne, zaduní zem.'),
  M('rtut', 'Rtuť', 'rtuti', 10, 1.15, 1, 0xcfd8e2, 0xc08cff, ['hrouda', 'nuget'], 1, 0.06, 'Zrychluje a otravuje.'),
  M('olovo', 'Olovo', 'olova', 32, 1.3, 1, 0x5f6b80, 0x7f9cc8, ['slitek', 'plat', 'nuget'], 1, 0.6, 'Nejodolnější kov. Omračuje.'),
  M('zlato', 'Zlato', 'zlata', 13, 2.1, 1, 0xffc53d, 0xffe08a, ['nuget', 'slitek'], 1, 0.22, 'Pálí jako slunce.'),
  M('granat', 'Český granát', 'českého granátu', 18, 2.4, 2, 0xc2142e, 0xff2f4a, ['drahokam', 'krystal'], 0.2, 0.1, 'Při rozpadu vybuchne. Potřebuješ ho na Epic.'),
  M('vltavin', 'Vltavín', 'vltavínu', 20, 3, 3, 0x4f9e2a, 0x8dff52, ['drahokam', 'krystal'], 0.1, 0.12, 'Zelené sklo z nebe. Potřebuješ ho na Legendary.'),
  M('lapis', 'Kámen mudrců', 'kamene mudrců', 26, 4, 4, 0xff5a9a, 0x7ff6ff, ['drahokam', 'krystal'], 0.3, 0.05, 'Cíl všech alchymistů. Potřebuješ ho na Mastery.'),
];
export const MI: Record<string, number> = Object.fromEntries(MATS.map((m, i) => [m.id, i]));

/* ───────────── inhabitants ───────────── */
export interface FoeDef { k: string; n: string; hp: number; sp: number; r: number; h: number; dmg: number; reach: number; wind: number; rec: number; xp: number; cost: number; mass: number; ai: 'honi' | 'strili' | 'vali' | 'hnizdo' | 'boss' | 'leti'; range?: number; shot?: string; drop?: [string, number][]; from?: number; txt: string }
const F = (k: string, n: string, o: Partial<FoeDef> & { hp: number; sp: number; r: number; dmg: number }): FoeDef => ({ k, n, h: 1, reach: 1.1, wind: 0.42, rec: 0.6, xp: 1, cost: 1, mass: 1, ai: 'honi', txt: '', ...o });
export const FOES: Record<string, FoeDef> = Object.fromEntries([
  F('krysa', 'Sklepní krysa', { hp: 15, sp: 4.5, r: 0.32, h: 0.5, dmg: 5, reach: 1.0, wind: 0.26, rec: 0.45, xp: 1, cost: 1, mass: 0.5, txt: 'Rychlá a nikdy sama.' }),
  F('permonik', 'Zblázněný permoník', { hp: 38, sp: 3.0, r: 0.4, h: 1.25, dmg: 10, reach: 1.3, wind: 0.42, rec: 0.7, xp: 2, cost: 2.4, mass: 1, drop: [['kamen', 0.35], ['*', 0.25]], txt: 'Kope do všeho, co se hýbe. V kapsách nosí rudu.' }),
  F('lampar', 'Lampář', { hp: 26, sp: 2.5, r: 0.38, h: 1.25, dmg: 9, reach: 7.5, range: 7.5, wind: 0.6, rec: 1.9, xp: 3, cost: 3.2, mass: 1, ai: 'strili', shot: 'lampa', drop: [['uhli', 0.8]], from: 1, txt: 'Hází hořící lampy. Kde dopadnou, tam hoří zem.' }),
  F('zmetek', 'Zmetek', { hp: 88, sp: 2.4, r: 0.58, h: 1.5, dmg: 17, reach: 1.7, wind: 0.6, rec: 0.9, xp: 4, cost: 4, mass: 2.4, drop: [['hlina', 1], ['hlina', 0.6], ['kamen', 0.5]], from: 1, txt: 'Golem, který se mistrovi nepovedl. Závidí ti šém.' }),
  F('chrlic', 'Chrlič', { hp: 42, sp: 3.1, r: 0.45, h: 1.3, dmg: 10, reach: 8.5, range: 8.5, wind: 0.55, rec: 1.7, xp: 3, cost: 3.6, mass: 1.2, ai: 'leti', shot: 'voda', drop: [['kamen', 0.9]], from: 2, txt: 'Létá a plive ledovou vodu.' }),
  F('kolecko', 'Orlojní kolo', { hp: 66, sp: 2.4, r: 0.55, h: 1.05, dmg: 18, reach: 9, range: 9, wind: 0.75, rec: 1.2, xp: 4, cost: 4.4, mass: 2, ai: 'vali', drop: [['zelezo', 0.9], ['zelezo', 0.4]], from: 2, txt: 'Utržené z orloje. Rozjede se po přímce a zastaví ho jen zeď.' }),
  F('hnizdo', 'Krysí hnízdo', { hp: 190, sp: 0, r: 0.95, h: 1, dmg: 0, xp: 8, cost: 0, mass: 99, ai: 'hnizdo', txt: 'Dokud stojí, lezou z něj krysy.' }),
  F('smrtka', 'Smrtka z orloje', { hp: 2300, sp: 2.3, r: 1.0, h: 4, dmg: 18, reach: 3.2, wind: 0.8, rec: 0.9, xp: 60, cost: 0, mass: 30, ai: 'boss', drop: [['zelezo', 1], ['zelezo', 1], ['zelezo', 1]], txt: 'Celá staletí odbíjela lidem čas. Teď odbije tobě.' }),
].map(f => [f.k, f]));

/** Guards: bigger, tougher, and each with its own trick. The number is Foe.el. */
export interface Guard { n: string; d: string; c: number; from: number }
export const GUARDS: Guard[] = [
  { n: '', d: '', c: 0, from: 99 }, { n: 'Strážce', d: 'Velký a silný', c: 0xff4020, from: 1 }, { n: 'Žhavý strážce', d: 'Kudy jde, tam hoří zem', c: 0xff8a1e, from: 2 }, { n: 'Obrněný strážce', d: 'Krunýř rozbije jen rozpad', c: 0x9fc4ff, from: 3 }, { n: 'Rozštěpený strážce', d: 'Po smrti se rozpadne na tři', c: 0x8dff6a, from: 4 }, { n: 'Vůdce', d: 'Ostatní kolem něj zuří', c: 0xe070ff, from: 5 }, { n: 'Hromový strážce', d: 'Volá blesky, uhýbej z kruhů', c: 0x8fd4ff, from: 6 },
];

/* ───────────── words written on the scroll ───────────── */
export type Tag = 'telo' | 'pest' | 'rozpad' | 'ohen' | 'blesk' | 'mraz' | 'jed' | 'duse' | 'stesti' | 'kletba';
export interface Word { id: string; n: string; r: Rar; max: number; t: Tag; d: (l: number) => string; not?: string }
const W = (id: string, n: string, r: Rar, max: number, t: Tag, d: (l: number) => string): Word => ({ id, n, r, max, t, d });
const pc = (x: number): string => `${Math.round(x)}\u00a0%`;
export const WORDS: Record<string, Word> = Object.fromEntries([
  W('telo', 'Tělo', 0, 5, 'telo', () => 'Uneseš o 4 kusy víc a hned dostaneš 4 kusy hlíny.'),
  W('kremen', 'Křemen', 0, 5, 'telo', () => 'Každý kus na tobě vydrží o 20\u00a0% víc.'),
  W('hlina', 'Hlína', 0, 3, 'telo', l => `Hlína se na tebe nabaluje ${['dvakrát', 'třikrát', 'čtyřikrát'][l - 1]} rychleji.`),
  W('hlad', 'Hlad', 1, 3, 'telo', l => `Za každých ${[10, 7, 5][l - 1]} zabitých ti přiroste kus těla.`),
  W('tiha', 'Tíha', 1, 3, 'telo', l => `Za každých 10 kusů na těle ubíráš o ${pc(6 * l)} víc.`),
  W('lehkost', 'Lehkost', 0, 3, 'telo', () => 'Běháš o 9\u00a0% rychleji.'),
  W('pest', 'Pěst', 0, 5, 'pest', () => 'Pěsti ubírají o 22\u00a0% víc.'),
  W('buseni', 'Bušení', 0, 5, 'pest', () => 'Bušíš o 16\u00a0% rychleji.'),
  W('dosah', 'Dosah', 0, 3, 'pest', () => 'Pěstmi dosáhneš o 18\u00a0% dál.'),
  W('otres', 'Otřes', 1, 3, 'pest', l => `Každý ${[4, 3, 2][l - 1]}. úder rozechvěje zem kolem tebe.`),
  W('vybuch', 'Výbuch', 0, 5, 'rozpad', () => 'Rozpad ubírá o 20\u00a0% víc a doletí o 8\u00a0% dál.'),
  W('spech', 'Spěch', 0, 4, 'rozpad', () => 'Rozpad se obnoví o 14\u00a0% dřív.'),
  W('navrat', 'Návrat', 1, 3, 'rozpad', () => 'Kusy, které se k tobě vracejí, ubírají o 45\u00a0% víc.'),
  W('ozvena', 'Ozvěna', 2, 3, 'rozpad', l => `Když se složíš, vybuchneš ještě jednou s ${pc(20 + 15 * l)} síly.`),
  W('dvojnik', 'Dvojník', 2, 3, 'rozpad', () => 'Po přenosu za tebou zůstane hliněný dvojník. Naláká nepřátele a vybuchne.'),
  W('vir', 'Vír', 1, 3, 'rozpad', l => `Kusy při návratu táhnou nepřátele s sebou${l > 1 ? ' ještě silněji' : ''}.`),
  W('krunyr', 'Krunýř', 1, 3, 'rozpad', l => `Po složení ti ${(0.8 + 0.6 * l).toLocaleString('cs')}\u00a0s nikdo neublíží.`),
  W('roj', 'Roj', 3, 1, 'rozpad', () => 'Rozpad má o jedno nabití víc.'),
  W('zar', 'Žár', 0, 4, 'ohen', l => `Pěsti zapalují. Oheň ubírá ${6 * l} za vteřinu.`),
  W('plamen', 'Plamen', 1, 3, 'ohen', () => 'Kde se rozpadneš, zůstane hořet zem.'),
  W('uhlik', 'Uhlík', 2, 3, 'ohen', () => 'Hořící nepřátelé při smrti vybuchnou.'),
  W('jiskra', 'Jiskra', 0, 4, 'blesk', l => `Úder pěstí přeskočí bleskem na ${l + 1} další.`),
  W('hrom', 'Hrom', 1, 4, 'blesk', l => `Po složení udeří ${l + 1} blesky do nejbližších nepřátel.`),
  W('obvod', 'Obvod', 2, 2, 'blesk', () => 'Mezi letícími kusy přeskakují výboje.'),
  W('mraz', 'Mráz', 0, 3, 'mraz', l => `Vracející se kusy zpomalí nepřátele o ${pc(20 + 12 * l)}.`),
  W('led', 'Led', 1, 3, 'mraz', l => `Pěst má ${pc(6 + 5 * l)} šanci zmrazit.`),
  W('trist', 'Tříšť', 1, 3, 'mraz', l => `Zpomaleným a zmrzlým ubíráš o ${pc(20 * l)} víc.`),
  W('jed', 'Jed', 0, 4, 'jed', l => `Kusy při rozpadu otráví. Jed ubere ${10 * l} za 4\u00a0s a sčítá se.`),
  W('nakaza', 'Nákaza', 2, 2, 'jed', () => 'Otrávený při smrti nakazí všechny kolem.'),
  W('duse', 'Duše', 2, 3, 'duse', l => `Zabitý má ${pc(6 + 5 * l)} šanci vstát a bojovat za tebe.`),
  W('straz', 'Stráž', 0, 4, 'duse', l => `Kolem tebe ${l === 1 ? 'krouží kámen' : `krouží ${l} kameny`} a drtí, koho potká.`),
  W('zvon', 'Zvon', 1, 3, 'duse', l => `Každých ${[13, 10, 7][l - 1]}\u00a0s zazní zvon a omráčí všechny blízko.`),
  W('krik', 'Křik', 0, 3, 'duse', () => 'Když přijdeš o kus těla, odhodíš všechny kolem.'),
  W('stesti', 'Štěstí', 1, 3, 'stesti', () => 'Vzácná slova i kořist padají o 18\u00a0% častěji.'),
  W('ruda', 'Ruda', 0, 3, 'stesti', () => 'Z žil vypadne o 25\u00a0% víc rudy.'),
  W('uceni', 'Učení', 0, 3, 'stesti', () => 'Jiskry duše tě naučí o 15\u00a0% víc.'),
  W('magnet', 'Magnet', 0, 3, 'stesti', () => 'Přitahuješ rudu a jiskry z o 35\u00a0% větší dálky.'),
  W('presnost', 'Přesnost', 0, 4, 'pest', () => 'O 7\u00a0% častěji zasáhneš kriticky.'),
  W('popravci', 'Popravčí', 1, 3, 'pest', l => `Kritický zásah ubere o ${pc(40 * l)} víc.`),
  W('krev', 'Krev', 2, 1, 'kletba', () => 'Ubíráš o 45\u00a0% víc, ale uneseš o čtvrtinu kusů méně.'),
  W('prazdno', 'Prázdnota', 2, 2, 'kletba', l => `Čím méně kusů máš, tím víc ubíráš. Nejvýš o ${pc(45 * l)}.`),
].map(w => [w.id, w]));

/* ───────────── regions ───────────── */
export interface Look { floor: string; wall: string; amb: number; fog: number; key: number; dust: number; wallH: number; tint: number }
export interface Region { id: string; n: string; sub: string; planet: string; sign: string; metal: string; foes: [string, number][]; boss: string; look: Look; props: [string, number][]; lights: string[]; txt: string }
export const REGIONS: Region[] = [
  { id: 'praha', n: 'Podzemí Prahy', sub: 'Sklepy, stoky a zapomenuté chodby', planet: 'Mars', sign: '♂', metal: 'zelezo', boss: 'smrtka', foes: [['krysa', 5], ['permonik', 3], ['lampar', 1.4], ['zmetek', 1.6], ['chrlic', 1.2], ['kolecko', 1.1]], props: [['sud', 5], ['bedna', 4], ['sut', 5], ['sloup', 3], ['socha', 1.5], ['alembik', 1.2], ['zvon', 0.7], ['kolovelke', 0.8]], lights: ['svice', 'pochoden'], look: { floor: 'praha_a', wall: 'praha_w', amb: 0x1b2230, fog: 0x10141d, key: 0xffa45c, dust: 0xffb978, wallH: 2.9, tint: 0xffffff }, txt: 'Orloj se zastavil a to, co jeho tikot uspával, se probudilo. Tady začínáš.' },
];

/* ───────────── missions ───────────── */
export type MisKind = 'tezba' | 'hnizda' | 'obrana' | 'lov';
export const MISSIONS: Record<MisKind, { n: string; d: string }> = {
  tezba: { n: 'Těžba', d: 'Vytěž dost rudy a dostaň se k výtahu.' },
  hnizda: { n: 'Hnízda', d: 'Rozbij všechna hnízda v každém patře.' },
  obrana: { n: 'Obrana', d: 'Drž se u tavicí pece, dokud nedotaví.' },
  lov: { n: 'Lov', d: 'Prokousej se dolů a skol pána hlubiny.' },
};
export interface Mission { /** the workshop instead of a mission: stage of every station */ home?: Record<string, number>; region: number; kind: MisKind; floors: number; hour: number; seed: number; mods: string[] }
/** What makes a mission different: a danger and what it pays. */
export interface Mod { id: string; n: string; d: string; loot: number; from: number; good?: boolean }
export const MODS: Record<string, Mod> = Object.fromEntries(([
  { id: 'zila', n: 'Bohatá ložiska', d: 'V každém patře o polovinu víc rudy.', loot: 0, from: 1, good: true }, { id: 'napisy', n: 'Nápisy na zdech', d: 'Začínáš se dvěma slovy navíc.', loot: 0, from: 2, good: true },
  { id: 'krysy', n: 'Přemnožení', d: 'Nepřátel je o třetinu víc.', loot: 0.25, from: 2 }, { id: 'tma', n: 'Hustá tma', d: 'Tvoje světlo dosvítí jen na pár kroků.', loot: 0.25, from: 2 }, { id: 'silni', n: 'Strážci', d: 'V každém patře čeká silný strážce.', loot: 0.35, from: 3 }, { id: 'krehky', n: 'Křehká hlína', d: 'Kusy na tobě vydrží o čtvrtinu míň.', loot: 0.35, from: 4 }, { id: 'zurivi', n: 'Zuřivci', d: 'Nepřátelé jsou o pětinu rychlejší.', loot: 0.4, from: 5 }, { id: 'mlceni', n: 'Mlčení', d: 'Schopnosti se obnovují dvakrát pomaleji.', loot: 0.3, from: 6 },
] as Mod[]).map(m => [m.id, m]));
/** Where the stations of the workshop stand: x, y, turn. */
export const PLACES: Record<string, [number, number, number]> = { pec: [-6.4, -4.4, 0.12], kovadlina: [-4.2, -1.5, 0.35], orloj: [0, -6.2, 0], skriptorium: [6.4, -4.6, -0.12], alembik: [10.6, -1.6, -0.5], permonici: [-11.2, -1.4, 0.6], hliniste: [-6.6, 2.7, 0.2], sachta: [5.6, 2.4, 0] };
export const PART: Record<string, string> = { pec: 'pec', kovadlina: 'kov', orloj: 'orl', skriptorium: 'skr', alembik: 'ale', permonici: 'per', hliniste: 'hli' };
export const SHAPES: Shape[] = ['sin', 'dvoj', 'prsten', 'chodba', 'kriz'];
/** What waits behind the next shaft. */
export type Door = 'vyhen' | 'zila' | 'slovo' | 'truhla' | 'prokleti' | 'vytah' | 'boss';
export const DOORS: Record<Door, { n: string; d: string }> = {
  vyhen: { n: 'Výheň', d: 'Celé tělo a jedna pečeť' },
  zila: { n: 'Bohatá žíla', d: 'Dvakrát víc rudy' },
  slovo: { n: 'Nápis', d: 'Slovo navíc' },
  truhla: { n: 'Truhla', d: 'Kus výbavy nebo drahokam' },
  prokleti: { n: 'Prokletá síň', d: 'Silný strážce, vzácná kořist' },
  vytah: { n: 'Výtah', d: 'Domů s kořistí' },
  boss: { n: 'Dno', d: 'Tady čeká pán hlubiny' },
};
