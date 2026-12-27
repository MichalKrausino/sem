// Pause: the bag of this walk. What he wears, which words he has in his mouth, what he has found so far.
import { MATS, RAR, WORDS } from '../sim/defs.js';
import { BASES, SETS, SLOTN } from '../sim/items.js';
import { CNT, ROMAN, giftLine } from '../sim/sady.js';
import type { World } from '../sim/world.js';
import type { Portraits } from '../gfx/portrait.js';
import { slotOf, worn, type Save } from '../meta/meta.js';
import { btn, h, num } from './dom.js';
import { hex, sign, tile } from './bits.js';
import { does } from './vyroba.js';

export function pauseCard(w: World, s: Save, P: Portraits, o: { go: () => void; give: () => void; set: () => void }): HTMLElement {
  const tell = h('p', 'pozn rekni', 'Klepni na věc nebo na slovo a uvidíš, co dělá.'), box = h('div', 'pz2 rol'); let on: Element | null = null; const say = (e: Element, n: string, t: string): void => { on?.classList.remove('ma'); on = e; e.classList.add('ma'); tell.textContent = ''; tell.append(h('b', '', n), ` ${t}`); };
  const D = w.load.deg ?? {}, part = (n: string, ...k: (Node | null)[]): HTMLElement => h('div', 'cast', h('h3', '', n), ...k), W = worn(s), words = Object.keys(w.words), sets = Object.entries(w.load.sets).filter(e => e[1] >= 2).sort((a, b) => b[1] - a[1]), ore = w.tally.map((n, m) => [m, n]).filter(e => e[1] > 0);
  const thing = (k: string, r: number, lv = 0, t = ''): HTMLElement => { const e: HTMLElement = tile(P, k, r, { lv, label: `${BASES[k].n}, ${RAR[r]}`, f: () => say(e, `${BASES[k].n}${t}.`, does(k)) }); return e; };
  box.append(part('Na sobě', h('div', 'rada8', ...W.filter(i => i !== null).map(i => thing(i.k, i.r, i.lv, `, ${SLOTN[slotOf(i)].toLowerCase()}`))), sets.length ? h('div', 'cipy', ...sets.map(([k, n]) => { const S = SETS[k], c = Math.min(5, n), e: HTMLElement = btn('cip sada3', () => say(e, `${S.cls}.`, CNT.filter(q => D[k + q]).map(q => giftLine(S.gift[q], D[k + q])).join(' ')), sign(k), h('span', '', S.cls), h('small', '', `${c}/5`), h('i', 'rm t' + (D[k + 5] || D[k + 4] || D[k + 2]), ROMAN[D[k + 5] || D[k + 4] || D[k + 2]])); e.style.setProperty('--k', hex(S.c)); return e; })) : null),
    part('Slova v šému', words.length ? h('div', 'cipy', ...words.map(k => { const n = w.words[k], e: HTMLElement = btn(`cip sl5 r${WORDS[k].r}`, () => say(e, `${WORDS[k].n}.`, WORDS[k].d(n)), h('i', ''), h('span', '', WORDS[k].n), n > 1 ? h('small', '', `${n}×`) : null); return e; })) : h('p', 'pozn', 'Zatím žádné. První dostaneš, až porazíš pár nepřátel.')),
    part('Našel jsi', w.loot.length ? h('div', 'rada8', ...w.loot.map(l => thing(l.k, l.r))) : null, ore.length ? h('div', 'mesec', ...ore.map(([m, n]) => { const im = h('img', ''); im.src = P.mat(m); im.alt = MATS[m].n; return h('span', '', im, h('b', '', num(n))); })) : null, h('p', 'pozn', ore.length || w.loot.length ? 'Tohle ti zůstane, i kdybys výpravu vzdal.' : 'Zatím nic. Co vytěžíš, ti zůstane, i kdybys výpravu vzdal.')));
  return h('div', 'over', h('div', 'menu pauza', h('div', 'sl2', h('h2', '', 'Pauza'), btn('b hl1', o.go, 'Pokračovat'), btn('b', o.set, 'Nastavení'), btn('b', o.give, 'Vzdát výpravu')), h('div', 'pz1', box, tell)));
}
