// Where to go tonight: region, hour of the clock, and what every mission can give.
import { MATS, MI, MISSIONS, MODS, REGIONS, type MisKind, type Mission } from '../sim/defs.js';
import { BASES, SETS, dropTable, fairPower, gemChance, missionLuck, odds, totalPower } from '../sim/items.js';
import { BASEH, HUNT, daily, hourName, hunt, huntReady, lootK, minutes, offers, swapOffers, swapsADay, swapsLeft, worn } from '../meta/meta.js';
import { btn, cnt, h, ico, num, tap } from './dom.js';
import { coin, oddsBar, pct, purse, tile } from './bits.js';
import { sheet, type Base } from './base.js';
import { emblem } from './pics.js';

export const today = (): string => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const RISK = ['Snadná', 'Přiměřená', 'Těžká', 'Šílená'];
export const risk = (P: number, m: Mission): number => { const k = P / fairPower(m.hour, m.floors); return k >= 1.3 ? 0 : k >= 0.92 ? 1 : k >= 0.68 ? 2 : 3; };
const KIND: Record<MisKind, string> = { tezba: 'tezba', hnizda: 'hnizda', obrana: 'pec', lov: 'pan', straz: 'silni', vozik: 'vozik', propast: 'propast' };
export function missions(B: Base): HTMLElement[] {
  const { s, P, R } = B.c, i = s.at.reg, G = REGIONS[i], lo = BASEH[i], h0 = Math.min(s.hour, Math.max(lo, s.at.hour)); s.at.hour = h0; const L = offers(s, i, R), pow = totalPower(worn(s)), day = today(), D = daily(s, day);
  const step = (d: number): void => { if (d > 0 && h0 >= s.hour) { B.say(`${hourName(h0 + 1)} se otevře, až v téhle dokončíš výpravu`); return; } if (d < 0 && h0 <= lo) { B.say(lo > 1 ? `Do kraje ${G.n} se chodí nejdřív ve ${lo}. hodině` : 'Dřív už to nejde'); return; } s.at.hour = Math.min(s.hour, Math.max(lo, h0 + d)); B.c.save(); B.draw(); };
  const regs = h('div', 'kraje', ...SETNAMES.map((_, r) => coin(r, { on: r === i, off: r >= s.reg, label: REGIONS[r]?.n, f: () => { if (r >= s.reg) { B.say(REGIONS[r] ? `${REGIONS[r].n}: nejdřív skol pána, který vládne pod místem ${REGIONS[s.reg - 1].n}` : 'Tenhle kraj ještě spí', true); return; } s.at.reg = r; s.at.hour = Math.min(s.hour, Math.max(BASEH[r], s.at.hour)); B.c.save(); B.draw(); } })));
  const minus = btn('krok', () => step(-1), h('i', 'min')), plus = btn('krok', () => step(1), h('i', 'plu')); minus.classList.toggle('tup', h0 <= lo); plus.classList.toggle('tup', h0 >= s.hour); minus.setAttribute('aria-label', 'Nižší hodina'); plus.setAttribute('aria-label', 'Vyšší hodina');
  const head = h('header', 'hl2', regs, purse(P, s, [MI[G.metal], MI.granat, ...(s.mats[MI.vltavin] || s.hour > 3 ? [MI.vltavin] : []), ...(s.mats[MI.lapis] ? [MI.lapis] : [])]));
  const hour = h('div', 'hodina', h('h1', '', G.n), minus, h('b', '', hourName(h0)), plus, h('p', '', h0 > 1 ? `Kořist +${Math.round(12 * (h0 - 1))}\u00a0%` : ''), swapsADay(s.up.orloj ?? 0) ? btn('b tichy jine', () => { if (swapOffers(s, i, day, R)) { B.c.save(); B.draw(); } else B.say('Dnes už orloj jiné výpravy neukáže'); }, ico('kostky'), `Jiné (${Math.max(0, swapsLeft(s, day))})`) : null, h('span', 'sil', 'Tvoje síla ', h('b', '', num(pow))));
  const card = (m: Mission, o: { n?: string; lock?: string; day?: string; cls?: string } = {}): HTMLElement => {
    const z = risk(pow, m), T = dropTable(m), e = h('button', 'vyprava ' + (o.cls ?? '') + (o.lock ? ' ceka' : ''), h('span', 'vn', ico(o.day ? 'den' : KIND[m.kind]), h('b', '', o.n ?? MISSIONS[m.kind].n)), h('span', 'vk', `${cnt(m.floors, 'patro', 'patra', 'pater')}, asi ${minutes(s, m)}\u00a0min`), o.lock ? h('span', 'riz cek', o.lock) : h('span', `riz z${z}`, RISK[z]), h('span', 'mody', ...m.mods.map(k => h('span', MODS[k].good ? 'dob' : '', ico(k), MODS[k].n))), pic(P, m), h('span', 'kor2', ...T.slice(0, 3).map(c => h('span', '', tile(P, c.k, 0), h('b', '', pct(c.p))))));
    e.type = 'button'; tap(e, () => B.sheet(detail(B, m, o))); return e;
  };
  const row = h('div', 'vypravy rol', ...L.map(m => card(m)), card(hunt(s, i), { n: 'Lov', cls: 'lov', lock: huntReady(s, i) ? undefined : `Ještě ${cnt(HUNT - s.done[i], 'výprava', 'výpravy', 'výprav')}` }), s.runs >= 3 ? card(D, { n: 'Denní', cls: 'den', day, lock: s.day === day ? 'Hotovo, zítra další' : undefined }) : null); row.dataset.k = 'vypravy';
  return [head, hour, row];
}
const SETNAMES = Object.values(SETS); const pic = (P: Base['c']['P'], m: Mission): HTMLElement => { const e = h('span', 'obr'); e.style.backgroundImage = `url(${emblem(P, m)})`; return e; };
/** Everything about one mission before setting out. */
function detail(B: Base, m: Mission, o: { n?: string; lock?: string; day?: string }): HTMLElement {
  const { s, P } = B.c, pow = totalPower(worn(s)), fair = fairPower(m.hour, m.floors), z = risk(pow, m), T = dropTable(m), G = REGIONS[m.region], k = lootK(s, m), dvoje = m.floors >= 8 || m.kind === 'lov'; const go = btn('b hl1', () => { B.sheet(null); B.c.play(m, o.day); }, o.lock ? 'Zatím nejde' : 'Vyrazit'); go.disabled = !!o.lock; go.dataset.f = '1';
  return sheet(B, 'vyklad', h('div', 'vl', h('h2', '', o.n ?? MISSIONS[m.kind].n), h('p', 'pod', `${G.n}, ${hourName(m.hour)}`), h('p', '', o.day ? 'Zvláštní výprava, každý den jiná. Za dokončení dostaneš navíc 3 české granáty a vltavín.' : MISSIONS[m.kind].d), h('p', `riz z${z}`, `${RISK[z]}. `, h('span', '', `Chce to sílu asi ${num(fair)}, ty máš ${num(pow)}.`)), ...m.mods.map(q => h('p', 'mod ' + (MODS[q].good ? 'dob' : ''), ico(q), h('span', '', h('b', '', MODS[q].n), ` ${MODS[q].d}${MODS[q].loot ? ` Kořist +${Math.round(MODS[q].loot * 100)}\u00a0%.` : ''}`))), h('p', 'pozn', `Za dokončení dostaneš ${dvoje ? 'dva kusy' : 'jeden kus'} z nabídky jistě. Co posbíráš, ti zůstane, i kdybys padl.${k > 1.005 ? ` Rudy dostaneš ${k.toLocaleString('cs-CZ', { maximumFractionDigits: 1 })}krát tolik.` : ''}`), h('div', 'akce', go, btn('b tichy', () => B.sheet(null), 'Zpět'))),
    h('div', 'vp', h('h3', '', 'Co může padnout'), h('div', 'pady', ...T.map(c => { const b = BASES[c.k]; return h('div', '', tile(P, c.k, b.min ?? 0), h('span', '', h('b', '', b.n), h('small', '', b.set ? `Sada ${SETS[b.set].n}` : c.k.startsWith('u_') ? 'Relikvie, jinde ji nenajdeš' : 'Schopnost')), h('strong', '', pct(c.p))); })), h('h3', '', 'Jak vzácné budou'), oddsBar(odds(missionLuck(m))), h('div', 'kameny', ...[{ k: G.metal, p: 1 }, ...gemChance(m)].map(c => { const im = h('img', ''); im.src = P.mat(MI[c.k]); return h('span', '', im, h('b', '', c.p >= 0.995 ? 'jistě' : pct(c.p)), h('small', '', MATS[MI[c.k]].n)); }))));
}
