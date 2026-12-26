// A bare stage for pictures: a mission, a bot and the renderer.
import { View } from '../src/gfx/view.js';
import { World } from '../src/sim/world.js';
import { Bot } from '../src/sim/bot.js';
import { idle } from '../src/sim/golem.js';
import { REGIONS, type Mission } from '../src/sim/defs.js';
import { BASES, SETS, loadout, roll } from '../src/sim/items.js';
import { Rng } from '../src/core/math.js';
import { ABIL } from '../src/sim/gear.js';
const cv = document.querySelector('canvas')!, v = new View(cv); let w: World, b: Bot, fl = -1; const q = new URLSearchParams(location.search); v.dpr = +(q.get('d') ?? 1.5);
const api = {
  v, idle, look: (r: number) => REGIONS[r].look, async init() { await v.load(() => {}); v.warm(); }, get w() { return w; },
  /** Whole set, or a list of items, on the golem. */
  async start(m: Partial<Mission>, sk: 'novice' | 'solid' = 'solid', wear: string | string[] = '', r = 2, opt: { words?: Record<string, number>; znaky?: string[]; cap?: number } = {}) { await v.enter(m.region ?? 0); const R = new Rng(3), ks = (Array.isArray(wear) ? wear : [wear]).flatMap(k => (BASES[k] ? [k] : SETS[k] ? ['hlava', 'trup', 'pesti', 'nohy', 'srdce'].map(s => `${s}_${k}`) : [])), L = loadout(ks.map(k => roll(R, k, r as 0, 10))); for (const z of opt.znaky ?? []) L.uni.push('z_' + z); Object.assign(L.words, opt.words ?? {}); if (opt.cap) L.add.cap = (L.add.cap ?? 0) + opt.cap; w = new World({ region: 0, kind: 'tezba', floors: 3, hour: 1, seed: 5, mods: [], ...m }, L); b = new Bot(w, sk); fl = -1; v.dress(w); api.cave(); },
  use(id: string, x = 1, y = 0, d = 0.6) { ABIL[id].use(w, x, y, d); },
  cave() { if (fl !== w.floor) { fl = w.floor; v.setCave(w.cave, w.mis.region, w.mis.seed + fl); v.snap(w.g.x, w.g.y); v.rig.reset(); } },
  /** Play n steps without pictures. */ skip(n: number) { for (let i = 0; i < n && w.phase !== 'konec'; i++) { w.step(b.play()); w.ev.length = 0; w.corpses.length = 0; api.cave(); } }, until(f: string, max = 20000) { const t = new Function('w', 'return ' + f) as (w: World) => boolean; let n = 0; while (!t(w) && n++ < max && w.phase !== 'konec') api.skip(1); return n; },
  /** Line of creatures in front of the camera. */ row(ks: string[], gap = 1.6, st = 1, t = 0.3, dz = 1.6, turn = 0.3) { w.foes = []; w.props = []; w.kusy = w.kusy.filter(p => p.st === 0); const g = w.g; ks.forEach((k, i) => { const f = w.spawn(k, g.x + (i - (ks.length - 1) / 2) * gap, g.y + dz, 0); f.st = st; f.t = st === 2 ? f.d.wind * t : t; f.a = f.pa = Math.PI / 2 - turn; f.size = f.d.vel ?? 1; f.n = f.d.tr === 'socha' ? 1 : 0; f.cd = 9; }); g.a = g.pa = Math.PI / 2 - 0.35; }, still(h: number, dx = 0, dz = 0, t = 1 / 60) { v.free = true; v.height = h; v.zoom = 1; v.cx = w.g.x + dx; v.cz = w.g.y + dz; for (let i = 0; i < 8; i++) v.frame(w, 1, t, cv.clientWidth, cv.clientHeight); v.gl.finish(); return cv.toDataURL('image/jpeg', 0.93); },
  /** Play n steps with pictures (events, sparks), drawing only every k-th. */ film(n: number, k = 6, input?: ReturnType<typeof idle>) { for (let i = 0; i < n; i++) { w.step(input ?? b.play()); if (input) input.burst = 0; for (const e of w.ev) { v.fx.event(e, w); if (e.k === 'svih') v.rig.blow(e.a!, e.b!, e.c!, e.s === 't'); if (e.k === 'slozil' || e.k === 'dopadl') v.rig.shake(1); } w.ev.length = 0; api.cave(); const last = i === n - 1; if (last || i % k === 0) v.frame(w, 1, k / 60, cv.clientWidth, cv.clientHeight); } v.gl.finish(); return cv.toDataURL('image/jpeg', 0.92); },
};
(window as unknown as Record<string, unknown>).dev = api; api.init().then(() => { (window as unknown as Record<string, unknown>).ready = true; }).catch(e => { console.error(e); (window as unknown as Record<string, unknown>).fail = String(e.stack ?? e); });
