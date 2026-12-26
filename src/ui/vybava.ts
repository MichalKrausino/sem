// What the golem wears and how to make it better.
import { MI, RAR, type Rar } from '../sim/defs.js';
import { ABIL } from '../sim/gear.js';
import { BASES, SETS, SLOTN, SLOTS, affText, loadout, lvCap, main, power, setCount, totalPower, type Item } from '../sim/items.js';
import { can, item, levelUp, lvl, maxLv, melt, promote, rarCost, reCost, reforge, scrap, slotOf, topLv, upCost, wear, wearing, worn, type Cost } from '../meta/meta.js';
import { MATS } from '../sim/defs.js';
import { btn, cnt, h, ico, num, tap } from './dom.js';
import { diff, lacking, price, purse, rarity, tile } from './bits.js';
import { desk, sheet, type Base } from './base.js';
import { does, gifts } from './vyroba.js';

const list = (c: Cost): string => c.map(([m, n]) => `${num(n)}\u00a0${MATS[m].g}`).join(', ');
export function gear(B: Base): HTMLElement[] {
  const { s, P } = B.c, W = worn(s), at = SLOTS.indexOf(B.slot), on = W[at], L = s.items.filter(i => slotOf(i) === B.slot).sort((a, b) => (a === on ? -1 : b === on ? 1 : 0) || power(b) - power(a) || b.r - a.r); let it = item(s, B.sel); if (!it || slotOf(it) !== B.slot) it = on ?? L[0]; B.sel = it?.id ?? 0;
  const slots = h('div', 'mista', ...SLOTS.map((k, i) => { const q = W[i], t = tile(P, q!.k, q!.r, { lv: q!.lv, on: k === B.slot, label: `${SLOTN[k]}: ${BASES[q!.k].n}`, fresh: s.fresh.some(f => { const e = item(s, f); return e && slotOf(e) === k; }), f: () => { B.slot = k; B.sel = 0; B.draw(); } }); return h('div', 'misto m' + i, t, h('small', '', SLOTN[k])); }));
  const sum = btn('sila', () => B.sheet(stats(B)), h('small', '', 'Síla'), h('b', '', num(totalPower(W)))); sum.setAttribute('aria-label', `Síla ${totalPower(W)}, ukázat všechny vlastnosti`);
  const spare = L.filter(i => !wearing(s, i)), strip = h('div', 'pas rol', ...L.map(i => tile(P, i.k, i.r, { lv: i.lv, on: i === it, worn: i === on, fresh: s.fresh.includes(i.id), label: `${BASES[i.k].n}, ${RAR[i.r]}, ${i.lv}. úroveň`, f: () => { s.fresh = s.fresh.filter(f => f !== i.id); B.sel = i.id; B.draw(); } })), spare.length > 1 ? uklid(B) : null); strip.dataset.k = 'pas' + B.slot; if (it && s.fresh.includes(it.id)) s.fresh = s.fresh.filter(f => f !== it!.id);
  return [slots, sum, purse(P, s, [upCost(it!)[0][0], MI.kamen]), it ? card(B, it, on, strip) : desk(strip, [], [])];
}
const uklid = (B: Base): HTMLElement => { const b = h('button', 'dl uk', ico('roztavit'), h('small', '', 'Uklidit')); b.type = 'button'; tap(b, () => B.sheet(clean(B))); return b; };
/** One thing: what it gives, against what he wears, and what can be done. */
function card(B: Base, i: Item, on: Item | null, strip: HTMLElement): HTMLElement {
  const { s, P, R } = B.c, b = BASES[i.k], isOn = i === on, top = topLv(s, i), uc = upCost(i), rc = rarCost(i), full = i.lv >= top, w = loadout(worn(s)), after = isOn ? w : loadout(worn(s).map(q => (q && slotOf(q) === b.slot ? i : q))), old = on && !isOn ? new Map(main(on).map(m => [m.k, m.v])) : null;
  const rows = [...main(i).map(m => h('p', 'hlv', h('b', '', m.t), m.n, old && old.has(m.k) && Math.abs(m.v - old.get(m.k)!) > 1e-6 ? h('span', m.v > old.get(m.k)! ? 'lepsi' : 'horsi', m.v > old.get(m.k)! ? 'víc' : 'míň') : null)), ...i.a.map(([k, q]) => { const [t, n] = affText(i, k, q); return h('p', '', h('b', '', t), n); })];
  const up = btn((isOn ? 'b hl1' : 'b') + ' cn', () => { if (i.lv >= top) return; if (!can(s, upCost(i))) { B.say(lacking(s, upCost(i)), true); return; } levelUp(s, i); B.done(); }, h('span', '', `Na ${i.lv + 1}.\u00a0úroveň`), price(P, s, uc)); if (!can(s, uc)) up.classList.add('nejde'); hold(up);
  const why = full ? (i.lv >= lvCap(i.r) ? (i.r < 4 ? `${RAR[i.r]} dosáhne nejvýš ${lvCap(i.r)}.\u00a0úrovně. Povyš ho a jde to dál.` : 'Víc už z toho nedostane ani mistr.') : `Dál to pustí lepší kovadlina: teď nejvýš ${maxLv(s)}.\u00a0úroveň.`) : '';
  const acts: (Node | null)[] = [isOn ? null : btn('b hl1', () => { wear(s, i); B.done(); }, 'Nasadit'), full ? null : up, btn('b ik', () => B.sheet(more(B, i)), h('i', 'tri')) ]; (acts[2] as HTMLElement).setAttribute('aria-label', 'Povýšit, překovat, roztavit'); if (full && i.r < 4) acts.splice(2, 0, btn('b cn' + (isOn ? ' hl1' : '') + (can(s, rc) ? '' : ' nejde'), () => { if (!can(s, rc)) { B.say(lacking(s, rc), true); return; } raise(B, i); }, h('span', '', `Povýšit na ${RAR[i.r + 1]}`), price(P, s, rc)));
  void R; return desk(strip, [h('div', 'vec', h('div', '', h('h2', '', b.n), h('p', 'rl', rarity(i.r), `${i.lv}.\u00a0úroveň z\u00a0${top}`)), h('div', 'sl3', h('small', '', isOn ? 'Nasazeno' : 'Síla'), h('b', '', num(power(i))), isOn || !on ? null : diff(power(i), power(on)))), b.weapon || b.abil || b.flag ? h('p', 'umi', does(i.k)) : null, h('div', 'vlast', ...rows), b.set ? h('div', 'sd', h('h3', '', `Sada ${SETS[b.set].n}, ${isOn ? 'máš' : 'budeš mít'} ${Math.min(4, after.sets[b.set] ?? 0)} ze 4`), gifts(b.set, after.sets[b.set] ?? 0)) : null, i.r === 4 && b.set ? h('p', 'pozn', 'Mastery se do sady počítá za dva kusy.') : null, why ? h('p', 'pozn', why) : null], acts, 'g' + i.id);
}
/** Promotion with a bang. */
function raise(B: Base, i: Item): void { if (promote(B.c.s, i, B.c.R)) { B.sheet(null); B.done('vyroba'); B.reveal([i], { title: 'Povýšeno' }); } }
function more(B: Base, i: Item): HTMLElement {
  const { s, P, R } = B.c, b = BASES[i.k], rc = rarCost(i), re = reCost(i), on = wearing(s, i), back = scrap(i);
  return sheet(B, 'uprava', h('h2', '', b.n), h('div', 'dva', h('div', '', h('h3', '', i.r < 4 ? `Povýšit na ${RAR[i.r + 1]}` : 'Povýšit'), h('p', '', i.r < 4 ? `O ${Math.round(([1.25, 1.24, 1.226, 1.263][i.r] - 1) * 100)}\u00a0% silnější, jedna vlastnost navíc a úroveň až ${lvCap((i.r + 1) as Rar)}.` : 'Je to Mastery. Výš to nejde.'), i.r < 4 ? btn('b hl1 cn' + (can(s, rc) ? '' : ' nejde'), () => { if (!can(s, rc)) { B.say(lacking(s, rc), true); return; } raise(B, i); }, h('span', '', 'Povýšit'), price(P, s, rc)) : null, h('h3', '', 'Roztavit'), h('p', '', on ? 'Nejdřív nasaď něco jiného.' : `Vrátí se ti ${list(back)}. Kus zmizí a nejde to vzít zpět.`), on ? null : btn('b zlo', () => { melt(s, i); B.sel = 0; B.sheet(null); B.done('vyroba'); B.say(`Roztaveno. Máš ${list(back)}.`); }, ico('roztavit'), `Roztavit ${b.n}`)),
    h('div', '', h('h3', '', 'Překovat vlastnost'), i.a.length ? h('p', 'cn2', 'Vyber jednu, vymění se za náhodnou jinou.', price(P, s, re)) : h('p', '', 'Hliněný kus nemá co překovat.'), h('div', 'radky', ...i.a.map(([k, q], n) => { const [t, m] = affText(i, k, q), e = btn('radek' + (can(s, re) ? '' : ' nejde'), () => { if (!can(s, re)) { B.say(lacking(s, re), true); return; } reforge(s, i, n, R); B.done('vyroba'); B.sheet(more(B, i)); }, h('b', '', t), h('span', '', m), ico('prekovat')); return e; })), btn('b tichy', () => B.sheet(null), 'Hotovo'))));
}
/** Throws the weak ones into the furnace at once. */
function clean(B: Base): HTMLElement {
  const { s } = B.c, get = (r: number): Item[] => s.items.filter(i => i.r <= r && !wearing(s, i)), row = (r: number): HTMLElement => { const L = get(r), S = new Map<number, number>(); for (const i of L) for (const [m, n] of scrap(i)) S.set(m, (S.get(m) ?? 0) + n); const e = btn('b zlo', () => { for (const i of L) melt(s, i); B.sel = 0; B.sheet(null); B.done('vyroba'); B.say(`Roztaveno: ${cnt(L.length, 'kus', 'kusy', 'kusů')}`); }, `Roztavit ${cnt(L.length, 'kus', 'kusy', 'kusů')}`); e.disabled = !L.length; return h('div', 'uk2', h('p', '', h('b', '', r ? 'Common a Rare' : 'Jen Common'), L.length ? ` Vrátí se ${list([...S])}.` : ' Nic takového neleží.'), e); };
  return sheet(B, 'uprava', h('h2', '', 'Uklidit nepoužité'), h('p', '', 'Všechno, co golem nemá na sobě, ve všech místech. Nejde to vzít zpět.'), row(0), row(1), btn('b tichy', () => B.sheet(null), 'Nechat být'));
}
/** All that he carries, added together. */
function stats(B: Base): HTMLElement {
  const { s } = B.c, w = B.c.home.w, S = w.s, p = (x: number): string => `${Math.round(x * 100)}\u00a0%`, L: [string, string][] = [['Kusů těla', String(S.cap)], ['Odolnost kusů', p(S.tough)], ['Zbroj', p(Math.min(0.6, S.armor))], ['Všechno poškození', p(S.dmg)], ['Síla pěstí', p(S.punch)], ['Rychlost bušení', p(S.pspeed)], ['Síla rozpadu', p(S.burst)], ['Rozpad se obnoví za', `${(2.7 * S.bcd).toLocaleString('cs-CZ', { maximumFractionDigits: 1 })}\u00a0s`], ['Síla návratu', p(S.recall)], ['Kritický zásah', p(S.crit)], ['Kritický zásah ubere', p(1 + S.critd)], ['Rychlost běhu', p(S.speed)], ['Obnova schopností', p(S.abcd)], ['Štěstí', p(S.luck)], ['Rudy z žil', p(S.ore)], ['Učení', p(S.xp)]];
  const sets = Object.entries(w.load.sets).filter(e => e[1] >= 2); void lvl; void ABIL; void setCount; return sheet(B, 'uprava', h('h2', '', `Síla ${num(totalPower(worn(s)))}`), h('dl', 'cisla2', ...L.map(([a, b]) => h('div', '', h('dt', '', a), h('dd', '', b)))), sets.length ? h('p', 'pozn', 'Působí sady: ' + sets.map(([k, n]) => `${SETS[k].n} (${Math.min(4, n)} ze 4)`).join(', ') + '.') : null, btn('b hl1', () => B.sheet(null), 'Hotovo'));
}
/** Holding the button keeps going. */
export function hold(b: HTMLElement): void { let t = 0, n = 0; const stop = (): void => { clearTimeout(t); n = 0; }; const again = (): void => { const e = document.querySelector<HTMLElement>('.akce .cn'); if (!e || e.classList.contains('nejde') || document.querySelector('.over')) { stop(); return; } e.click(); t = window.setTimeout(again, Math.max(70, 190 - n++ * 12)); }; b.addEventListener('pointerdown', () => { t = window.setTimeout(again, 420); addEventListener('pointerup', stop, { once: true }); addEventListener('pointercancel', stop, { once: true }); }); }
