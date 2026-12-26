// The furnace: choose the kind, the piece, see the chances, pay and hope.
import { FOES, MATS, MI, RAR, REGIONS } from '../sim/defs.js';
import { ABIL, WEAPONS } from '../sim/gear.js';
import { BASES, LOOSE, REG_MYTH, REG_SET, SETS, odds, type SlotId } from '../sim/items.js';
import { abyssOpen, can, craft, craftCost, craftLuck, lvl, makes, mythOpen } from '../meta/meta.js';
import { btn, cnt, h, ico, tap } from './dom.js';
import { coin, lacking, oddsBar, price, purse, sign, tile } from './bits.js';
import { desk, type Base } from './base.js';

const SL = ['hlava', 'trup', 'pesti', 'nohy', 'srdce'];
/** What a piece does, in one sentence. */
export function does(k: string): string { const b = BASES[k]; if (b.d) return b.d; if (b.weapon) return WEAPONS[b.weapon].d; if (b.abil) return `${ABIL[b.abil].n}: ${ABIL[b.abil].d}`; return { hlava: 'Čím silnější hlava, tím víc kusů těla uneseš.', trup: 'Čím silnější trup, tím víc každý kus vydrží.', nohy: 'Silnější nohy ti dají zbroj i rychlost.' }[b.slot as string] ?? ''; }
/** The two gifts of a set; `n` pieces are already on. */
export function gifts(id: string, n: number): HTMLElement { const S = SETS[id]; return h('div', 'sada', h('p', n >= 2 ? 'ma' : '', h('b', '', '2 kusy'), S.two.d), h('p', n >= 4 ? 'ma' : '', h('b', '', '4 kusy'), S.four.d)); }
/** Where a thing that he has never seen may be found. */
export function where(k: string): string {
  const b = BASES[k], G = REGIONS[Math.min(b.region, 7)]; if (k.startsWith('u_')) return b.region === 7 ? 'Relikvie z Hranické propasti. Padá od pánů v každém pátém patře.' : `Relikvie. Nosí ji ${FOES[G.boss].n}, pán pod místem ${G.n}.`; if (b.set) { const S = SETS[b.set]; return S.myth ? (b.region === 7 ? 'Bájný kus. Vyrobíš ho z hvězdného prachu, který leží v Hranické propasti.' : `Bájný kus. Vyrobíš ho z trofejí, které má ${FOES[G.boss].n}: ${MATS[MI[S.tr!]].n.toLowerCase()}.`) : `Vyrobíš ho v peci, jakmile otevřeš ${G.n}. Padá i na výpravách do toho kraje.`; }
  return b.slot === 'druh' ? `Sedí v kleci. Klece potkáš na výpravách, tahle bývá od kraje ${G.n} dál.` : `Padá na výpravách od kraje ${G.n} dál. Hledej ho v nabídce misí.`;
}
const KINDS: [string, string, string][] = [['sady', 'Sady', 'sady'], ['sem', 'Šémy', 'sem'], ['pojivo', 'Pojiva', 'pojivo'], ['druh', 'Druzi', 'druh']];
export function forge(B: Base): HTMLElement[] {
  const { s, P } = B.c, kinds = h('div', 'druhy', ...KINDS.map(([k, n, i]) => { const b = h('button', B.kind === k ? 'ma' : '', ico(i), h('span', '', n)); b.type = 'button'; b.setAttribute('aria-pressed', String(B.kind === k)); tap(b, () => { B.kind = k; B.draw(); }); return b; })), left = h('div', 'vlevo2', kinds);
  if (B.kind !== 'sady') { const slot = B.kind as SlotId, L = LOOSE.filter(b => b.slot === slot).sort((a, b) => +(s.found[a.id] === undefined) - +(s.found[b.id] === undefined) || a.region - b.region).map(b => b.id); if (!L.includes(B.make)) B.make = L[0]; const strip = h('div', 'pas rol', ...L.map(q => tile(P, q, Math.max(0, s.found[q] ?? 0), { on: q === B.make, ghost: s.found[q] === undefined, label: s.found[q] === undefined ? 'Ještě nenalezeno' : BASES[q].n, f: () => { B.make = q; B.draw(); } }))); strip.dataset.k = 'vyr' + slot; return [left, ...bench(B, strip)]; }
  const top = abyssOpen(s) || s.mats[MI.prach] > 0 ? 8 : 7; if (B.set >= s.reg && B.set < 7) B.set = s.reg - 1; if (B.set >= top) B.set = 0; const r = B.set, rows: string[] = [REG_SET[r], REG_MYTH[r]].filter(Boolean), all = rows.flatMap(x => SL.map(q => `${q}_${x}`)); if (!all.includes(B.make)) B.make = all[0];
  left.prepend(h('div', 'kraje dole2', ...REG_SET.map((_, i) => coin(i, { on: i === r, off: i >= s.reg, label: REGIONS[i].n, f: () => { if (i >= s.reg) { B.say(`Sadu ${SETS[REG_SET[i]].n} vyrobíš, až otevřeš ${REGIONS[i].n}`, true); return; } B.set = i; B.draw(); } })), top > 7 ? star(r === 7, () => { B.set = 7; B.draw(); }) : null));
  const strip = h('div', 'pas2', ...rows.map(x => { const S = SETS[x], open = S.myth ? mythOpen(s, x) : true, z = h('span', 'znk' + (open ? '' : ' zamc'), sign(x)); z.title = S.n; z.style.setProperty('--k', '#' + S.c.toString(16).padStart(6, '0')); return h('div', 'rada2', z, ...SL.map(q => { const k = `${q}_${x}`; return tile(P, k, Math.max(0, s.found[k] ?? 0), { on: k === B.make, ghost: s.found[k] === undefined, label: BASES[k].n, f: () => { B.make = k; B.draw(); } }); })); }));
  return [left, ...bench(B, strip)];
}
const star = (on: boolean, f: () => void): HTMLElement => { const e = h('button', 'mince p7' + (on ? ' ma' : ''), h('i', 'obrz', ico('s_hvezda'))); e.type = 'button'; e.style.setProperty('--k', '#86e052'); e.setAttribute('aria-label', 'Hranická propast'); e.setAttribute('aria-pressed', String(on)); tap(e, f); return e; };
/** The chosen piece: what it does, how rare it may come out, what it costs. */
function bench(B: Base, strip: HTMLElement): HTMLElement[] {
  const { s, P, R } = B.c, k = B.make, b = BASES[k], open = makes(s, k), have = s.items.filter(i => i.k === k).sort((x, y) => y.r - x.r || y.lv - x.lv)[0], c = craftCost(k, lvl(s, 'pec')), pe = 12 - s.pity.e, pl = 50 - s.pity.l;
  const go = btn('b hl1 cn', () => { if (!can(s, c)) { B.say(lacking(s, c), true); return; } const it = craft(s, k, R); if (!it) return; B.c.home.forge(1.3); B.done('vyroba'); B.reveal([it], { again: () => { B.sheet(null); (B.main.querySelector('.akce .hl1') as HTMLElement | null)?.click(); } }); }, h('span', '', 'Vyrobit'), price(P, s, c)); if (!can(s, c)) go.classList.add('nejde');
  const seen = s.found[k] !== undefined || !!b.set;
  return [purse(P, s, [...new Set([c[0][0], c[1][0], c[2]?.[0] ?? MI.kamen])]), desk(strip, [h('div', 'vec', h('div', '', h('h2', '', seen ? b.n : 'Ještě jsi nenašel'), h('p', '', seen ? does(k) : where(k)))), open ? oddsBar(odds(craftLuck(lvl(s, 'pec')))) : h('p', 'pozn zar2', b.set ? where(k) : seen ? where(k) : 'Jakmile první najdeš, dokážeš vyrobit další.'), open ? h('p', 'pozn', pe <= 1 ? 'Příští kus bude Epic nebo lepší.' : `Nejpozději za ${cnt(pe, 'výrobu', 'výroby', 'výrob')} přijde Epic, za ${cnt(pl, 'výrobu', 'výroby', 'výrob')} Legendary.`, have ? ` Nejlepší, co už máš: ${RAR[have.r]}, ${have.lv}.\u00a0úroveň.` : ' Tenhle kus ještě nemáš.') : null, b.set ? h('div', 'sd', h('h3', '', `Sada ${SETS[b.set].n}`), gifts(b.set, 0)) : null], open ? [go] : [], 'v' + k)];
}
