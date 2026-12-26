// What stays between runs. One record in the browser's own storage, with a second copy for the case that the first one breaks.
import { MATS } from '../sim/defs.js';
import { BASES, SLOTS } from '../sim/items.js';
import { BASEH, NREG, fresh, tasks, type Save } from '../meta/meta.js';
export type { Save };
const K = 'sem.v1';
/** Older and damaged records are filled up from a new one; nothing he earned is thrown away. */
export function mend(o: Partial<Save> & { v?: number }): Save {
  const f = fresh(), s = { ...f, ...o, v: 2 as const, set: { ...f.set, ...o.set }, pity: { ...f.pity, ...o.pity }, at: { ...f.at, ...o.at } } as Save; if (o.v !== 2) { s.items = f.items; s.on = f.on; s.nid = f.nid; s.found = f.found; }
  s.mats = MATS.map((_, i) => Math.max(0, Math.round(Number(o.mats?.[i]) || 0))); s.items = s.items.filter(i => i && BASES[i.k] && Number.isFinite(i.lv)); for (const [i, k] of SLOTS.entries()) if (!s.items.some(q => q.id === s.on[i] && BASES[q.k].slot === k)) { const q = s.items.find(a => BASES[a.k].slot === k) ?? { ...f.items[i], id: ++s.nid }; if (!s.items.includes(q)) s.items.push(q); s.on[i] = q.id; } s.nid = Math.max(s.nid, 1 + Math.max(0, ...s.items.map(i => i.id)));
  while (s.off.length < NREG) s.off.push([]); while (s.done.length < NREG) s.done.push(0); while (s.slain.length < NREG) s.slain.push(0); /* lords beaten before their next region existed */ while (s.reg < NREG && s.slain[s.reg - 1] > 0) { s.reg++; s.hour = Math.max(s.hour, BASEH[s.reg - 1]); } s.quests = s.quests.filter(q => q && q.id); tasks(s); return s;
}
export function load(): Save { for (const k of [K, K + '.b']) { try { const s = JSON.parse(localStorage.getItem(k) ?? 'null') as Save | null; if (s && Array.isArray(s.mats)) return mend(s); } catch { /* try the other copy */ } } return mend({ v: 2 }); }
let n = 0; export function store(s: Save): void { try { const t = JSON.stringify(s); localStorage.setItem(K, t); if (n++ % 4 === 0) localStorage.setItem(K + '.b', t); } catch { /* private window: play without saving */ } }
