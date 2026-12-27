// Signs, what can be done with one thing, and all his numbers together.
import { MATS, RAR, type Rar } from '../sim/defs.js';
import { BASES, SETS, affText, lvCap, totalPower, type Item, type Tier } from '../sim/items.js';
import { CNT, ROMAN } from '../sim/sady.js';
import { DRUHY, ZNAKY } from '../sim/znaky.js';
import { can, carve, carved, deed, lift, liftCost, locked, melt, newSigns, nextUp, promote, rarCost, reCost, reforge, scrap, wearing, worn, znakOpen, znakRoom, znakUsed, type Cost } from '../meta/meta.js';
import { btn, h, ico, num, tap } from './dom.js';
import { hold as keep } from './dotyk.js';
import { lacking, price } from './bits.js';
import { sheet, type Base } from './base.js';

export const list = (c: Cost): string => c.map(([m, n]) => `${num(n)}\u00a0${MATS[m].g}`).join(', ');
/** Header of a page that lies over the whole screen. */
export const top = (B: Base, n: string, ...k: (Node | null)[]): HTMLElement => { const b = btn('zpet', () => { B.view = 'vec'; B.draw(); }, h('i', '')); b.setAttribute('aria-label', 'Zpět do inventáře'); return h('header', 'hlava2', b, h('h2', '', n), ...k); };
export const pips = (n: number, c = ''): HTMLElement => h('span', 'pip ' + c, ...Array.from({ length: n }, () => h('i', '')));
/** Signs carved into the clay. */
export function signs(B: Base): HTMLElement[] {
  const { s } = B.c, room = znakRoom(s), on = carved(s), used = znakUsed(s), fresh = newSigns(s), K = Object.keys(DRUHY) as (keyof typeof DRUHY)[], here = Object.values(ZNAKY).filter(z => z.t === B.cat); if (!room) return [h('section', 'kodex', top(B, 'Znaky'), h('div', 'nic2', ico('znaky'), h('h3', '', 'Znaky vyrývá písař'), h('p', '', 'Každý znak dá golemovi jednu vlastnost napořád, ať má na sobě cokoli. Získáš je za to, co v podzemí dokážeš. Nejdřív ale postav Skriptorium.'), btn('b hl1', () => { B.view = 'vec'; B.c.home.go('dilna', 'skriptorium'); B.show('dilna'); }, 'Do Dílny')))];
  const cap = h('div', 'kapac', h('span', 'pip', ...Array.from({ length: room }, (_, i) => h('i', i < used ? 'ma' : ''))), h('b', '', room === used ? 'Plno' : `Volné ${room - used}`));
  const cats = h('div', 'kat rol', ...K.map(k => { const L = Object.values(ZNAKY).filter(z => z.t === k), n = L.filter(z => znakOpen(s, z.id)).length, b = h('button', (k === B.cat ? 'ma' : '') + (L.some(z => fresh.includes(z.id)) ? ' neco' : ''), ico(k), h('span', '', DRUHY[k]), h('small', '', `${n}/${L.length}`)); b.type = 'button'; b.setAttribute('aria-pressed', String(k === B.cat)); tap(b, () => { B.cat = k; B.draw(); }); return b; })); cats.dataset.k = 'kat';
  const cards = h('div', 'zkarty rol', B.cat === 'zakon' ? h('p', 'pozn cela', 'Zákon změní, jak golem funguje. Platit může jen jeden.') : !used ? h('p', 'pozn cela', 'Klepni na znak a písař ho vyryje. Platí pořád, ať máš na sobě cokoli, a kdykoli ho vyměníš.') : null, ...here.map(z => { const open = znakOpen(s, z.id), is = on.includes(z.id), have = deed(s, z), m = h('span', 'mira', h('i', '')); (m.firstChild as HTMLElement).style.transform = `scaleX(${have / z.u[1]})`; const e = btn('znak' + (is ? ' ma' : '') + (open ? '' : ' zamc') + (z.t === 'zakon' ? ' zakon' : ''), () => { const r = carve(s, z.id); if (r) { B.say(r, true); return; } B.done('dlato'); }, h('b', '', z.n), pips(z.c), h('span', 'zt', z.d), open ? null : h('span', 'zu', h('span', '', z.u[2]), h('small', '', `${num(have)} z\u00a0${num(z.u[1])}`), m)); e.setAttribute('aria-pressed', String(is)); return e; })); cards.dataset.k = 'zn' + B.cat;
  for (const z of here) if (fresh.includes(z.id)) s.znseen.push(z.id); return [h('section', 'kodex vedle', cats, h('div', 'vedle2', top(B, 'Znaky', cap), cards))];
}
/** Promotion with a bang. */
export function raise(B: Base, i: Item): void { if (promote(B.c.s, i, B.c.R)) { B.sheet(null); B.done('vyroba'); B.reveal([i], { title: 'Povýšeno' }); } }
/** Into the fire and out as a piece of a better set. */
export function better(B: Base, i: Item, to: Tier): void { const { s } = B.c, c = liftCost(i, to); if (!can(s, c)) { B.say(lacking(s, c), true); return; } if (lift(s, i, to)) { B.sheet(null); B.done('vyroba'); B.reveal([i], { title: `Překováno na ${ROMAN[to]}. sadu` }); } }
export function more(B: Base, i: Item): HTMLElement {
  const { s, P, R } = B.c, b = BASES[i.k], rc = rarCost(i), re = reCost(i), on = wearing(s, i), back = scrap(i), to = nextUp(s, i), lc = to ? liftCost(i, to) : [];
  const x = btn('zavri', () => B.sheet(null), h('i', 'kriz')); x.setAttribute('aria-label', 'Zavřít'); return sheet(B, 'uprava', h('header', 'phl', h('h2', '', b.n), x), h('div', 'dva', h('div', '', to ? h('h3', '', `Překovat na ${ROMAN[to]}. sadu`) : null, to ? h('p', '', `Vznikne ${SETS[b.set!].names[to][['hlava', 'trup', 'pesti', 'nohy', 'srdce'].indexOf(b.slot)]}. ${RAR[i.r]}, úroveň i vlastnosti zůstanou.`) : null, to ? btn('b hl1 cn' + (can(s, lc) ? '' : ' nejde'), () => better(B, i, to), h('span', '', 'Překovat'), price(P, s, lc)) : null,
    h('h3', '', i.r < 4 ? `Povýšit na ${RAR[i.r + 1]}` : 'Povýšit'), h('p', '', i.r < 4 ? `O ${Math.round(([1.25, 1.24, 1.226, 1.263][i.r] - 1) * 100)}\u00a0% silnější, jedna vlastnost navíc a úroveň až ${lvCap((i.r + 1) as Rar)}.` : 'Je to Mastery. Výš to nejde.'), i.r < 4 ? btn('b cn' + (to ? '' : ' hl1') + (can(s, rc) ? '' : ' nejde'), () => { if (!can(s, rc)) { B.say(lacking(s, rc), true); return; } raise(B, i); }, h('span', '', 'Povýšit'), price(P, s, rc)) : null),
    h('div', '', h('h3', '', 'Vyměnit vlastnost'), i.a.length ? h('p', 'cn2', 'Vyber jednu, vymění se za náhodnou jinou.', price(P, s, re)) : h('p', '', 'Hliněný kus nemá co vyměnit.'), h('div', 'radky', ...i.a.map(([k, q], n) => { const [t, m] = affText(i, k, q), e = btn('radek' + (can(s, re) ? '' : ' nejde'), () => { if (!can(s, re)) { B.say(lacking(s, re), true); return; } reforge(s, i, n, R); B.done('vyroba'); B.sheet(more(B, i)); }, h('b', '', t), h('span', '', m), ico('prekovat')); return e; })),
      h('h3', '', 'Roztavit'), h('p', '', on ? 'Nejdřív nasaď něco jiného.' : locked(s, i) ? 'Kus je zamčený. Nejdřív ho odemkni.' : `Vrátí se ti ${list(back)}. Kus zmizí a nejde to vzít zpět.`), on ? null : locked(s, i) ? btn('b', () => { s.lock = s.lock.filter(q => q !== i.id); B.c.save(); B.draw(); B.sheet(more(B, i)); }, ico('odemceno'), 'Odemknout') : btn('b zlo', () => { melt(s, i); B.sel = 0; B.open = false; B.sheet(null); B.done('vyroba'); B.say(`Roztaveno. Máš ${list(back)}.`); }, ico('roztavit'), 'Roztavit'))));
}
/** All that he carries, added together. */
export function stats(B: Base): HTMLElement {
  const { s } = B.c, w = B.c.home.w, S = w.s, p = (x: number): string => `${Math.round(x * 100)}\u00a0%`, L: [string, string][] = [['Kusů těla', String(S.cap)], ['Odolnost kusů', p(S.tough)], ['Zbroj', p(Math.min(0.6, S.armor))], ['Všechno poškození', p(S.dmg)], ['Síla pěstí', p(S.punch)], ['Rychlost bušení', p(S.pspeed)], ['Síla rozpadu', p(S.burst)], ['Rozpad se obnoví za', `${(2.7 * S.bcd).toLocaleString('cs-CZ', { maximumFractionDigits: 1 })}\u00a0s`], ['Síla návratu', p(S.recall)], ['Kritický zásah', p(S.crit)], ['Kritický zásah ubere', p(1 + S.critd)], ['Rychlost běhu', p(S.speed)], ['Obnova schopností', p(S.abcd)], ['Síla schopností', p(S.abp)], ['Síla spojenců', p(S.ally)], ['Síla živlů', p(S.elem)], ['Velikost výbuchů', p(S.area)], ['Štěstí', p(S.luck)], ['Rudy z žil', p(S.ore)], ['Učení', p(S.xp)]];
  const D = w.load.deg ?? {}, sets = Object.keys(w.load.sets).filter(k => D[k + 2]); return sheet(B, 'uprava', h('h2', '', `Síla ${num(totalPower(worn(s)))}`), h('dl', 'cisla2', ...L.map(([a, b]) => h('div', '', h('dt', '', a), h('dd', '', b)))), sets.length ? h('p', 'pozn', 'Působí styly: ' + sets.map(k => `${SETS[k].cls} (${CNT.filter(n => D[k + n]).map(n => `${n === 5 ? '5 kusů' : `${n} kusy`} ze sady ${ROMAN[D[k + n]]}`).join(', ')})`).join('; ') + '.') : null, btn('b hl1', () => B.sheet(null), 'Hotovo'));
}
/** Holding the button keeps going. */
export const hold = (b: HTMLElement): void => keep(b, () => { const e = document.querySelector<HTMLElement>('.akce .cn'); if (!e || e.classList.contains('nejde') || document.querySelector('.over')) return false; e.click(); return true; });
