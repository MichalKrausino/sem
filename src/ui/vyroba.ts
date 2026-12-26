// The furnace: choose the piece, see the chances, pay and hope.
import { MI, RAR, REGIONS } from '../sim/defs.js';
import { ABIL, WEAPONS } from '../sim/gear.js';
import { BASES, REG_SET, SETS, odds } from '../sim/items.js';
import { can, craft, craftCost, craftLuck, lvl, makes } from '../meta/meta.js';
import { btn, cnt, h, ico, tap } from './dom.js';
import { coin, lacking, oddsBar, price, purse, tile } from './bits.js';
import { desk, type Base } from './base.js';

const SL = ['hlava', 'trup', 'pesti', 'nohy', 'srdce'];
/** What a piece does, in one sentence. */
export function does(k: string): string { const b = BASES[k]; if (b.d) return b.d; if (b.weapon) return WEAPONS[b.weapon].d; if (b.abil) return `${ABIL[b.abil].n}: ${ABIL[b.abil].d}`; return { hlava: 'Čím silnější hlava, tím víc kusů těla uneseš.', trup: 'Čím silnější trup, tím víc každý kus vydrží.', nohy: 'Silnější nohy ti dají zbroj i rychlost.' }[b.slot as string] ?? ''; }
/** The two gifts of a set; `n` pieces are already on. */
export function gifts(id: string, n: number): HTMLElement { const S = SETS[id]; return h('div', 'sada', h('p', n >= 2 ? 'ma' : '', h('b', '', '2 kusy'), S.two.d), h('p', n >= 4 ? 'ma' : '', h('b', '', '4 kusy'), S.four.d)); }
export function forge(B: Base): HTMLElement[] {
  const { s, P, R } = B.c, sems = Object.keys(BASES).filter(k => BASES[k].slot === 'sem' && makes(s, k)); if (B.set !== 9 && B.set >= s.reg) B.set = s.reg - 1; const L = B.set === 9 ? sems : SL.map(x => `${x}_${REG_SET[B.set]}`); if (!L.includes(B.make)) B.make = L[0] ?? ''; const k = B.make, b = BASES[k];
  const pick = h('div', 'kraje dole', ...REG_SET.map((_, i) => coin(i, { on: i === B.set, off: i >= s.reg, label: SETS[REG_SET[i]].n, f: () => { if (i >= s.reg) { B.say(`Sadu ${SETS[REG_SET[i]].n} vyrobíš, až otevřeš ${REGIONS[i]?.n ?? 'další kraj'}`, true); return; } B.set = i; B.draw(); } }))), sb = h('button', 'mince semy' + (B.set === 9 ? ' ma' : ''), ico('sem')); sb.type = 'button'; sb.setAttribute('aria-label', 'Šémy'); sb.setAttribute('aria-pressed', String(B.set === 9)); tap(sb, () => { B.set = 9; B.draw(); }); pick.append(sb);
  if (!b) return [pick, desk(null, [h('div', 'nic', h('h2', '', 'Žádný šém k opsání'), h('p', '', 'Až nějaký najdeš na výpravě, písař ti ho tady opíše.'))], [])];
  const strip = h('div', 'pas', ...L.map(q => tile(P, q, Math.max(0, s.found[q] ?? 0), { on: q === k, ghost: s.found[q] === undefined, label: BASES[q].n, f: () => { B.make = q; B.draw(); } }))), have = s.items.filter(i => i.k === k).sort((x, y) => y.r - x.r || y.lv - x.lv)[0], c = craftCost(k), ok = can(s, c), pe = 12 - s.pity.e, pl = 50 - s.pity.l;
  const go = btn('b hl1 cn', () => { if (!can(s, c)) { B.say(lacking(s, c), true); return; } const it = craft(s, k, R); if (!it) return; B.c.home.forge(1.3); B.done('vyroba'); B.reveal([it], { again: () => go2() }); }, h('span', '', 'Vyrobit'), price(P, s, c)); if (!ok) go.classList.add('nejde'); const go2 = (): void => { B.sheet(null); (B.main.querySelector('.akce .hl1') as HTMLElement | null)?.click(); };
  return [pick, purse(P, s, [...new Set([c[0][0], MI.kamen, c[2][0]])]), desk(strip, [h('div', 'vec', h('div', '', h('h2', '', b.n), h('p', '', does(k)))), oddsBar(odds(craftLuck(lvl(s, 'pec')))), h('p', 'pozn', pe <= 1 ? 'Příští kus bude Epic nebo lepší.' : `Nejpozději za ${cnt(pe, 'výrobu', 'výroby', 'výrob')} přijde Epic, za ${cnt(pl, 'výrobu', 'výroby', 'výrob')} Legendary.`, have ? ` Nejlepší, co už máš: ${RAR[have.r]}, ${have.lv}.\u00a0úroveň.` : ' Tenhle kus ještě nemáš.'), b.set ? h('div', 'sd', h('h3', '', `Sada ${SETS[b.set].n}`), gifts(b.set, 0)) : null], [go], 'v' + k)];
}
