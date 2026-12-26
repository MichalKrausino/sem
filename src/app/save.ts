// What stays between runs. One record in the browser's own storage, with a second copy for the case that the first one breaks.
import { MATS } from '../sim/defs.js';
import { BASES, SETS, SLOTS } from '../sim/items.js';
import { OLDSTYL } from '../sim/sady.js';
import { ZNAKY } from '../sim/znaky.js';
import { BASEH, NREG, fresh, plain, tasks, type Save } from '../meta/meta.js';
export type { Save };
const K = 'sem.v1';
/** Older and damaged records are filled up from a new one; nothing he earned is thrown away. */
export function mend(o: Partial<Save> & { v?: number }): Save {
  const f = fresh(), s = { ...f, ...o, v: 2 as const, set: { ...f.set, ...o.set }, pity: { ...f.pity, ...o.pity }, at: { ...f.at, ...o.at } } as Save; if (o.v !== 2) { s.items = f.items; s.on = f.on; s.nid = f.nid; s.found = f.found; }
  s.mats = MATS.map((_, i) => Math.max(0, Math.round(Number(o.mats?.[i]) || 0))); s.items = s.items.filter(i => i && BASES[i.k] && Number.isFinite(i.lv)); s.nid = Math.max(s.nid, 1 + Math.max(0, ...s.items.map(i => i.id))); for (const [i, k] of SLOTS.entries()) if (!s.items.some(q => q.id === s.on[i] && BASES[q.k].slot === k)) { const old = s.items.find(a => BASES[a.k].slot === k), base = f.items.find(a => a.k === plain(k)); if (!old && !base) { s.on[i] = 0; continue; } const q = old ?? { ...base!, id: s.nid++ }; if (!s.items.includes(q)) s.items.push(q); s.on[i] = q.id; } s.nid = Math.max(s.nid, 1 + Math.max(0, ...s.items.map(i => i.id)));
  s.hw ??= 0; while (s.off.length < NREG) s.off.push([]); while (s.done.length < NREG) s.done.push(0); while (s.slain.length < NREG) s.slain.push(0); /* lords beaten before their next region existed */ while (s.reg < NREG && s.slain[s.reg - 1] > 0) { s.reg++; s.hour = Math.max(s.hour, BASEH[s.reg - 1]); } s.hour = Math.max(s.hour, BASEH[s.reg - 1]); s.on.length = SLOTS.length; s.zn = (s.zn ?? []).filter(z => ZNAKY[z]); if (!s.ways || typeof s.ways !== 'object') s.ways = {}; s.lock = (Array.isArray(o.lock) ? o.lock : []).filter(i => s.items.some(q => q.id === i)); if (o.sv !== 2) { /* styles were advice then, now every set is one */ s.styl = OLDSTYL[s.styl] ?? s.styl; s.sv = 2; } if (!SETS[s.styl]) s.styl = ''; if (!o.deeds) { /* he had been playing before anybody counted */ s.deeds = { 'k:vse': s.kills, 'k:pest': Math.round(s.kills * 0.45), 'k:rozpad': Math.round(s.kills * 0.4), serie: s.best, patra: s.floors, vyhry: s.wins, slova: s.words.length }; } s.quests = s.quests.filter(q => q && q.id); tasks(s); return s;
}
export function load(): Save { for (const k of [K, K + '.b']) { try { const s = JSON.parse(localStorage.getItem(k) ?? 'null') as Save | null; if (s && Array.isArray(s.mats)) return mend(s); } catch { /* try the other copy */ } } return mend({ v: 2 }); }
let n = 0; export function store(s: Save): void { try { const t = JSON.stringify(s); localStorage.setItem(K, t); if (n++ % 4 === 0) localStorage.setItem(K + '.b', t); if (n === 2) /* the phone should not throw it away when space runs out */ void navigator.storage?.persist?.().catch(() => {}); } catch { /* private window: play without saving */ } }
