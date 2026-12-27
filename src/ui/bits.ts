// Pieces that all screens of the workshop share.
import { MATS, MI, RAR, REGIONS, type Rar } from '../sim/defs.js';
import { BASES, REG_SET, SETS, power, type Item } from '../sim/items.js';
import { can, type Cost, type Save } from '../meta/meta.js';
import type { Portraits } from '../gfx/portrait.js';
import { h, ico, num, tap } from './dom.js';
import { show } from './pics.js';
import { ROMAN, wants } from '../sim/sady.js';

/** Style he goes after: things that belong to it carry a star. */
let way = ''; export const follow = (id: string): void => { way = id; }, wanted = (k: string): boolean => !!way && wants(way, k);
/** Sign of a set: who he becomes in it. */
export const sign = (id: string): Node => ico('s_' + id);
export const hex = (c: number): string => '#' + c.toString(16).padStart(6, '0');
/** Medallion of a planet: the sign, struck in its metal. */
export function coin(r: number, o: { on?: boolean; off?: boolean; f?: () => void; label?: string } = {}): HTMLElement { const R = REGIONS[r], S = SETS[REG_SET[r]], e = h(o.f ? 'button' : 'span', `mince p${r}` + (o.on ? ' ma' : '') + (o.off ? ' zamc' : '')); e.style.setProperty('--k', hex(S.c)); e.append(h('i', '', S.sign + '\ufe0e')); if (o.off) e.append(ico('zamek')); if (o.f) { (e as HTMLButtonElement).type = 'button'; e.setAttribute('aria-label', o.label ?? R?.n ?? S.n); e.setAttribute('aria-pressed', String(!!o.on)); tap(e, o.f); } return e; }
/** Square with a picture of a thing; the frame and the number of points below tell its rarity. */
export function tile(P: Portraits, k: string, r: number, o: { lv?: number; on?: boolean; worn?: boolean; fresh?: boolean; f?: () => void; label?: string; ghost?: boolean } = {}): HTMLElement {
  const e = h(o.f ? 'button' : 'span', `dl r${r}` + (o.on ? ' ma' : '') + (o.ghost ? ' stin' : '')), im = h('img', '') as HTMLImageElement; show(im, P, k, r); im.alt = ''; e.append(im); const b = BASES[k]; if ((b.slot === 'sem' || b.slot === 'srdce') && b.abil) e.append(h('span', 'ab', ico(b.abil))); const star = !!way && !o.ghost && wants(way, k); if (b.t) e.append(h('i', `rm t${b.t}` + (star ? ' chci' : ''), ROMAN[b.t])); if (o.lv) e.append(h('b', 'lv', String(o.lv))); e.append(h('span', 'body', ...Array.from({ length: r + 1 }, () => h('i', '')))); if (star && !b.t) e.append(h('span', 'sty', ico('znacka'))); if (o.worn) e.append(h('span', 'nos', ico('hotovo'))); if (o.fresh) e.append(h('span', 'nove')); if (o.f) { (e as HTMLButtonElement).type = 'button'; e.setAttribute('aria-label', o.label ?? `${b.n}, ${RAR[r]}`); if (o.on !== undefined) e.setAttribute('aria-pressed', String(o.on)); tap(e, o.f); } return e;
}
export const rarity = (r: Rar, t: string = RAR[r]): HTMLElement => h('span', `rar r${r}`, h('i', ''), t);
/** What it costs; what is missing is red and says how much he has. */
export function price(P: Portraits, s: Save, c: Cost): HTMLElement { return h('span', 'cena', ...c.map(([m, n]) => { const ok = s.mats[m] >= n, im = h('img', ''); im.src = P.mat(m); im.alt = MATS[m].n; return h('span', ok ? '' : 'chybi', im, h('b', '', num(n)), ok ? null : h('small', '', `máš\u00a0${num(s.mats[m])}`)); })); }
export const lacking = (s: Save, c: Cost): string => (can(s, c) ? '' : 'Chybí ' + c.filter(([m, n]) => s.mats[m] < n).map(([m, n]) => `${num(n - s.mats[m])}\u00a0${MATS[m].g}`).join(', '));
/** Row of materials: what matters on this screen. */
export function purse(P: Portraits, s: Save, L: number[]): HTMLElement { return h('div', 'mesec', ...L.map(m => { const im = h('img', ''); im.src = P.mat(m); im.alt = MATS[m].n; return h('span', '', im, h('b', '', num(s.mats[m]))); })); }
export const GEMS = [MI.granat, MI.vltavin, MI.lapis];
export const diff = (a: number, b: number): HTMLElement | null => { const d = Math.round(a - b); return d === 0 ? null : h('span', d > 0 ? 'lepsi' : 'horsi', `${d > 0 ? '+' : '−'}${num(Math.abs(d))}`); };
export const strong = (i: Item | null): number => (i ? power(i) : 0);
export const pct = (p: number): string => `${p < 0.1 ? (p * 100).toLocaleString('cs-CZ', { maximumFractionDigits: 1 }) : Math.round(p * 100)}\u00a0%`;
/** Bar of the five rarities with their chances. */
export function oddsBar(o: number[]): HTMLElement { return h('div', 'sance', ...o.map((p, r) => h('span', `r${r}`, h('i', ''), h('b', '', p < 0.0005 ? '<\u00a00,1\u00a0%' : pct(p)), h('small', '', RAR[r])))); }
