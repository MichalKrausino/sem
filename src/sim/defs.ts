// What exists in the game: materials, inhabitants, words, regions, missions. Only data and texts.
import type { Shape } from './cave.js';

/* ───────────── materials ───────────── */
export type Rar = 0 | 1 | 2 | 3 | 4;
export const RAR = ['Common', 'Rare', 'Epic', 'Legendary', 'Mastery'] as const;
export interface Mat { id: string; n: string; /** in the second case, "3 kusy čeho" */ g: string; dur: number; pow: number; tier: Rar; c: number; glow: number; mesh: string[]; metal: number; rough: number; d: string; /** trophy: never part of the body */ tr?: boolean }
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
  ...([
    ['poklicka', 'Vodníkova poklička', 'vodníkových pokliček', 0x3f8f6c, 0x4dffc8, 0, 0.25, 'Pod ní vodník držel duši. Teď je prázdná a táhne z ní zima.'], ['lebka', 'Umrlčí lebka', 'umrlčích lebek', 0xe2d8bc, 0xdcff8a, 0, 0.6, 'Havíř, který si pamatuje cestu dolů.'], ['tesak', 'Vlčí tesák', 'vlčích tesáků', 0xe8dcc4, 0xff4630, 0, 0.4, 'Ještě teplý.'], ['rad', 'Cínový řád', 'cínových řádů', 0xbcc6d4, 0x6fa8ff, 1, 0.3, 'Za statečnost v bitvě, která se nekonala.'], ['strep', 'Střep zrcadla', 'střepů zrcadla', 0xd8e2f0, 0xe8f0ff, 1, 0.04, 'Díváš se do něj a on uhne pohledem.'], ['zub', 'Zub z hlubiny', 'zubů z hlubiny', 0xb8a8c8, 0xb04cff, 0, 0.35, 'Větší než tvoje pěst.'], ['pecetc', 'Císařská pečeť', 'císařských pečetí', 0xc22848, 0xff5a90, 0, 0.3, 'Stvrzuje, že všechno tady patří jemu.'], ['prach', 'Hvězdný prach', 'hvězdného prachu', 0x86e052, 0xa8ff60, 0.2, 0.2, 'Padal patnáct milionů let. Hřeje v dlani.'],
  ] as const).map(([id, n, g, c, glow, metal, rough, d]) => ({ ...M(id, n, g, 20, 2, 2, c, glow, ['tr_' + id], metal, rough, d), tr: true })),
];
export const MI: Record<string, number> = Object.fromEntries(MATS.map((m, i) => [m.id, i]));

