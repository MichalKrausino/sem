// The golem himself: he runs, his fists work on their own, he falls apart and puts himself together somewhere else.
import { TAU, clamp, dist, lerp, outCubic, segDist, turn, wrap } from '../core/math.js';
import { MI } from './defs.js';
import { ABIL, shot, type Weapon } from './gear.js';
import { DT, type World } from './world.js';
import type { Prop } from './cave.js';
import type { Foe } from './foes.js';

export type GSt = 'pad' | 'cely' | 'rozpad' | 'prenos' | 'holy' | 'mrtvy' | 'skok';
export interface Golem {
  x: number; y: number; px: number; py: number; vx: number; vy: number; a: number; pa: number; aim: number; st: GSt; t: number; inv: number; wound: number;
  /** burst: loaded charges and progress of the next one */ ch: number; cht: number;
  /** fists: time to the next swing, count, hand, blow under way */ sw: number; swn: number; hand: number; hitT: number; wait: { t: number; a: number; heavy: boolean } | null;
  dx: number; dy: number; dd: number; n: number; regen: number; calm: number; rhythm: number; chain: number; ab: [number, number]; bareT: number; z: number; x0: number; y0: number; pw: number; pwk: number; rage: number; ally: number; /** burst comes back faster */ fast?: number; slam?: boolean; aimT?: number; /** strength of the next landing */ punch?: number;
}
export interface Input { mx: number; my: number; /** 1 tap, 2 drag */ burst: 0 | 1 | 2; bx: number; by: number; bd: number; a: [Aim | null, Aim | null] }
export interface Aim { x: number; y: number; d: number }
export const idle = (): Input => ({ mx: 0, my: 0, burst: 0, bx: 0, by: 0, bd: 0, a: [null, null] });
export const RHYTHM = 0.26;
export const radius = (g: Golem): number => (g.st === 'rozpad' || g.st === 'prenos' || g.st === 'holy' ? 0.3 : 0.46 + 0.011 * g.n);
/** Longest jump of the golem in pieces. */
export const leap = (w: World): number => 7 * (0.75 + 0.25 * w.s.brange);

