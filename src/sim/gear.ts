// Fists that change how he fights, and abilities of hearts and scrolls.
import { TAU, clamp, dist } from '../core/math.js';
import { MI } from './defs.js';
import type { Foe } from './foes.js';
import { jump } from './golem.js';
import type { World } from './world.js';

export interface Weapon { id: string; n: string; per: number; reach: number; arc: number; dmg: number; kb: number; combo: number; heavy: number; quake?: number; crit?: number; shot?: boolean; on?: (w: World, f: Foe, heavy: boolean) => void; big?: (w: World, x: number, y: number) => void; d: string }
export const WEAPONS: Record<string, Weapon> = Object.fromEntries(([
  { id: 'hlina', n: 'Hliněné pěsti', per: 0.5, reach: 1.75, arc: 2.0, dmg: 11, kb: 2.6, combo: 4, heavy: 1.7, d: 'Poctivé údery. Každý čtvrtý je silnější.' },
  { id: 'mars', n: 'Martovy pěsti', per: 0.35, reach: 1.7, arc: 1.75, dmg: 9.4, kb: 1.8, combo: 6, heavy: 2.4, d: 'Nejrychlejší pěsti. Každý šestý úder drtí.' },
  { id: 'luna', n: 'Luniny srpy', per: 0.46, reach: 2.05, arc: 3.5, dmg: 9.8, kb: 1.6, combo: 4, heavy: 1.6, crit: 0.1, d: 'Sekají široko kolem. Silný úder opíše celý kruh.' },
  { id: 'venuse', n: 'Venušiny drápy', per: 0.42, reach: 1.8, arc: 2.1, dmg: 9.2, kb: 1.4, combo: 5, heavy: 1.6, d: 'Každý třetí zásah přeskočí bleskem dál.', on: (w, f) => { if (w.R.chance(0.33)) w.chain(f, 2, 8); } },
  { id: 'jupiter', n: 'Jupiterovy palice', per: 0.6, reach: 1.9, arc: 2.2, dmg: 14.5, kb: 4, combo: 3, heavy: 1.8, quake: 2.6, d: 'Těžké palice. Každý třetí úder rozduní zem.' },
  { id: 'merkur', n: 'Merkurovy biče', per: 0.48, reach: 3.0, arc: 1.4, dmg: 9.6, kb: 1.2, combo: 4, heavy: 1.7, d: 'Dosáhnou nejdál a otravují.', on: (_w, f) => { f.poison += 6; f.poisonT = 4; } },
  { id: 'saturn', n: 'Saturnova kladiva', per: 0.86, reach: 2.15, arc: 2.7, dmg: 26, kb: 8, combo: 2, heavy: 1.5, quake: 2.4, d: 'Pomalá a zničující. Omračují.', on: (w, f, h) => { if (h || w.R.chance(0.3)) f.stun = Math.max(f.stun, f.d.ai === 'boss' ? 0.15 : 0.8); } },
  { id: 'slunce', n: 'Sluneční dlaně', per: 0.44, reach: 6.2, arc: 0.6, dmg: 10.5, kb: 1, combo: 5, heavy: 2, shot: true, d: 'Místo pěstí vrháš sluneční žár na dálku.' },
  { id: 'hul', n: 'Krakonošova hůl', per: 0.5, reach: 2.4, arc: 2.6, dmg: 12.5, kb: 3.4, combo: 3, heavy: 1.7, d: 'Každý třetí úder přivolá blesk.', big: (w, x, y) => { const t = w.near(x, y, 3.2).sort((a, b) => b.hp - a.hp).slice(0, 2); for (const f of t.length ? t : []) { w.say('hrom', f.x, f.y); for (const o of w.near(f.x, f.y, 1.4)) w.hit(o, 24, 'blesk'); } } },
] as Weapon[]).map(w => [w.id, w]));