/* ───────────── inhabitants ───────────── */
export interface FoeDef { k: string; n: string; hp: number; sp: number; r: number; h: number; dmg: number; reach: number; wind: number; rec: number; xp: number; cost: number; mass: number; ai: 'honi' | 'strili' | 'vali' | 'hnizdo' | 'boss' | 'leti' | 'skoc' | 'podzem' | 'leci' | 'bubnuje' | 'prcha'; /** what is special about it */ tr?: 'vstane' | 'deli' | 'stit' | 'duch' | 'stopa' | 'socha'; /** size of the figure */ vel?: number; /** how many come together */ pack?: number; /** height of the jump */ up?: number; /** flies over things */ fly?: boolean; range?: number; shot?: string; drop?: [string, number][]; from?: number; txt: string }
const F = (k: string, n: string, o: Partial<FoeDef> & { hp: number; sp: number; r: number; dmg: number }): FoeDef => ({ k, n, h: 1, reach: 1.1, wind: 0.42, rec: 0.6, xp: 1, cost: 1, mass: 1, ai: 'honi', txt: '', ...o });
export const FOES: Record<string, FoeDef> = Object.fromEntries([
  F('krysa', 'Sklepní krysa', { hp: 15, sp: 4.5, r: 0.32, h: 0.5, dmg: 5, reach: 1.0, wind: 0.26, rec: 0.45, xp: 1, cost: 1, mass: 0.5, pack: 4, txt: 'Rychlá a nikdy sama.' }),
  F('permonik', 'Zblázněný permoník', { hp: 38, sp: 3.0, r: 0.4, h: 1.25, dmg: 10, reach: 1.3, wind: 0.42, rec: 0.7, xp: 2, cost: 2.4, mass: 1, drop: [['kamen', 0.35], ['*', 0.25]], txt: 'Kope do všeho, co se hýbe. V kapsách nosí rudu.' }),
  F('lampar', 'Lampář', { hp: 26, sp: 2.5, r: 0.38, h: 1.25, dmg: 9, reach: 7.5, range: 7.5, wind: 0.6, rec: 1.9, xp: 3, cost: 3.2, mass: 1, ai: 'strili', shot: 'lampa', drop: [['uhli', 0.8]], from: 1, txt: 'Hází hořící lampy. Kde dopadnou, tam hoří zem.' }),
  F('zmetek', 'Zmetek', { hp: 88, sp: 2.4, r: 0.58, h: 1.5, dmg: 17, reach: 1.7, wind: 0.6, rec: 0.9, xp: 4, cost: 4, mass: 2.4, drop: [['hlina', 1], ['hlina', 0.6], ['kamen', 0.5]], from: 1, txt: 'Golem, který se mistrovi nepovedl. Závidí ti šém.' }),
  F('chrlic', 'Chrlič', { hp: 42, sp: 3.1, r: 0.45, h: 1.3, dmg: 10, reach: 8.5, range: 8.5, wind: 0.55, rec: 1.7, xp: 3, cost: 3.6, mass: 1.2, ai: 'leti', shot: 'voda', drop: [['kamen', 0.9]], from: 2, fly: true, txt: 'Létá a plive ledovou vodu.' }),
  F('kolecko', 'Orlojní kolo', { hp: 66, sp: 2.4, r: 0.55, h: 1.05, dmg: 18, reach: 9, range: 9, wind: 0.75, rec: 1.2, xp: 4, cost: 4.4, mass: 2, ai: 'vali', drop: [['zelezo', 0.9], ['zelezo', 0.4]], from: 2, txt: 'Utržené z orloje. Rozjede se po přímce a zastaví ho jen zeď.' }),
  F('hnizdo', 'Krysí hnízdo', { hp: 190, sp: 0, r: 0.95, h: 1, dmg: 0, xp: 8, cost: 0, mass: 99, ai: 'hnizdo', txt: 'Dokud stojí, lezou z něj krysy.' }),
  F('skritek', 'Zlatý skřítek', { hp: 120, sp: 5.3, r: 0.4, h: 1.2, dmg: 0, xp: 10, cost: 0, mass: 1.4, ai: 'prcha', drop: [['*', 1], ['*', 1], ['granat', 1], ['granat', 0.5]], txt: 'Má plný pytel a utíká. Kdo ho chytí, ten si nechá všechno.' }),
  F('hnizdo_kutna', 'Netopýří sluj', { hp: 190, sp: 0, r: 0.95, h: 1, dmg: 0, xp: 8, cost: 0, mass: 99, ai: 'hnizdo', txt: 'Dokud stojí, vyletují z ní netopýři.' }),
  F('hnizdo_krkonose', 'Vlčí doupě', { hp: 200, sp: 0, r: 0.95, h: 1, dmg: 0, xp: 8, cost: 0, mass: 99, ai: 'hnizdo', txt: 'Vlci se do něj vracejí spát a z něj vybíhají lovit.' }),
  F('hnizdo_cinovec', 'Krabice s vojáčky', { hp: 200, sp: 0, r: 0.95, h: 1, dmg: 0, xp: 8, cost: 0, mass: 99, ai: 'hnizdo', txt: 'Na víku stojí 50 kusů. Uvnitř je jich víc.' }),
  F('hnizdo_jedova', 'Rtuťový pramen', { hp: 190, sp: 0, r: 0.95, h: 1, dmg: 0, xp: 8, cost: 0, mass: 99, ai: 'hnizdo', txt: 'Vyvěrají z něj kapky a každá má hlad.' }),
  F('hnizdo_brezove', 'Díra macarátů', { hp: 200, sp: 0, r: 0.95, h: 1, dmg: 0, xp: 8, cost: 0, mass: 99, ai: 'hnizdo', txt: 'Vede do vody, kterou nikdo neviděl.' }),
  F('hnizdo_jilove', 'Broučí úl', { hp: 200, sp: 0, r: 0.95, h: 1, dmg: 0, xp: 8, cost: 0, mass: 99, ai: 'hnizdo', txt: 'Zlatý, bzučí a je plný brouků.' }),
  F('smrtka', 'Smrtka z orloje', { hp: 2300, sp: 2.3, r: 1.0, h: 4, dmg: 18, reach: 3.2, wind: 0.8, rec: 0.9, xp: 60, cost: 0, mass: 30, ai: 'boss', drop: [['zelezo', 1], ['zelezo', 1], ['zelezo', 1]], txt: 'Celá staletí odbíjela lidem čas. Teď odbije tobě.' }),
  /* Kutná Hora */
  F('netopyr', 'Netopýr', { hp: 11, sp: 5.2, r: 0.3, h: 1.2, dmg: 5, reach: 0.95, wind: 0.24, rec: 0.5, xp: 1, cost: 0.9, mass: 0.4, pack: 4, fly: true, txt: 'Hejno, které slyší každý tvůj krok.' }),
  F('kostlivec', 'Mrtvý havíř', { hp: 34, sp: 3.2, r: 0.38, h: 1.3, dmg: 10, reach: 1.3, wind: 0.4, rec: 0.65, xp: 2, cost: 2.2, mass: 0.9, vel: 1.08, tr: 'vstane', drop: [['*', 0.3], ['uhli', 0.2]], txt: 'Kdo ho umlátí pěstmi, uvidí ho vstát znovu. Rozpad ho rozpráší nadobro.' }),
  F('lebka', 'Kutálející se lebka', { hp: 20, sp: 3.6, r: 0.36, h: 0.7, dmg: 11, reach: 6.5, range: 6.5, wind: 0.42, rec: 0.8, xp: 2, cost: 1.8, mass: 0.7, ai: 'skoc', up: 1.3, txt: 'Odrazí se a skočí po tobě.' }),
  F('mincir', 'Mincíř', { hp: 40, sp: 2.4, r: 0.42, h: 1.3, dmg: 9, reach: 8, range: 8, wind: 0.55, rec: 1.7, xp: 3, cost: 3.4, mass: 1.3, ai: 'strili', shot: 'mince', vel: 1.05, from: 1, drop: [['*', 1], ['*', 0.5]], txt: 'Hází stříbrné groše. Od stěn se odrážejí.' }),
  F('kostej', 'Kostěj', { hp: 105, sp: 2.3, r: 0.6, h: 1.7, dmg: 19, reach: 1.85, wind: 0.65, rec: 1, xp: 5, cost: 4.6, mass: 2.6, vel: 1.08, from: 1, drop: [['*', 0.8], ['kamen', 0.5]], txt: 'Složený z kostí celé šachty. Pomalý, ale jeho rána láme sloupy.' }),
  F('lustr', 'Kostěný lustr', { hp: 2350, sp: 2.4, r: 1.25, h: 3, dmg: 18, reach: 3, wind: 0.8, rec: 0.9, xp: 60, cost: 0, mass: 40, ai: 'boss', drop: [['*', 1], ['*', 1], ['*', 1]], txt: 'Visel nad oltářem a poslouchal modlitby. Teď spadl z řetězu.' }),
  /* Krkonoše */
  F('vlk', 'Vlk', { hp: 24, sp: 4.7, r: 0.36, h: 0.75, dmg: 8, reach: 5.2, range: 5.2, wind: 0.36, rec: 0.6, xp: 1, cost: 1.5, mass: 0.8, ai: 'skoc', vel: 1.35, pack: 3, up: 0.9, txt: 'Smečka se rozestoupí a skočí naráz.' }),
  F('bludicka', 'Bludička', { hp: 24, sp: 3.0, r: 0.34, h: 1.3, dmg: 9, reach: 7.5, range: 7.5, wind: 0.5, rec: 1.9, xp: 2, cost: 2.4, mass: 0.5, ai: 'leti', shot: 'svetlo', fly: true, txt: 'Její světýlko tě chvíli honí, než zhasne.' }),
  F('korenac', 'Kořenáč', { hp: 52, sp: 1.6, r: 0.45, h: 1.1, dmg: 14, reach: 9, range: 9, wind: 0.6, rec: 1.8, xp: 3, cost: 3.4, mass: 2.4, ai: 'strili', shot: 'koren', vel: 1.1, from: 1, drop: [['uhli', 0.9]], txt: 'Kořeny ti vyrazí přímo pod nohama. Nestůj.' }),
  F('kamenak', 'Kameňák', { hp: 115, sp: 1.9, r: 0.62, h: 1.6, dmg: 19, reach: 8.5, range: 8.5, wind: 0.75, rec: 1.9, xp: 5, cost: 4.8, mass: 3.2, ai: 'strili', shot: 'kamen', vel: 1.12, from: 1, drop: [['kamen', 1], ['kamen', 1], ['*', 0.5]], txt: 'Kus hory, který se naštval. Hází balvany.' }),
  F('jezinka', 'Jezinka', { hp: 42, sp: 2.9, r: 0.36, h: 1.3, dmg: 0, reach: 6, range: 8, wind: 0.6, rec: 2.4, xp: 4, cost: 3.6, mass: 0.9, ai: 'leci', vel: 1.1, from: 2, drop: [['*', 0.8]], txt: 'Neútočí. Uzdravuje ostatní, dokud ji nenajdeš.' }),
  F('krakonos', 'Krakonoš', { hp: 2500, sp: 2.3, r: 1.05, h: 3.6, dmg: 18, reach: 3.4, wind: 0.8, rec: 0.9, xp: 60, cost: 0, mass: 40, ai: 'boss', drop: [['*', 1], ['*', 1], ['*', 1]], txt: 'Pán hor. Měď z Obřího dolu patří jemu a ty ses nezeptal.' }),
  /* Cínovec */
  F('vojacek', 'Cínový vojáček', { hp: 22, sp: 3.5, r: 0.34, h: 1.2, dmg: 7, reach: 1.45, wind: 0.32, rec: 0.55, xp: 1, cost: 1.4, mass: 0.9, drop: [['*', 0.1]], pack: 3, txt: 'Bajonet dopředu a nikdy nezastavit.' }),
  F('strelec', 'Cínový střelec', { hp: 24, sp: 2.8, r: 0.34, h: 1.2, dmg: 11, reach: 9.5, range: 9.5, wind: 0.8, rec: 1.7, xp: 2, cost: 2.6, mass: 0.9, ai: 'strili', shot: 'kula', from: 1, drop: [['*', 0.25]], txt: 'Míří dlouho, ale rychleji než běžíš.' }),
  F('bubenik', 'Bubeník', { hp: 38, sp: 3.0, r: 0.38, h: 1.25, dmg: 0, reach: 7, range: 7, wind: 0.5, rec: 2, xp: 3, cost: 3, mass: 1, ai: 'bubnuje', from: 1, drop: [['*', 0.8]], txt: 'Dokud bubnuje, ostatní pochodují rychleji.' }),
  F('granatnik', 'Granátník', { hp: 46, sp: 2.5, r: 0.42, h: 1.4, dmg: 17, reach: 7.5, range: 7.5, wind: 0.65, rec: 1.9, xp: 3, cost: 3.6, mass: 1.3, ai: 'strili', shot: 'bomba', vel: 1.12, from: 1, drop: [['uhli', 1], ['*', 0.4]], txt: 'Bomba dopadne a chvíli syčí. To je tvoje chvíle.' }),
  F('husar', 'Husar na houpacím koni', { hp: 74, sp: 2.8, r: 0.55, h: 1.6, dmg: 19, reach: 9.5, range: 9.5, wind: 0.7, rec: 1.2, xp: 4, cost: 4.4, mass: 2.2, ai: 'vali', from: 2, drop: [['*', 0.9], ['*', 0.4]], txt: 'Rozhoupe se a vyrazí. Zastaví ho až zeď.' }),
  F('delo', 'Živé dělo', { hp: 92, sp: 1.3, r: 0.6, h: 1, dmg: 22, reach: 11, range: 11, wind: 0.9, rec: 2.4, xp: 5, cost: 5, mass: 3.4, ai: 'strili', shot: 'koule_d', from: 2, drop: [['*', 1], ['zelezo', 0.6]], txt: 'Střílí přes celou síň. Zblízka je bezbranné.' }),
  F('general', 'Cínový generál', { hp: 2450, sp: 3.0, r: 1.15, h: 3.2, dmg: 18, reach: 3.4, wind: 0.8, rec: 0.9, xp: 60, cost: 0, mass: 40, ai: 'boss', drop: [['*', 1], ['*', 1], ['*', 1]], txt: 'Vyhrál všechny bitvy na stole. Teď chce opravdovou.' }),
  /* Jedová hora */
  F('kapka', 'Rtuťová kapka', { hp: 36, sp: 3.2, r: 0.42, h: 0.8, dmg: 8, reach: 1.15, wind: 0.36, rec: 0.6, xp: 1, cost: 1.9, mass: 1, tr: 'deli', drop: [['*', 0.15]], pack: 2, txt: 'Rozbiješ jednu a máš dvě.' }),
  F('pavouk', 'Jedový pavouk', { hp: 28, sp: 4.3, r: 0.4, h: 0.6, dmg: 10, reach: 5.6, range: 5.6, wind: 0.4, rec: 0.7, xp: 2, cost: 2, mass: 0.8, ai: 'skoc', up: 1.7, txt: 'Skáče z dálky a umí to i mezi sloupy.' }),
  F('travic', 'Travič', { hp: 40, sp: 2.5, r: 0.38, h: 1.35, dmg: 11, reach: 7.5, range: 7.5, wind: 0.6, rec: 2, xp: 3, cost: 3.4, mass: 1, ai: 'strili', shot: 'banka', vel: 1.08, from: 1, drop: [['*', 0.8], ['uhli', 0.4]], txt: 'Kde se jeho baňka rozbije, tam se nedá stát.' }),
  F('zrcadlak', 'Zrcadlový rytíř', { hp: 96, sp: 2.4, r: 0.56, h: 1.7, dmg: 17, reach: 1.9, wind: 0.6, rec: 0.95, xp: 5, cost: 4.6, mass: 2.6, tr: 'stit', from: 1, drop: [['*', 1], ['*', 0.4]], txt: 'Štít odrazí pěsti zepředu. Rozpad ne.' }),
  F('rtutnik', 'Rtuťový dvojník', { hp: 2450, sp: 3.1, r: 0.95, h: 2.8, dmg: 18, reach: 3, wind: 0.7, rec: 0.8, xp: 60, cost: 0, mass: 40, ai: 'boss', drop: [['*', 1], ['*', 1], ['*', 1]], txt: 'Hora se na tebe dívala a naučila se být tebou.' }),
  /* Březové Hory */
  F('duch', 'Duch havíře', { hp: 26, sp: 3.4, r: 0.36, h: 1.3, dmg: 9, reach: 1.2, wind: 0.38, rec: 0.6, xp: 2, cost: 1.9, mass: 0.6, tr: 'duch', vel: 1.08, drop: [['uhli', 0.25]], txt: 'Projde stěnou. Když zbledne, pěst ho mine.' }),
  F('macarat', 'Macarát', { hp: 32, sp: 3.9, r: 0.38, h: 0.6, dmg: 11, reach: 5.8, range: 5.8, wind: 0.42, rec: 0.7, xp: 2, cost: 2.2, mass: 1.1, ai: 'skoc', up: 0.3, txt: 'Slepý a bílý. Slyší tě kroky přes celou chodbu.' }),
  F('vrtak', 'Vrták', { hp: 64, sp: 2.8, r: 0.46, h: 0.9, dmg: 17, reach: 9, range: 9, wind: 0.5, rec: 1.2, xp: 4, cost: 4, mass: 2, ai: 'podzem', from: 1, drop: [['*', 0.8], ['zelezo', 0.5]], txt: 'Zavrtá se a vyrazí pod tebou.' }),
  F('olovenec', 'Olověný kovář', { hp: 135, sp: 1.9, r: 0.64, h: 1.7, dmg: 23, reach: 2.05, wind: 0.8, rec: 1.1, xp: 5, cost: 5, mass: 3.6, vel: 1.06, from: 1, drop: [['*', 1], ['*', 0.6]], txt: 'Kladivo zvedá dlouho. Když dopadne, buď jinde.' }),
  F('pozirac', 'Požírač', { hp: 2550, sp: 3.0, r: 1.2, h: 2.4, dmg: 19, reach: 3, wind: 0.8, rec: 0.9, xp: 60, cost: 0, mass: 60, ai: 'boss', drop: [['*', 1], ['*', 1], ['*', 1]], txt: 'Vykousal celý důl zespodu. Má pořád hlad.' }),
  /* Jílové */
  F('brouk', 'Zlatý brouk', { hp: 16, sp: 5.0, r: 0.3, h: 0.45, dmg: 6, reach: 0.95, wind: 0.24, rec: 0.42, xp: 1, cost: 1, mass: 0.6, drop: [['*', 0.06]], pack: 4, txt: 'Kde je zlato, tam jsou i oni.' }),
  F('zlatokop', 'Zlatokop', { hp: 44, sp: 3.7, r: 0.38, h: 1.25, dmg: 11, reach: 1.35, wind: 0.36, rec: 0.55, xp: 2, cost: 2.4, mass: 1.2, vel: 1.05, drop: [['*', 0.35]], txt: 'Chtěl všechno zlato. Dostal ho i pod kůži.' }),
  F('plamenec', 'Plamenec', { hp: 36, sp: 3.6, r: 0.36, h: 1.1, dmg: 9, reach: 1.15, wind: 0.34, rec: 0.6, xp: 2, cost: 2.6, mass: 0.7, tr: 'stopa', from: 1, drop: [['uhli', 0.7]], pack: 2, txt: 'Kudy tančí, tam hoří.' }),
  F('knez', 'Kněz slunce', { hp: 44, sp: 2.4, r: 0.38, h: 1.4, dmg: 17, reach: 9.5, range: 9.5, wind: 0.85, rec: 2, xp: 4, cost: 3.8, mass: 1, ai: 'strili', shot: 'paprsek', vel: 1.1, from: 1, drop: [['*', 0.8]], txt: 'Paprsek vidíš předem. Uhni z čáry.' }),
  F('zlatak', 'Zlatá socha', { hp: 125, sp: 2.5, r: 0.6, h: 1.8, dmg: 21, reach: 2.2, wind: 0.65, rec: 0.95, xp: 5, cost: 5, mass: 3, vel: 1.08, from: 1, drop: [['*', 1], ['*', 0.7]], tr: 'socha', txt: 'Stála tu tři sta let. Vadilo jí to.' }),
  F('lev', 'Zlatý lev', { hp: 2650, sp: 3.4, r: 1.15, h: 2.6, dmg: 19, reach: 3.4, wind: 0.75, rec: 0.8, xp: 60, cost: 0, mass: 50, ai: 'boss', drop: [['*', 1], ['*', 1], ['*', 1]], txt: 'Slunce spolklo alchymistu a tohle po něm zbylo.' }),
].map(f => [f.k, f]));

