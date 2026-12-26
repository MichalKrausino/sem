// What stays between runs. One record in the browser's own storage, with a second copy for the case that the first one breaks.
import { MATS } from '../sim/defs.js';
export interface Save { v: 1; mats: number[]; runs: number; wins: number; kills: number; best: number; seen: string[]; set: { music: number; sound: number; nums: boolean; left: boolean; fps: boolean } }
export const fresh = (): Save => ({ v: 1, mats: MATS.map(() => 0), runs: 0, wins: 0, kills: 0, best: 0, seen: [], set: { music: 0.75, sound: 0.9, nums: true, left: false, fps: false } });
const K = 'sem.v1';
export function load(): Save { for (const k of [K, K + '.b']) { try { const s = JSON.parse(localStorage.getItem(k) ?? 'null') as Save | null; if (s && s.v === 1 && Array.isArray(s.mats)) { const f = fresh(), o = { ...f, ...s, set: { ...f.set, ...s.set } }; while (o.mats.length < MATS.length) o.mats.push(0); return o; } } catch { /* try the other copy */ } } return fresh(); }
let n = 0; export function store(s: Save): void { try { const t = JSON.stringify(s); localStorage.setItem(K, t); if (n++ % 4 === 0) localStorage.setItem(K + '.b', t); } catch { /* private window: play without saving */ } }