export interface Ability { id: string; n: string; cd: number; aim: 'smer' | 'misto' | 'sam'; r?: number; len?: number; d: string; use: (w: World, dx: number, dy: number, d: number) => void }
const A = (id: string, n: string, cd: number, aim: Ability['aim'], d: string, use: Ability['use'], o: Partial<Ability> = {}): Ability => ({ id, n, cd, aim, d, use, ...o });
const spot = (w: World, dx: number, dy: number, d: number, max: number): [number, number] => { const L = w.cave.reach(w.g.x, w.g.y, dx, dy, d * max, 0.4); return [w.g.x + dx * L, w.g.y + dy * L]; };
const shot = (w: World, k: string, dx: number, dy: number, v: number, r: number, dmg: number, n: number, off = 0.9): void => { const g = w.g; w.shots.push({ id: w.id(), k, x: g.x + dx * off, y: g.y + dy * off, z: 0.7, px: g.x, py: g.y, pz: 0.7, vx: dx * v, vy: dy * v, vz: 0, r, dmg, t: 0, mine: true, hit: [], a: Math.atan2(dy, dx), n }); };
export { shot };
export const ABIL: Record<string, Ability> = Object.fromEntries([
  /* scrolls */
  A('hlina', 'Nabal hlínu', 18, 'sam', 'Ze země na tebe naskáče 8 kusů hlíny a odhodí nepřátele.', w => { const g = w.g, n = clamp(w.s.cap - g.n, 2, 8); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, p = w.piece(MI.hlina, g.x + Math.cos(a) * 1.9, g.y + Math.sin(a) * 1.9, 0.1); p.st = 3; p.t = -0.05 - i * 0.03; p.pw = 0; } g.wound = 0; for (const f of w.near(g.x, g.y, 2.6)) w.hit(f, 12, 'dopad', f.x - g.x, f.y - g.y, 8); w.say('otres', g.x, g.y, 2.6); }),
  A('kruh', 'Kamenný kruh', 15, 'sam', 'Na 5\u00a0s kolem tebe krouží pět balvanů a drtí všechno.', w => { w.saw = 5; }),
  A('zvon', 'Zvon', 15, 'sam', 'Úder zvonu na 2,2\u00a0s omráčí všechny kolem.', w => { const g = w.g; w.say('zvon', g.x, g.y, 7.5); for (const f of w.near(g.x, g.y, 7.5)) { f.stun = Math.max(f.stun, f.d.ai === 'boss' ? 0.7 : 2.2); w.hit(f, 16, 'zvon', f.x - g.x, f.y - g.y, 4); } }),
  A('dopad', 'Pád', 9, 'misto', 'Vyskočíš a dopadneš, kam ukážeš. Zem se roztrhne.', (w, dx, dy, d) => { jump(w, dx, dy, Math.max(0.15, d) * 9.5, 2.6); }, { r: 3 }),
  A('vyhen', 'Výheň', 13, 'sam', 'Kolem tebe vyšlehnou plameny a zem zůstane hořet.', w => { const g = w.g; w.blast(g.x, g.y, 4, 34, 'ohen'); w.zone('ohen', g.x, g.y, 3.6, 4.5, 20, true); }),
  A('vir', 'Vír', 13, 'misto', 'Vír stáhne nepřátele na jedno místo a pak vybuchne.', (w, dx, dy, d) => { const [x, y] = spot(w, dx, dy, d, 8); w.zone('vir', x, y, 5, 1.7, 0, true); w.after(1.7, () => w.blast(x, y, 3, 52, 'vir')); }, { r: 3.4 }),
  A('zaval', 'Zával', 16, 'sam', 'Ze stropu se tři vteřiny sypou balvany na nepřátele.', w => { for (let i = 0; i < 14; i++) w.after(0.15 + i * 0.2, () => { const T = w.foes.filter(f => !f.dead && f.st && dist(f.x, f.y, w.g.x, w.g.y) < 9), f = T.length ? w.R.pick(T) : null, x = f ? f.x + w.R.range(-0.5, 0.5) : w.g.x + w.R.range(-6, 6), y = f ? f.y + w.R.range(-0.5, 0.5) : w.g.y + w.R.range(-5, 5); if (w.cave.at(x, y) < 0.3) return; w.say('pada', x, y); w.after(0.38, () => w.blast(x, y, 1.7, 40, 'zaval')); }); }),
  A('permonici', 'Permoníci', 24, 'sam', 'Na 12\u00a0s přiběhnou čtyři permoníci s krumpáči.', w => { for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; w.pal('pomocnik', w.g.x + Math.cos(a) * 1.6, w.g.y + Math.sin(a) * 1.6, 12, 17); } }),
  A('emet', 'Pravda', 30, 'sam', 'Na 3,5\u00a0s ti nikdo neublíží a polovina těla přiroste zpátky.', w => { const g = w.g, n = Math.max(3, Math.min(w.s.cap - g.n, Math.ceil(w.s.cap / 2))); g.inv = 3.5; g.wound = 0; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, p = w.piece(MI.kamen, g.x + Math.cos(a) * 2.4, g.y + Math.sin(a) * 2.4, 0.1); p.st = 3; p.t = -i * 0.02; p.pw = 0; } w.say('emet', g.x, g.y); }),
  A('zrcadlo', 'Dvojník', 24, 'sam', 'Na 12\u00a0s vedle tebe bojuje rtuťový dvojník.', w => { w.pal('zrcadlo', w.g.x + 1.5, w.g.y, 12, 26); }),
  /* hearts */
  A('balvan', 'Balvan', 7.5, 'smer', 'Vrhneš balvan, který se prokutálí davem a o zeď vybuchne.', (w, dx, dy) => shot(w, 'balvan', dx, dy, 13, 0.8, 44, 99)),
  A('mars', 'Zuřivost', 19, 'sam', 'Na 6\u00a0s bušíš dvakrát rychleji a běháš rychleji.', w => { w.g.rage = 6; w.say('rage', w.g.x, w.g.y); }),
  A('luna', 'Zatmění', 17, 'sam', 'Všichni kolem na 2,4\u00a0s zmrznou.', w => { const g = w.g; w.say('zatmeni', g.x, g.y, 7.5); for (const f of w.near(g.x, g.y, 7.5)) { if (f.d.ai === 'boss') f.stun = Math.max(f.stun, 0.8); else f.ice = 2.4; w.hit(f, 14, 'mraz'); } }),
  A('venuse', 'Klec blesků', 13, 'misto', 'Na místě, kam ukážeš, 4,5\u00a0s šlehají blesky.', (w, dx, dy, d) => { const [x, y] = spot(w, dx, dy, d, 8); w.zone('klec', x, y, 2.9, 4.5, 34, true); }, { r: 2.9 }),
  A('jupiter', 'Hromobití', 13, 'misto', 'Do místa, kam ukážeš, udeří osm blesků.', (w, dx, dy, d) => { const [x, y] = spot(w, dx, dy, d, 8.5); for (let i = 0; i < 8; i++) w.after(0.1 + i * 0.13, () => { const T = w.near(x, y, 3.6), f = T.length ? w.R.pick(T) : null, X = f ? f.x : x + w.R.range(-2.4, 2.4), Y = f ? f.y : y + w.R.range(-2.4, 2.4); w.say('hrom', X, Y); for (const o of w.near(X, Y, 1.5)) w.hit(o, 34, 'blesk'); }); }, { r: 3.6 }),
  A('merkur', 'Rtuťový tep', 17, 'sam', 'Rozpad se hned obnoví a 6\u00a0s se obnovuje třikrát rychleji.', w => { w.g.ch = w.s.charges; w.g.fast = 6; w.say('rage', w.g.x, w.g.y, 1); }),
  A('saturn', 'Zastavený čas', 23, 'sam', 'Na 3\u00a0s se všem nepřátelům zastaví čas.', w => { const g = w.g; w.say('cas', g.x, g.y, 14); for (const f of w.near(g.x, g.y, 14)) f.stun = Math.max(f.stun, f.d.ai === 'boss' ? 1.2 : 3); }),
  A('slunce', 'Paprsek', 11, 'smer', 'Z hrudi ti vyšlehne sluneční paprsek a propálí všechno v cestě.', (w, dx, dy) => { w.beam = { t: 1.5, t0: 1.5, a: Math.atan2(dy, dx), len: 12, dmg: 13 }; w.say('paprsek', w.g.x, w.g.y); }, { len: 12 }),
  A('delo', 'Dělo', 9, 'smer', 'Tři dělové koule prorazí všechno a o zeď vybuchnou.', (w, dx, dy) => { for (let i = 0; i < 3; i++) w.after(i * 0.16, () => { const a = Math.atan2(dy, dx) + (i - 1) * 0.1; shot(w, 'koule', Math.cos(a), Math.sin(a), 19, 0.5, 54, 99); w.say('vystrel', w.g.x, w.g.y, 0, 0, '', a); }); }),
].map(a => [a.id, a]));
