// The moment when a seal breaks and he sees what he got.
import { MATS, RAR } from '../sim/defs.js';
import { BASES, SETS, affText, main, power, type Item } from '../sim/items.js';
import { item, wear, worn, worth, slotOf } from '../meta/meta.js';
import { SLOTS } from '../sim/items.js';
import { sound } from '../audio/audio.js';
import { btn, h, ico, num } from './dom.js';
import { diff, rarity, tile } from './bits.js';
import { ROMAN } from '../sim/sady.js';
import { does } from './vyroba.js';
import { show } from './pics.js';
import type { Base } from './base.js';

const still = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function reveal(B: Base, L: Item[], o: { title?: string; again?: () => void; done?: () => void }): void {
  let i = 0; const { s, P } = B.c, box = h('div', 'over odhal'); box.setAttribute('role', 'dialog'); const end = (): void => { B.sheet(null); o.done?.(); };
  const open = (): void => { const it = L[i], b = BASES[it.k], on = worn(s)[SLOTS.indexOf(slotOf(it))], last = i === L.length - 1, /* a piece of the style he is building is what he wants even when it is weaker by itself */ mine = !!b.set && (b.set === s.styl || b.set === B.style), better = !on || power(it) > power(on) || (mine && (BASES[on.k].set !== b.set || worth(it) > worth(on))), im = h('img', '') as HTMLImageElement; show(im, P, it.k, it.r); im.alt = ''; box.className = `over odhal r${it.r} je`; box.textContent = ''; sound.play('raz' + it.r, 0.9);
    const next = (): void => { if (last) end(); else { i++; close(); } };
    box.append(h('div', 'paprsky'), h('div', 'kus3', im), h('div', 'popis', h('p', 'nad', o.title ?? (L.length > 1 ? `${i + 1}. z ${L.length}` : '')), h('h2', '', b.n), rarity(it.r), h('p', 'umi', b.set ? `${SETS[b.set].cls}, ${ROMAN[b.t!]}. sada ${SETS[b.set].sets[b.t!]}` : does(it.k)), h('div', 'vlast', ...main(it).map(m => h('p', 'hlv', h('b', '', m.t), m.n)), ...it.a.map(([k, q]) => { const [t, n] = affText(it, k, q); return h('p', '', h('b', '', t), n); })), h('p', 'srov', `Síla ${num(power(it))}`, on && on !== it ? (Math.round(power(it) - power(on)) ? h('span', '', '\u00a0', diff(power(it), power(on)), h('small', '', ' proti tomu, co máš na sobě')) : h('small', '', ', stejně jako to, co máš na sobě')) : null),
      h('div', 'akce', o.title === 'Povýšeno' || on === it ? null : btn('b' + (better ? ' hl1' : ''), () => { const q = item(s, it.id); if (q) wear(s, q); B.done(); next(); }, 'Nasadit'), o.again && last ? btn('b' + (better ? '' : ' hl1'), () => { B.sheet(null); o.again!(); }, 'Ještě jednou') : null, btn('b' + ((better && o.title !== 'Povýšeno' && on !== it) || (o.again && last) ? '' : ' hl1'), next, last ? (o.done ? 'Pokračovat' : 'Zavřít') : 'Další')))); };
  /** Closed seal first: a short breath before the truth. */
  const close = (): void => { box.className = 'over odhal'; box.textContent = ''; const seal = h('button', 'velka', ico('sem')); seal.type = 'button'; seal.setAttribute('aria-label', 'Rozlomit pečeť'); let t = 0; const go = (): void => { clearTimeout(t); if (!seal.isConnected) return; seal.classList.add('praska'); setTimeout(open, still() ? 0 : 210); }; seal.addEventListener('click', go); box.append(seal, L.length > 1 ? h('p', 'kolik', `${i + 1} z ${L.length}`) : ''); t = window.setTimeout(go, still() ? 80 : 620); };
  B.sheet(box); close(); void MATS; void RAR; void tile;
}
