// A bare stage for pictures: a mission, a bot and the renderer.
import { View } from '../src/gfx/view.js';
import { World } from '../src/sim/world.js';
import { Bot } from '../src/sim/bot.js';
import { idle } from '../src/sim/golem.js';
import type { Mission } from '../src/sim/defs.js';
const cv = document.querySelector('canvas')!, v = new View(cv); let w: World, b: Bot, fl = -1; const q = new URLSearchParams(location.search); v.dpr = +(q.get('d') ?? 1.5);
const api = {
  v, idle, async init() { await v.load(() => {}); v.warm(); }, get w() { return w; },
  start(m: Partial<Mission>, sk: 'novice' | 'solid' = 'solid') { w = new World({ region: 0, kind: 'tezba', floors: 3, hour: 1, seed: 5, mods: [], ...m }); b = new Bot(w, sk); fl = -1; api.cave(); },
  cave() { if (fl !== w.floor) { fl = w.floor; v.setCave(w.cave, w.mis.region, w.mis.seed + fl); v.snap(w.g.x, w.g.y); v.rig.reset(); } },
  /** Play n steps without pictures. */ skip(n: number) { for (let i = 0; i < n && w.phase !== 'konec'; i++) { w.step(b.play()); w.ev.length = 0; w.corpses.length = 0; api.cave(); } }, until(f: string, max = 20000) { const t = new Function('w', 'return ' + f) as (w: World) => boolean; let n = 0; while (!t(w) && n++ < max && w.phase !== 'konec') api.skip(1); return n; },
  /** Line of creatures in front of the camera. */ row(ks: string[], gap = 1.6, st = 1, t = 0.3) { w.foes = []; w.props = []; w.kusy = w.kusy.filter(p => p.st === 0); const g = w.g; ks.forEach((k, i) => { const f = w.spawn(k, g.x + (i - (ks.length - 1) / 2) * gap, g.y + 1.6, 0); f.st = st; f.t = t; f.a = f.pa = Math.PI / 2 - 0.3; f.size = 1; }); g.a = g.pa = Math.PI / 2 - 0.35; }, still(h: number, dx = 0, dz = 0, t = 1 / 60) { v.free = true; v.height = h; v.zoom = 1; v.cx = w.g.x + dx; v.cz = w.g.y + dz; for (let i = 0; i < 8; i++) v.frame(w, 1, t, cv.clientWidth, cv.clientHeight); v.gl.finish(); return cv.toDataURL('image/jpeg', 0.93); },
  /** Play n steps with pictures (events, sparks), drawing only every k-th. */ film(n: number, k = 6, input?: ReturnType<typeof idle>) { for (let i = 0; i < n; i++) { w.step(input ?? b.play()); if (input) input.burst = 0; for (const e of w.ev) { v.fx.event(e, w); if (e.k === 'svih') v.rig.blow(e.a!, e.b!, e.c!, e.s === 't'); if (e.k === 'slozil' || e.k === 'dopadl') v.rig.shake(1); } w.ev.length = 0; api.cave(); const last = i === n - 1; if (last || i % k === 0) v.frame(w, 1, k / 60, cv.clientWidth, cv.clientHeight); } v.gl.finish(); return cv.toDataURL('image/jpeg', 0.92); },
};
(window as unknown as Record<string, unknown>).dev = api; api.init().then(() => { (window as unknown as Record<string, unknown>).ready = true; }).catch(e => { console.error(e); (window as unknown as Record<string, unknown>).fail = String(e.stack ?? e); });