/** Guards: bigger, tougher, and each with its own trick. The number is Foe.el. */
export interface Guard { n: string; d: string; c: number; from: number }
export const GUARDS: Guard[] = [
  { n: '', d: '', c: 0, from: 99 }, { n: 'Strážce', d: 'Velký a silný', c: 0xff4020, from: 1 }, { n: 'Žhavý strážce', d: 'Kudy jde, tam hoří zem', c: 0xff8a1e, from: 2 }, { n: 'Obrněný strážce', d: 'Krunýř rozbije jen rozpad', c: 0x9fc4ff, from: 3 }, { n: 'Rozštěpený strážce', d: 'Po smrti se rozpadne na tři', c: 0x8dff6a, from: 4 }, { n: 'Vůdce', d: 'Ostatní kolem něj zuří', c: 0xe070ff, from: 5 }, { n: 'Hromový strážce', d: 'Volá blesky, uhýbej z kruhů', c: 0x8fd4ff, from: 6 },
];

/* ───────────── words written on the scroll ───────────── */
export type Tag = 'telo' | 'pest' | 'rozpad' | 'ohen' | 'blesk' | 'mraz' | 'jed' | 'duse' | 'stesti' | 'kletba' | 'strela' | 'sem' | 'krev';
export interface Word { id: string; n: string; r: Rar; max: number; t: Tag; d: (l: number) => string; not?: string; /** two words that melt into this one */ spoj?: [string, string] }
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
  W('otuzilost', 'Otužilost', 0, 3, 'telo', () => 'Rány tě bolí o 8\u00a0% míň.'),
  W('srust', 'Srůst', 1, 3, 'telo', l => `Na začátku každé vlny ti přiroste ${[2, 4, 6][l - 1]} kusů hlíny.`.replace('2 kusů', '2\u00a0kusy').replace('4 kusů', '4\u00a0kusy')),
  W('kura', 'Kůra', 2, 2, 'telo', l => `Jednou za ${[12, 7][l - 1]}\u00a0s zastaví kůra celou ránu.`),
  W('rozmach', 'Rozmach', 1, 3, 'pest', () => 'Silné údery ubírají o 35\u00a0% víc.'),
  W('druha', 'Druhá ruka', 2, 2, 'pest', l => `Pěst má ${pc(12 + 10 * l)} šanci udeřit dvakrát.`),
  W('rana', 'Rána', 0, 4, 'krev', l => `Pěsti trhají. Rána krvácí a ubere ještě ${pc(20 * l)} úderu.`),
  W('pach', 'Pach krve', 1, 3, 'krev', l => `Krvácejícím ubíráš o ${pc(14 * l)} víc.`),
  W('strepina', 'Střepiny', 1, 3, 'rozpad', l => `Při rozpadu vyletí ${2 + 3 * l} střepin a letí daleko.`),
  W('hacky', 'Háčky', 1, 2, 'rozpad', l => `Koho kus při rozpadu zasáhne, toho na ${(0.5 * l).toLocaleString('cs')}\u00a0s připoutá.`),
  W('setrvacnost', 'Setrvačnost', 1, 3, 'rozpad', l => `Po složení bušíš 3\u00a0s o ${pc(22 * l)} rychleji.`),
  W('lavina', 'Lavina', 2, 3, 'rozpad', () => 'Dopad po přenosu je o 40\u00a0% silnější a o 15\u00a0% širší.'),
  W('pochoden', 'Pochodeň', 1, 3, 'ohen', l => `Hořícím ubíráš o ${pc(12 * l)} víc.`),
  W('salamandr', 'Salamandr', 2, 2, 'ohen', l => `Každých ${[7, 4.5][l - 1].toLocaleString('cs')}\u00a0s kolem tebe vyšlehne kruh ohně.`),
  W('naboj', 'Náboj', 0, 3, 'blesk', () => 'Blesky ubírají o 30\u00a0% víc.'),
  W('bourka', 'Bouřka', 2, 3, 'blesk', l => `Každé ${[3, 2.2, 1.5][l - 1].toLocaleString('cs')}\u00a0s udeří blesk do náhodného nepřítele.`),
  W('kroupy', 'Kroupy', 2, 2, 'mraz', () => 'Kdo zemře zmrzlý nebo zpomalený, roztříští se na ledové střepy.'),
  W('hniloba', 'Hniloba', 0, 3, 'jed', () => 'Jed ubírá o 30\u00a0% víc.'),
  W('mlha', 'Jedová mlha', 1, 3, 'jed', () => 'Kde se složíš, zůstane jedový mrak.'),
  W('druzina', 'Družina', 1, 3, 'duse', () => 'Spojenci ubírají o 25\u00a0% víc a vydrží o 20\u00a0% déle.'),
  W('kostnice', 'Kostnice', 1, 3, 'duse', l => `Každý ${[14, 11, 8][l - 1]}. zabitý vstane jako kostlivec a bojuje za tebe.`),
  W('strelci', 'Střelci', 2, 2, 'duse', l => `Po přenosu za tebou na 5\u00a0s zůstane ${l > 1 ? 'dvojice cínových střelců' : 'cínový střelec'}.`),
  W('kartac', 'Kartáč', 1, 3, 'strela', l => `Když se složíš, vylétne z tebe ${3 + 3 * l} koulí do všech stran.`),
  W('meteor', 'Meteor', 2, 3, 'strela', l => `Každých ${[9, 7, 5][l - 1]}\u00a0s spadne na nejsilnějšího nepřítele meteorit.`),
  W('bumerang', 'Bumerang', 1, 3, 'strela', l => `Každý ${[6, 5, 4][l - 1]}. úder vrhne kamennou čepel, která se ti vrátí.`),
  W('pismo', 'Písmo', 0, 4, 'sem', () => 'Schopnosti se obnoví o 12\u00a0% dřív.'),
  W('hlas', 'Hlas', 1, 3, 'sem', () => 'Schopnosti ubírají o 30\u00a0% víc.'),
  W('pamet', 'Paměť', 2, 2, 'sem', l => `Použitá schopnost má ${pc(18 * l)} šanci, že bude hned zase připravená.`),
  W('zaklinadlo', 'Zaklínadlo', 1, 3, 'sem', l => `Když použiješ schopnost, přirostou ti ${2 * l} kusy hlíny.`.replace('přirostou ti 6 kusy', 'přiroste ti 6 kusů')),
  W('mince', 'Mince', 1, 3, 'stesti', l => `Kritický zásah vyrazí zlaťák. Každý ti na 6\u00a0s přidá ${pc(l)} síly, nejvýš ${pc(15 * l)}.`),
  W('krehkost', 'Křehkost', 2, 1, 'kletba', () => 'Rozpad ubírá o 70\u00a0% víc, ale kusy na tobě vydrží o třetinu míň.'),
  W('lakota', 'Lakota', 2, 1, 'kletba', () => 'Z žil padá dvakrát víc rudy, ale nepřátel přijde o čtvrtinu víc.'),
  W('zatma', 'Zatmění', 2, 1, 'kletba', () => 'Svítíš jen na polovinu, ale kriticky zasáhneš o 20\u00a0% častěji.'),
  W('dluh', 'Dluh', 3, 1, 'kletba', () => 'Hned dostaneš tři další slova. Přijdeš za to o jednu pečeť.'),
  /* two words melt into one */
  ...([
    ['sopka', 'Sopka', 'vybuch', 'zar', 'ohen', 'Rozpad roztrhne zem a kolem tebe čtyři vteřiny teče láva.'], ['vanice', 'Vánice', 'mraz', 'vir', 'mraz', 'Kusy se vracejí s vánicí, která všechny v cestě na vteřinu zmrazí.'], ['prstenec', 'Jiskřivý prstenec', 'jiskra', 'straz', 'blesk', 'Kameny, které kolem tebe krouží, srší blesky.'], ['plyn', 'Třaskavý plyn', 'jed', 'pochoden', 'jed', 'Otrávený nepřítel vybuchne, jakmile chytne.'], ['pluk', 'Hliněný pluk', 'dvojnik', 'strelci', 'duse', 'Tvůj dvojník má mušketu a postaví se s ním tři další.'], ['mse', 'Zádušní mše', 'duse', 'zvon', 'duse', 'Když zazní zvon, vstanou dva mrtví a jdou s tebou.'], ['zemetres', 'Zemětřesení', 'pest', 'otres', 'pest', 'Silný úder rozlomí zem před tebou v dlouhé čáře.'], ['reznik', 'Řezník', 'buseni', 'rana', 'krev', 'Krvácejícímu vezme každá další rána i 2\u00a0% jeho zdraví.'], ['konec', 'Konec světa', 'meteor', 'hrom', 'strela', 'Kam udeří tvůj hrom, tam za chvíli spadne i meteorit.'], ['obzerstvi', 'Obžerství', 'hlad', 'telo', 'telo', 'Každých 12 zabitých ti zvedne strop těla o kus.'], ['poprava', 'Ledová poprava', 'led', 'popravci', 'mraz', 'Zmrzlého s méně než třetinou zdraví rozbiješ jedinou ranou.'], ['horecka', 'Zlatá horečka', 'stesti', 'mince', 'stesti', 'Každý třicátý zlaťák je český granát.'], ['nekonecno', 'Nekonečný šém', 'pismo', 'spech', 'sem', 'Každý rozpad zkrátí čekání na schopnosti o 1,6\u00a0s.'], ['pevnost', 'Pevnost', 'krunyr', 'otuzilost', 'telo', 'Když přijdeš o kus těla, na vteřinu zkameníš a nic ti neublíží.'], ['ohnivybeh', 'Ohnivá stopa', 'lehkost', 'plamen', 'ohen', 'Kudy běžíš, tam za tebou hoří zem.'], ['mor', 'Morová rota', 'kostnice', 'nakaza', 'jed', 'Tvoji kostlivci otravují, a když padnou, prasknou v jedovém mraku.'],
  ] as const).map(([id, n, a, b, t, d]): Word => ({ ...W(id, n, 3, 1, t, () => d), spoj: [a, b] })),
].map(w => [w.id, w]));