export function golemStep(w: World, q: Input): void {
  const g = w.g, S = w.s; g.px = g.x; g.py = g.y; g.pa = g.a; g.t += DT; g.calm += DT; g.rhythm += DT; g.inv = Math.max(0, g.inv - DT); g.hitT = Math.max(0, g.hitT - DT * 4); g.rage = Math.max(0, g.rage - DT); for (const i of [0, 1] as const) g.ab[i] = Math.max(0, g.ab[i] - DT);
  if (g.fast) g.fast = Math.max(0, g.fast - DT); if (g.ch < S.charges) { g.cht += (g.fast ? 3 : 1) * DT / (2.7 * S.bcd); if (g.cht >= 1) { g.cht = 0; g.ch++; w.say('nabito', g.x, g.y, g.ch); } } else g.cht = 0;
  if (g.st === 'mrtvy') return; if (g.st === 'pad') { if (g.t > 0.95) { let any = false; for (const p of w.kusy) if (p.st === 1) { p.st = 3; p.t = 0.05; p.pw = 0; any = true; } if (!any && w.kusy.every(p => p.st === 0 || p.st === 2)) compose(w); } return; }
  if (g.st === 'prenos') { const u = clamp(g.t / g.dd, 0, 1), k = outCubic(u) * 0.35 + u * 0.65; g.x = g.x0 + g.dx * g.pw * k; g.y = g.y0 + g.dy * g.pw * k; g.a = Math.atan2(g.dy, g.dx); g.inv = Math.max(g.inv, 0.2); if (u >= 1) { g.st = 'rozpad'; g.t = 0.31; g.slam = true; g.vx = g.dx * 4; g.vy = g.dy * 4; } return; }
  /* legs */ const l = Math.sqrt(q.mx * q.mx + q.my * q.my), k = l > 1 ? 1 / l : 1, sp = 5.5 * S.speed * (g.st === 'rozpad' ? 1.5 : g.st === 'holy' ? 1.35 : 1) * (g.rage > 0 ? 1.15 : 1), f = 1 - Math.exp(-DT * (l > 0.05 ? 13 : 16)); g.vx += (q.mx * k * sp - g.vx) * f; g.vy += (q.my * k * sp - g.vy) * f; g.x += (g.vx + w.wx) * DT; g.y += (g.vy + w.wy) * DT; w.wx *= 0.8; w.wy *= 0.8; if (l > 0.08) g.a = turn(g.a, Math.atan2(q.my, q.mx), DT * 15); bump(w, Math.min(0.62, radius(g)));
  if (g.st === 'rozpad') { g.inv = Math.max(g.inv, 0.12); if (g.t > 0.3) for (const p of w.kusy) if (p.st === 1) { p.st = 3; p.t = 0; p.pw = 1; p.hit.length = 0; } if (w.lv('obvod') && w.tick % 5 === 0) circuit(w); if (g.t > 1.6) for (const p of w.kusy) if (p.st === 3 && p.pw) { p.x = g.x; p.y = g.y; } if (q.burst && g.t > 0.05) g.aimT = w.tick; return; }
  if (g.st === 'holy') { g.bareT += DT; if (g.bareT > 0.25 && !w.kusy.some(p => p.st >= 2 && dist(p.x, p.y, g.x, g.y) < 7)) { g.bareT = 0; w.spill(MI.hlina, g.x + g.vx * 0.3, g.y + g.vy * 0.3, 2, false, 3); } return; }
  if (w.fl.has('zare') && g.n >= S.cap * 0.85 && w.tick % 15 === 0) for (const f of w.near(g.x, g.y, 4)) { f.burn = Math.max(f.burn, 15); f.burnT = Math.max(f.burnT, 0.7); }
  /* clay sticks to him by itself */ if (g.calm > 2.6 && g.n < S.cap * (w.lv('hlina') ? 1 : 0.62)) { g.regen += DT * S.regen; if (g.regen > 3.6) { g.regen = 0; w.spill(MI.hlina, g.x, g.y, 1, false, 1.4); } }
  if (q.burst) burst(w, q); else for (const i of [0, 1] as const) { const A = q.a[i]; if (A && g.ab[i] <= 0) { const D = ABIL[i === 0 ? w.load.sem : w.load.srdce]; if (D) { g.ab[i] = D.cd * S.abcd; const m = Math.sqrt(A.x * A.x + A.y * A.y); let dx = A.x / (m || 1), dy = A.y / (m || 1); if (m < 0.1) { const t = nearest(w, 12); if (t) { const dd = dist(t.x, t.y, g.x, g.y) || 1; dx = (t.x - g.x) / dd; dy = (t.y - g.y) / dd; A.d = clamp(dd / 8, 0, 1); } else { dx = Math.cos(g.a); dy = Math.sin(g.a); A.d = 0.5; } } w.say('schopnost', g.x, g.y, i, Math.atan2(dy, dx), D.id); D.use(w, dx, dy, A.d); } } }
  if (g.st === 'cely') fists(w);
}
/** Walls and solid things push him out. */
function bump(w: World, r: number): void { const g = w.g, C = w.cave; for (let i = 0; i < 2; i++) { const d = C.at(g.x, g.y); if (d < r) { const [ox, oy] = C.out(g.x, g.y); g.x += ox * (r - d); g.y += oy * (r - d); } } if (g.st === 'rozpad' || g.st === 'holy') return; for (const p of w.props) if (p.solid && p.r > 0.1) { const m = p.r + r * 0.8, dx = g.x - p.x, dy = g.y - p.y, d = dx * dx + dy * dy; if (d < m * m) { const e = Math.sqrt(d) || 1e-3; g.x += (dx / e) * (m - e) * 0.6; g.y += (dy / e) * (m - e) * 0.6; } } }
export function nearest(w: World, r: number): Foe | null { let b: Foe | null = null, bd = r; for (const f of w.foes) if (!f.dead && f.st) { const d = dist(f.x, f.y, w.g.x, w.g.y) - f.r * f.size; if (d < bd) { bd = d; b = f; } } return b; }

