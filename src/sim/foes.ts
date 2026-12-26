// Those who live down there. Everybody warns before a blow: the wind-up is what the player reads.
import { TAU, clamp, dist, turn, wrap } from '../core/math.js';
import type { FoeDef } from './defs.js';
import { bossStep } from './boss.js';
import { radius } from './golem.js';
import { DT, type World } from './world.js';

export interface Foe {
  id: number; k: string; d: FoeDef; x: number; y: number; px: number; py: number; a: number; pa: number; vx: number; vy: number; hp: number; mhp: number; r: number; size: number;
  /** 0 climbing out, 1 hunting, 2 winding up, 3 after the blow, 4 rush */ st: number; t: number; cd: number; walk: number; flash: number; slow: number; slowT: number; burn: number; burnT: number; poison: number; poisonT: number; ice: number; stun: number; dead: boolean; el: number; tx: number; ty: number; dx: number; dy: number; sees: boolean; lost: number; shield: number; n: number; m: number; side: number; hop: number; guard: number;
}
export function foesStep(w: World): void {
  const g = w.g, C = w.cave, T = w.tick, F = w.foes, gr = radius(g), decoy = w.pals.filter(p => p.k === 'dvojnik'), calm = w.phase !== 'boj';
  for (let i = 0; i < F.length; i++) {
    const f = F[i], D = f.d; if (f.dead) continue; f.px = f.x; f.py = f.y; f.pa = f.a; f.t += DT; f.flash = Math.max(0, f.flash - DT * 7); if (f.slowT > 0) f.slowT -= DT;
    if (f.burnT > 0) { f.burnT -= DT; if ((T + f.id) % 15 === 0) w.hit(f, f.burn * 0.25, 'ohen'); } if (f.poisonT > 0) { f.poisonT -= DT; if ((T + f.id) % 15 === 7) { const q = f.poison * 0.0625; w.hit(f, q, 'jed'); f.poison = f.poisonT <= 0 ? 0 : f.poison - q * 0.6; } } if (f.dead) continue;
    if (f.st === 0) { if (f.t > 0.55) { f.st = 1; f.t = 0; } continue; }
    /* pushed around */ if (f.vx || f.vy) { const k = Math.exp(-DT * 6.5); f.x += f.vx * DT; f.y += f.vy * DT; f.vx *= k; f.vy *= k; if (Math.abs(f.vx) + Math.abs(f.vy) < 0.05) f.vx = f.vy = 0; }
    if (f.ice > 0) { f.ice -= DT; wall(w, f); continue; } if (f.stun > 0) { f.stun -= DT; if (f.st === 2 && D.ai !== 'boss') { f.st = 1; f.t = 0; } wall(w, f); continue; } if (D.ai === 'boss') { bossStep(w, f); wall(w, f); continue; }
    let tx = g.x, ty = g.y, hot = g.st !== 'mrtvy' && !calm; for (const p of decoy) if (dist(p.x, p.y, f.x, f.y) < 7.5) { tx = p.x; ty = p.y; } const dx = tx - f.x, dy = ty - f.y, d = Math.sqrt(dx * dx + dy * dy) || 1e-3, sl = f.slowT > 0 ? 1 - f.slow : 1, sp = D.sp * sl * (f.el ? 0.92 : 1); f.cd -= DT * sl; if ((T + f.id * 7) % 14 === 0) f.sees = d < 14 && C.sees(f.x, f.y, tx, ty, 0.2);
    if (D.ai === 'hnizdo') { if (hot && f.cd <= 0 && F.length < 40) { f.cd = 4.2; const a = w.R.range(0, TAU); f.flash = 0.5; const n = w.spawn('krysa', f.x + Math.cos(a) * 1.1, f.y + Math.sin(a) * 1.1, 0); w.say('vylez', n.x, n.y, 0.3, 0, 'krysa'); } continue; }
    let mx = 0, my = 0, go = sp; const face = Math.atan2(dy, dx), near = d - gr; 
    if (f.st === 2) { /* winding up: turns only at the beginning */ if (f.t < D.wind * 0.55 && D.ai !== 'vali') { f.a = turn(f.a, face, DT * 7); f.dx = Math.cos(f.a); f.dy = Math.sin(f.a); f.tx = tx; f.ty = ty; } if (f.t >= D.wind / Math.max(0.5, sl)) blow(w, f, tx, ty); go = 0; }
    else if (f.st === 3) { go = 0; if (f.t > D.rec) { f.st = 1; f.t = 0; } }
    else if (f.st === 4) { const v = 13.5 * sl; f.x += f.dx * v * DT; f.y += f.dy * v * DT; f.walk += v * DT; f.a = Math.atan2(f.dy, f.dx); if (C.at(f.x, f.y) < f.r * f.size * 0.85) { f.st = 3; f.t = -0.7; f.stun = 0.75; w.say('naraz', f.x, f.y, f.size); } else if (f.t > 1.15) { f.st = 3; f.t = 0; } if (!f.n && dist(f.x, f.y, g.x, g.y) < f.r * f.size + gr + 0.15 && g.inv <= 0) { f.n = 1; w.hurt(D.dmg * w.dmgK * (f.el ? 1.5 : 1), f.x - f.dx, f.y - f.dy); } go = 0; }
    else { const range = D.range ?? 0; if (D.ai === 'honi') { if (hot && near < D.reach * f.size * 0.86 && f.cd <= 0) { f.st = 2; f.t = 0; f.dx = dx / d; f.dy = dy / d; if (D.dmg > 11 || f.el) w.tele.push({ k: 'kruh', x: f.x + f.dx * D.reach * f.size * 0.7, y: f.y + f.dy * D.reach * f.size * 0.7, a: 0, r: D.reach * f.size * 0.72, w: 0, t: 0, t0: D.wind, id: f.id }); w.say('naprah', f.x, f.y, D.wind, 0, f.k); go = 0; } else if (near < D.reach * 0.6) go = 0; }
      else { const want = D.ai === 'vali' ? 6 : range * 0.72; if (hot && f.sees && f.cd <= 0 && d < range) { f.st = 2; f.t = 0; f.dx = dx / d; f.dy = dy / d; f.tx = tx; f.ty = ty; f.a = face; if (D.ai === 'vali') { const L = C.reach(f.x, f.y, f.dx, f.dy, 15, f.r * f.size * 0.8); w.tele.push({ k: 'cara', x: f.x, y: f.y, a: face, r: L, w: f.r * f.size + 0.25, t: 0, t0: D.wind, id: f.id }); } w.say('naprah', f.x, f.y, D.wind, 0, f.k); go = 0; } else if (f.sees && d < want * 0.6) { mx = -dx / d; my = -dy / d; } else if (f.sees && d < want) { mx = (-dy / d) * f.side; my = (dx / d) * f.side; go *= 0.5; if ((T + f.id) % 150 === 0) f.side = -f.side; } } 
      if (go > 0 && !mx && !my) { if (f.sees || D.ai === 'leti') { const s = d > 3.2 && D.ai === 'honi' ? 0.28 * f.side : 0; mx = dx / d - (dy / d) * s; my = dy / d + (dx / d) * s; } else { const [a, b] = C.way(f.x, f.y); mx = a; my = b; } } }
    /* room for everybody */ let ox = 0, oy = 0; for (let j = 0; j < F.length; j++) { if (j === i) continue; const o = F[j]; if (o.dead || o.st === 0) continue; const m = (f.r * f.size + o.r * o.size) * 0.98, ex = f.x - o.x, ey = f.y - o.y; if (ex > m || ex < -m || ey > m || ey < -m) continue; const e = ex * ex + ey * ey; if (e < m * m && e > 1e-6) { const l = Math.sqrt(e), k = ((m - l) / l) * (o.d.mass * o.size) / (o.d.mass * o.size + D.mass * f.size); ox += ex * k; oy += ey * k; } } f.x += clamp(ox, -0.09, 0.09); f.y += clamp(oy, -0.09, 0.09);
    if (go > 0 && !calm) { const l = Math.sqrt(mx * mx + my * my) || 1; f.x += (mx / l) * go * DT; f.y += (my / l) * go * DT; f.walk += go * DT; f.a = turn(f.a, D.ai === 'leti' || (D.ai === 'strili' && f.sees) ? face : Math.atan2(my, mx), DT * 9); }
    const m = f.r * f.size + gr * 0.9; if (d < m && f.st !== 4 && tx === g.x && g.st !== 'rozpad' && g.st !== 'prenos') { const k = (m - d) / d, q = D.mass * f.size > 6 ? 0.4 : 1; f.x -= dx * k * q; f.y -= dy * k * q; } wall(w, f);
  }
  if (T % 4 === 0 || F.some(f => f.dead)) w.foes = F.filter(f => !f.dead);
}
function wall(w: World, f: Foe): void { const r = f.r * f.size * 0.9, C = w.cave, d = C.at(f.x, f.y); if (d < r) { const [ox, oy] = C.out(f.x, f.y); f.x += ox * (r - d); f.y += oy * (r - d); } if (f.d.ai === 'leti') return; for (const p of w.props) if (p.solid && p.r > 0.1) { const m = p.r + r, dx = f.x - p.x, dy = f.y - p.y, e = dx * dx + dy * dy; if (e < m * m) { const l = Math.sqrt(e) || 1e-3; f.x += (dx / l) * (m - l); f.y += (dy / l) * (m - l); if (f.st === 4 && p.hp > 0) w.hurtProp(p, 99); } } }
/** The end of a wind-up. */
function blow(w: World, f: Foe, tx: number, ty: number): void {
  const D = f.d, g = w.g, dmg = D.dmg * w.dmgK * (f.el ? 1.5 : 1); f.st = 3; f.t = 0; f.cd = 0.25 + w.R.range(0, 0.35);
  if (D.ai === 'honi') { const d = dist(g.x, g.y, f.x, f.y), off = Math.abs(wrap(Math.atan2(g.y - f.y, g.x - f.x) - f.a)); w.say('mach', f.x, f.y, f.size, 0, f.k, f.a); if (d < D.reach * f.size + radius(g) + 0.25 && off < 1.25 && g.inv <= 0) w.hurt(dmg, f.x, f.y); f.vx += f.dx * 1.6; f.vy += f.dy * 1.6; return; }
  if (D.ai === 'vali') { f.st = 4; f.n = 0; w.say('rozjezd', f.x, f.y); return; }
  if (D.shot === 'lampa') { const n = f.el ? 3 : 1; for (let i = 0; i < n; i++) { const ax = f.tx + (n > 1 ? w.R.range(-1.8, 1.8) : 0), ay = f.ty + (n > 1 ? w.R.range(-1.8, 1.8) : 0), T = 0.75; w.shots.push({ id: w.id(), k: 'lampa', x: f.x, y: f.y, z: 1.2, px: f.x, py: f.y, pz: 1.2, vx: (ax - f.x) / T, vy: (ay - f.y) / T, vz: 14 * T * 0.5 - 1.2 / T, r: 0.3, dmg, t: 0, mine: false, hit: [], a: 0 }); w.tele.push({ k: 'kruh', x: ax, y: ay, a: 0, r: 1.25, w: 0, t: 0, t0: T, id: f.id }); } w.say('hod', f.x, f.y); }
  else { const n = f.el ? 5 : 1; for (let i = 0; i < n; i++) { const a = Math.atan2(ty - f.y, tx - f.x) + (i - (n - 1) / 2) * 0.24, v = 7.6; w.shots.push({ id: w.id(), k: D.shot ?? 'voda', x: f.x + Math.cos(a) * 0.4, y: f.y + Math.sin(a) * 0.4, z: 1, px: f.x, py: f.y, pz: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 0, r: 0.24, dmg, t: 0, mine: false, hit: [], a }); } w.say('plivl', f.x, f.y); }
}