/* ───────────── regions ───────────── */
export interface Look { floor: string; wall: string; amb: number; fog: number; key: number; dust: number; wallH: number; tint: number; /** air: thickness, how fast it thins upwards, haze everywhere, own light of the mist */ mist: [number, number, number, number]; /** shafts of light from above: colour, how many, radius, strength, slant, bars of a grate */ beam: { c: number; n: number; r: number; k: number; dx: number; dz: number; bars: number }; /** tint of shadows and of lights */ lo: [number, number, number]; hi: [number, number, number] }
export interface Region { id: string; n: string; sub: string; planet: string; sign: string; metal: string; /** trophy of its lord */ tr: string; foes: [string, number][]; boss: string; look: Look; props: [string, number][]; lights: string[]; txt: string }
export const REGIONS: Region[] = [
  { id: 'praha', n: 'Podzemí Prahy', sub: 'Sklepy, stoky a zapomenuté chodby', planet: 'Mars', sign: '♂', metal: 'zelezo', tr: 'poklicka', boss: 'smrtka', foes: [['krysa', 5], ['permonik', 3], ['lampar', 1.4], ['zmetek', 1.6], ['chrlic', 1.2], ['kolecko', 1.1]], props: [['sud', 5], ['bedna', 4], ['sut', 5], ['sloup', 3], ['socha', 1.5], ['alembik', 1.2], ['zvon', 0.7], ['kolovelke', 0.8]], lights: ['svice', 'pochoden'], look: { floor: 'praha_a', wall: 'praha_w', amb: 0x1b2230, fog: 0x10141d, key: 0xffa45c, dust: 0xffb978, wallH: 2.9, tint: 0xffffff, mist: [0.2, 0.9, 0.012, 1.0], beam: { c: 0x86b0ff, n: 2, r: 1.05, k: 0.9, dx: -0.42, dz: -0.3, bars: 2.1 }, lo: [0.9, 0.96, 1.14], hi: [1.05, 1.0, 0.93] }, txt: 'Orloj se zastavil a to, co jeho tikot uspával, se probudilo. Tady začínáš.' },
  { id: 'kutna', n: 'Kutná Hora', sub: 'Stříbrné šachty pod kostnicí', planet: 'Luna', sign: '☽', metal: 'stribro', tr: 'lebka', boss: 'lustr', foes: [['netopyr', 5], ['kostlivec', 3.4], ['lebka', 2.4], ['mincir', 1.3], ['kostej', 1.4]], props: [['kosti', 5], ['rakev', 2.4], ['sloup_kosti', 2.6], ['sud', 2], ['zvon', 0.5], ['sut', 2]], lights: ['krystal_k', 'svice'], look: { floor: 'kutna_a', wall: 'kutna_w', amb: 0x1c2740, fog: 0x101828, key: 0xffa45c, dust: 0xa8ccff, wallH: 3.0, tint: 0xf0f4ff, mist: [0.26, 0.8, 0.014, 1.2], beam: { c: 0xa8caff, n: 3, r: 1.3, k: 0.6, dx: 0.36, dz: -0.34, bars: 0 }, lo: [0.86, 0.95, 1.2], hi: [1.04, 1.0, 0.97] }, txt: 'Čtyřicet tisíc mrtvých má dost klidu.' },
  { id: 'krkonose', n: 'Obří důl', sub: 'Měděné štoly pod Sněžkou', planet: 'Venuše', sign: '♀', metal: 'med', tr: 'tesak', boss: 'krakonos', foes: [['vlk', 5], ['bludicka', 2.4], ['korenac', 1.7], ['kamenak', 1.5], ['jezinka', 0.9]], props: [['balvan_k', 4], ['smrk', 3.4], ['parez', 3], ['sut', 2]], lights: ['houby', 'lucerna'], look: { floor: 'krkonose_a', wall: 'krkonose_w', amb: 0x1b3026, fog: 0x0f1f1a, key: 0xffa45c, dust: 0x9dffb8, wallH: 2.8, tint: 0xf4fff2, mist: [0.32, 1.0, 0.014, 1.1], beam: { c: 0xc4f58e, n: 3, r: 1.15, k: 0.5, dx: -0.3, dz: -0.42, bars: 0 }, lo: [0.86, 1.06, 0.98], hi: [1.06, 1.02, 0.9] }, txt: 'Krakonoš ti dovolí odejít. Možná.' },
  { id: 'cinovec', n: 'Cínovec', sub: 'Zbrojnice v Krušných horách', planet: 'Jupiter', sign: '♃', metal: 'cin', tr: 'rad', boss: 'general', foes: [['vojacek', 5], ['strelec', 2.2], ['bubenik', 0.7], ['granatnik', 1.5], ['husar', 1.4], ['delo', 1]], props: [['bedna', 4], ['sud', 3], ['koule_h', 2.4], ['prapor', 1.4], ['sloup', 2], ['kolovelke', 0.6]], lights: ['lucerna', 'pochoden'], look: { floor: 'cinovec_a', wall: 'cinovec_w', amb: 0x1c2638, fog: 0x101622, key: 0xffa45c, dust: 0xc8d8ff, wallH: 3.1, tint: 0xd8dcea, mist: [0.22, 0.8, 0.013, 1.1], beam: { c: 0xd4e2ff, n: 2, r: 1.25, k: 0.8, dx: 0.44, dz: -0.24, bars: 1.7 }, lo: [0.88, 0.96, 1.16], hi: [1.06, 1.0, 0.94] }, txt: 'Hračky z cínu tu cvičí na válku, která nikdy nepřišla.' },
  { id: 'jedova', n: 'Jedová hora', sub: 'Rumělkové doly u Hořovic', planet: 'Merkur', sign: '☿', metal: 'rtut', tr: 'strep', boss: 'rtutnik', foes: [['kapka', 4.6], ['pavouk', 3], ['travic', 1.5], ['zrcadlak', 1.4]], props: [['krapnik', 5], ['alembik', 2], ['sud', 2], ['sut', 2]], lights: ['krystal_j', 'svice'], look: { floor: 'jedova_a', wall: 'jedova_w', amb: 0x2a1c3c, fog: 0x1a1026, key: 0xffa45c, dust: 0xd8a0ff, wallH: 2.9, tint: 0xfff2fa, mist: [0.36, 1.2, 0.014, 1.3], beam: { c: 0xc884ff, n: 2, r: 0.95, k: 0.62, dx: -0.36, dz: -0.36, bars: 0 }, lo: [1.0, 0.88, 1.16], hi: [1.04, 0.98, 1.0] }, txt: 'Tekuté stříbro si pamatuje každého, kdo se do něj podíval.' },
  { id: 'brezove', n: 'Březové Hory', sub: 'Nejhlubší šachta pod Příbramí', planet: 'Saturn', sign: '♄', metal: 'olovo', tr: 'zub', boss: 'pozirac', foes: [['duch', 4], ['macarat', 3.4], ['vrtak', 1.6], ['olovenec', 1.5], ['lampar', 1]], props: [['vzpera', 2.6], ['d_vozik', 2], ['bedna', 3], ['sud', 2.4], ['sut', 4], ['kolovelke', 0.7]], lights: ['lucerna', 'pochoden'], look: { floor: 'brezove_a', wall: 'brezove_w', amb: 0x172436, fog: 0x0c141f, key: 0xffa45c, dust: 0x90b8e0, wallH: 2.9, tint: 0xf0f6ff, mist: [0.28, 0.85, 0.018, 1.1], beam: { c: 0xffd294, n: 1, r: 0.9, k: 0.5, dx: 0.1, dz: -0.16, bars: 0 }, lo: [0.85, 0.95, 1.16], hi: [1.06, 1.0, 0.93] }, txt: 'Tisíc metrů pod zemí se čas zastavil spolu s výtahem.' },
  { id: 'jilove', n: 'Jílové', sub: 'Zlaté síně Rudolfa II.', planet: 'Slunce', sign: '☉', metal: 'zlato', tr: 'pecetc', boss: 'lev', foes: [['brouk', 5], ['zlatokop', 3.2], ['plamenec', 1.8], ['knez', 1.4], ['zlatak', 1.4]], props: [['vaza', 4], ['sloup_z', 3], ['zlato_h', 2], ['truhlice', 0], ['socha', 1.4]], lights: ['ohniste', 'pochoden'], look: { floor: 'jilove_a', wall: 'jilove_w', amb: 0x262030, fog: 0x1c1418, key: 0xffa45c, dust: 0xffdf90, wallH: 3.2, tint: 0xffffff, mist: [0.18, 0.8, 0.011, 0.9], beam: { c: 0xffd884, n: 4, r: 1.05, k: 0.72, dx: -0.5, dz: -0.3, bars: 0 }, lo: [0.96, 0.9, 1.0], hi: [1.05, 1.0, 0.9] }, txt: 'Císař tu hledal kámen mudrců. Něco našlo jeho.' },
  { id: 'propast', n: 'Hranická propast', sub: 'Díra, do které ještě nikdo nespustil dost dlouhé lano', planet: 'Hvězdy', sign: 'hvezda', metal: 'zlato', tr: 'prach', boss: 'smrtka', foes: [], props: [['meteorit', 4], ['vltavin_k', 4], ['balvan_k', 2.4], ['sut', 3], ['kosti', 1.6]], lights: ['vltavin_l', 'krystal_j'], look: { floor: 'propast_a', wall: 'propast_w', amb: 0x162432, fog: 0x070b14, key: 0xffa45c, dust: 0xa8ff9a, wallH: 3.3, tint: 0xffffff, mist: [0.3, 0.7, 0.02, 1.1], beam: { c: 0x9dff7a, n: 2, r: 1.4, k: 0.55, dx: -0.2, dz: -0.3, bars: 0 }, lo: [0.84, 1.0, 1.14], hi: [1.03, 1.03, 0.93] }, txt: 'Nejhlubší zatopená propast světa. Voda v ní teče nahoru a z hvězd, které do ní spadly, zůstalo zelené sklo.' },
];
/** The abyss is a region of its own, outside the row. */
export const ABYSS = 7;