/* ───────────── falling apart ───────────── */
function burst(w: World, q: Input): void {
  const g = w.g, on = w.kusy.filter(p => p.st === 0), sharp = g.rhythm < RHYTHM && g.chain < 2; if (!on.length) return; if (!sharp && g.ch < 1) { w.say('prazdno', g.x, g.y); return; } if (sharp) { g.chain++; w.say('rytmus', g.x, g.y, g.chain); } else { g.ch--; g.chain = 0; } g.pwk = sharp ? 1.35 : 1; g.wait = null; w.stat.burst++; g.slam = false; const R = w.R, n = on.length;
  if (w.lv('plamen')) w.zone('ohen', g.x, g.y, 1.9 + 0.35 * w.lv('plamen'), 2.4 + 0.6 * w.lv('plamen'), 11 + 8 * w.lv('plamen'), true); g.x0 = g.x; g.y0 = g.y; g.n = 0; if (w.fl.has('hriva')) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; shot(w, 'plamen', Math.cos(a), Math.sin(a), 12, 0.36, 18, 4, 0.5); }
  if (q.burst === 2) { const m = Math.sqrt(q.bx * q.bx + q.by * q.by) || 1, dx = q.bx / m, dy = q.by / m, D = w.cave.reach(g.x, g.y, dx, dy, lerp(2.6, leap(w), clamp(q.bd, 0, 1)), 0.55); g.dx = dx; g.dy = dy; g.pw = D; g.dd = D / 27 + 0.07; g.st = 'prenos'; g.t = 0; g.inv = g.dd + 0.25; for (const p of on) { const a = R.range(0, TAU), r = R.range(0.1, 0.7); p.st = 4; p.t = 0; p.pw = 1; p.hit.length = 0; p.lat = R.range(-1.5, 1.5); p.lag = R.range(0, 0.1); p.vz = R.range(-0.4, 0.9); p.x = p.px = g.x + Math.cos(a) * r; p.y = p.py = g.y + Math.sin(a) * r; p.z = p.pz = R.range(0.3, 1.8); } if (w.lv('dvojnik')) w.pals.push({ id: w.id(), k: 'dvojnik', x: g.x, y: g.y, px: g.x, py: g.y, a: g.a, t: 2.6, cd: 0, pw: 22 + 16 * w.lv('dvojnik'), s: '' }); w.say('prenos', g.x, g.y, D, n, '', Math.atan2(dy, dx)); return; }
  g.st = 'rozpad'; g.t = 0; g.inv = 0.7; const a0 = R.range(0, TAU), v0 = 4.7 * S_(w) * 7.4; on.forEach((p, i) => { const a = a0 + (i / n) * TAU + R.range(-0.2, 0.2), v = v0 * R.range(0.72, 1); p.st = 1; p.t = 0; p.pw = 1; p.lag = 0; p.hit.length = 0; p.x = p.px = g.x + Math.cos(a) * 0.4; p.y = p.py = g.y + Math.sin(a) * 0.4; p.z = p.pz = R.range(0.4, 1.7); p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.vz = R.range(0.5, 4.5); }); w.say('rozpad', g.x, g.y, n, g.pwk);
}
const S_ = (w: World): number => w.s.brange;
/** A leap in pieces without using a charge; `k` is the strength of the landing. */
export function jump(w: World, dx: number, dy: number, max: number, k: number): void { const g = w.g, R = w.R, on = w.kusy.filter(p => p.st === 0), D = w.cave.reach(g.x, g.y, dx, dy, max, 0.55); if (!on.length) return; g.wait = null; g.x0 = g.x; g.y0 = g.y; g.dx = dx; g.dy = dy; g.pw = D; g.dd = 0.24 + D / 40; g.st = 'prenos'; g.t = 0; g.inv = g.dd + 0.3; g.punch = k; g.pwk = 1; for (const p of on) { p.st = 4; p.t = 0; p.pw = 0.5; p.hit.length = 0; p.lat = R.range(-0.5, 0.5); p.lag = R.range(0, 0.06); p.vz = R.range(1.6, 3.2); p.x = p.px = g.x; p.y = p.py = g.y; p.z = p.pz = R.range(0.3, 1.8); } g.n = 0; w.say('prenos', g.x, g.y, D, on.length, '', Math.atan2(dy, dx)); }
/** Arcs run between the flying pieces. */
function circuit(w: World): void { const P = w.kusy.filter(p => p.pw > 0 && (p.st === 1 || p.st === 3)), n = P.length; if (n < 3) return; const D = 5 + 5 * w.lv('obvod'); for (const f of w.foes) { if (f.dead || !f.st) continue; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; if (segDist(f.x, f.y, a.x, a.y, b.x, b.y) < f.r * f.size + 0.25) { w.hit(f, D, 'blesk'); break; } } } for (let i = 0; i < 3; i++) { const a = P[w.R.int(n)], b = P[w.R.int(n)]; if (a !== b) w.say('blesk', a.x, a.y, b.x, b.y); } }
/** All pieces are back: the ground shakes. */
export function compose(w: World): void {
  const g = w.g, L = w.eff, first = g.st === 'pad', n = w.kusy.reduce((a, p) => a + (p.st === 0 ? 1 : 0), 0); g.n = n; g.st = 'cely'; g.t = 0; g.sw = Math.min(g.sw, 0.05); if (first) { w.say('dopadl', g.x, g.y, n); g.rhythm = 9; return; } g.rhythm = 0; g.inv = Math.max(g.inv, 0.22 + (L.krunyr ? 0.2 + 0.6 * L.krunyr : 0)); if (!n) { g.st = 'holy'; g.bareT = 0; return; }
  const pk = g.punch ?? 1; g.punch = 1; const r = (g.slam ? 2.3 : 1.8) + 0.018 * n + (pk > 1 ? 0.9 : 0), d = (6 + 1.15 * n) * w.s.burst * g.pwk * (g.slam ? 1.35 : 0.7) * pk; w.say('slozil', g.x, g.y, n, g.slam ? 1 : 0, '', r); for (const f of w.near(g.x, g.y, r)) w.hit(f, d, 'dopad', f.x - g.x, f.y - g.y, g.slam ? 8 : 5); for (const p of w.props.slice()) if (p.hp > 0 && dist(p.x, p.y, g.x, g.y) < r + p.r) w.hurtProp(p, d);
  if (w.fl.has('cas')) { w.say('cas', g.x, g.y, 6); for (const f of w.near(g.x, g.y, 6)) f.stun = Math.max(f.stun, f.d.ai === 'boss' ? 0.4 : 1.4); }
  if (L.ozvena) { const R = 3.2 * w.s.brange; w.say('ozvena', g.x, g.y, R); for (const f of w.near(g.x, g.y, R)) w.hit(f, n * 4.2 * w.s.burst * (0.2 + 0.15 * L.ozvena), 'ozvena', f.x - g.x, f.y - g.y, 4); }
  if (L.hrom) { const T = w.foes.filter(f => !f.dead && f.st && dist(f.x, f.y, g.x, g.y) < 9.5).sort((a, b) => b.hp - a.hp).slice(0, L.hrom + 1); for (const f of T) { w.say('hrom', f.x, f.y); w.hit(f, 20 + 9 * L.hrom, 'blesk'); for (const o of w.near(f.x, f.y, 1.2)) if (o !== f) w.hit(o, 10 + 4 * L.hrom, 'blesk'); } } g.slam = false; if (g.aimT && w.tick - g.aimT < 3) g.aimT = 0;
}