/* ───────────── missions ───────────── */
export type MisKind = 'tezba' | 'hnizda' | 'obrana' | 'lov' | 'straz' | 'vozik' | 'propast';
export const MISSIONS: Record<MisKind, { n: string; d: string }> = {
  tezba: { n: 'Těžba', d: 'Vytěž dost rudy a dostaň se k výtahu.' },
  hnizda: { n: 'Hnízda', d: 'Rozbij všechna hnízda v každém patře.' },
  obrana: { n: 'Obrana', d: 'Drž se u tavicí pece, dokud nedotaví.' },
  straz: { n: 'Stráže', d: 'V každém patře najdi a poraz silné strážce.' },
  vozik: { n: 'Vozík', d: 'Doprovoď vozík s rudou k výtahu. Jede, jen když jsi u něj.' },
  lov: { n: 'Lov', d: 'Prokousej se dolů a skol pána hlubiny.' },
  propast: { n: 'Propast', d: 'Nemá dno. V každém pátém patře čeká pán hlubiny a po něm výtah: vezmi si odměnu, nebo jdi níž.' },
};
export interface Mission { /** the workshop instead of a mission: stage of every station */ home?: Record<string, number>; region: number; kind: MisKind; floors: number; hour: number; seed: number; mods: string[]; /** the lord was beaten: pieces out of legends may fall */ myth?: boolean; /** sets whose pieces fall here */ sets?: string[] }
/** What makes a mission different: a danger and what it pays. */
export interface Mod { id: string; n: string; d: string; loot: number; from: number; good?: boolean }
export const MODS: Record<string, Mod> = Object.fromEntries(([
  { id: 'zila', n: 'Bohatá ložiska', d: 'V každém patře o polovinu víc rudy.', loot: 0, from: 1, good: true }, { id: 'napisy', n: 'Nápisy na zdech', d: 'Začínáš se dvěma slovy navíc.', loot: 0, from: 2, good: true },
  { id: 'krysy', n: 'Přemnožení', d: 'Nepřátel je o třetinu víc.', loot: 0.25, from: 2 }, { id: 'tma', n: 'Hustá tma', d: 'Tvoje světlo dosvítí jen na pár kroků.', loot: 0.25, from: 2 }, { id: 'sudy', n: 'Třaskaviny', d: 'V síních stojí spousta sudů s prachem. Bouchnou každému.', loot: 0.1, from: 1 }, { id: 'strop', n: 'Nestabilní strop', d: 'Ze stropu padají balvany. Na tebe i na nepřátele.', loot: 0.3, from: 3 }, { id: 'silni', n: 'Strážci', d: 'V každém patře čeká silný strážce.', loot: 0.35, from: 3 }, { id: 'krehky', n: 'Křehká hlína', d: 'Kusy na tobě vydrží o čtvrtinu míň.', loot: 0.35, from: 4 }, { id: 'zurivi', n: 'Zuřivci', d: 'Nepřátelé jsou o pětinu rychlejší.', loot: 0.4, from: 5 }, { id: 'mlceni', n: 'Mlčení', d: 'Schopnosti se obnovují dvakrát pomaleji.', loot: 0.3, from: 6 },
] as Mod[]).map(m => [m.id, m]));
/** Where the stations of the workshop stand: x, y, turn. */
export const PLACES: Record<string, [number, number, number]> = { pec: [-6.4, -4.4, 0.12], kovadlina: [-4.2, -1.5, 0.35], orloj: [0, -6.2, 0], skriptorium: [6.4, -4.6, -0.12], alembik: [10.6, -1.6, -0.5], permonici: [-11.2, -1.4, 0.6], hliniste: [-6.6, 2.7, 0.2], sachta: [5.6, 2.4, 0] };
export const PART: Record<string, string> = { pec: 'pec', kovadlina: 'kov', orloj: 'orl', skriptorium: 'skr', alembik: 'ale', permonici: 'per', hliniste: 'hli' };
/** What one may meet on a floor besides enemies. */
export const EVENTS: Record<string, { n: string; d: string }> = { klec: { n: 'Klec', d: 'Někdo v ní sedí. Rozbij ji.' }, oltar: { n: 'Oltář', d: 'Postůj u něj: vezme si polovinu těla a dá ti mocné slovo.' }, studna: { n: 'Studánka', d: 'Postůj u ní a tělo ti doroste.' }, skritek: { n: 'Zlatý skřítek', d: 'Chyť ho, než se zahrabe!' } };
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