/* ───────────── fists ───────────── */
export const fistReach = (w: World): number => (w.weapon.reach + w.g.n * 0.016) * w.s.reach;
function fists(w: World): void {
  const g = w.g, W: Weapon = w.weapon, S = w.s, reach = fistReach(w); g.sw -= DT; if (g.wait) { g.wait.t -= DT; if (g.wait.t <= 0) { const b = g.wait; g.wait = null; land(w, b.a, reach, b.heavy); } return; } if (g.sw > 0) { return; }
  const f = nearest(w, reach), arm = W.shot ? 1.9 : reach; let ta: number | null = null; if (f) ta = Math.atan2(f.y - g.y, f.x - g.x); else { let b: Prop | null = null, bd = arm * 0.92; for (const p of w.props) if (p.hp > 0) { const d = dist(p.x, p.y, g.x, g.y) - p.r; if (d < bd) { bd = d; b = p; } } if (b) ta = Math.atan2(b.y - g.y, b.x - g.x); } if (ta === null) return; g.swn++; g.hand ^= 1; const heavy = g.swn % W.combo === 0, per = (W.per / S.pspeed) * (g.rage > 0 ? 0.52 : 1) * (heavy ? 1.18 : 1); g.sw = per; g.aim = ta; g.aimT = w.tick; g.wait = { t: Math.min(0.12, per * 0.24), a: ta, heavy }; w.say('svih', g.x, g.y, g.hand, per, heavy ? 't' : '', ta);
}
function land(w: World, a: number, reach: number, heavy: boolean): void {
  const g = w.g, W = w.weapon, L = w.eff, R = w.R, arc = (heavy ? W.arc * 1.25 : W.arc) / 2, dmg = W.dmg * (heavy ? W.heavy : 1) * w.s.punch * (1 + 0.013 * g.n), cx = g.x + Math.cos(a) * reach * 0.55, cy = g.y + Math.sin(a) * reach * 0.55; let n = 0, first: Foe | null = null; if (W.shot) { for (let i = heavy ? -1 : 0; i <= (heavy ? 1 : 0); i++) shot(w, 'plamen', Math.cos(a + i * 0.2), Math.sin(a + i * 0.2), 15, 0.34, dmg, heavy ? 4 : 2, 1); for (const p of w.props.slice()) if (p.hp > 0 && dist(p.x, p.y, g.x, g.y) < 1.9 + p.r) w.hurtProp(p, dmg * 1.25); w.say('plive', g.x, g.y, heavy ? 1 : 0, 0, '', a); return; } const K = heavy && W.id === 'luna' ? 9 : 1, sure = W.crit ? R.chance(W.crit) : false;
  for (const f of w.near(g.x, g.y, reach + 0.12)) { const d = dist(f.x, f.y, g.x, g.y); if (d > 0.9 && Math.abs(wrap(Math.atan2(f.y - g.y, f.x - g.x) - a)) > arc * K + (f.r * f.size) / d) continue; n++; first ??= f; if (L.led && R.chance(0.06 + 0.05 * L.led) && f.d.ai !== 'boss') { f.ice = 1.3; w.say('zmrzl', f.x, f.y); } if (L.zar) { f.burn = Math.max(f.burn, 6 * L.zar); f.burnT = 2.6; } w.hit(f, dmg, 'pest', f.x - g.x, f.y - g.y, W.kb * (heavy ? 2 : 1), sure); W.on?.(w, f, heavy); } if (heavy) W.big?.(w, cx, cy);
  let v = 0; for (const p of w.props.slice()) if (p.hp > 0) { const d = dist(p.x, p.y, g.x, g.y); if (d < reach + p.r && Math.abs(wrap(Math.atan2(p.y - g.y, p.x - g.x) - a)) < arc + p.r / d) { w.hurtProp(p, dmg * 1.25); v++; } }
  if (first && L.jiskra) w.chain(first, L.jiskra + 1, dmg * 0.55); if (n || v) w.say('uder', cx, cy, n, heavy ? 1 : 0, n ? 'f' : 'k', a); if (heavy && W.quake) { w.say('otres', cx, cy, W.quake); for (const f of w.near(cx, cy, W.quake)) w.hit(f, dmg * 0.5, 'otres', f.x - cx, f.y - cy, 3); } if (L.otres && g.swn % [4, 3, 2][Math.min(3, L.otres) - 1] === 0) { const r = 2.3 + 0.2 * L.otres; w.say('otres', cx, cy, r); for (const f of w.near(cx, cy, r)) w.hit(f, dmg * 0.7, 'otres', f.x - cx, f.y - cy, 4); }
}
