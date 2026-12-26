// A player made of rules. Balances the game and finds places where it gets stuck.
import { Rng, clamp, dist, segDist } from '../core/math.js';
import { idle, leap, type Input } from './golem.js';
import { bossRings } from './boss.js';
import type { World } from './world.js';

export type Skill = 'novice' | 'solid' | 'expert';
export class Bot {
  private R: Rng; private q: Input = idle(); private think = 0; private tx = 0; private ty = 0; private wob = 0; private stuck = 0; private lx = 0; private ly = 0; private detour = 0; private da = 0;
  constructor(readonly w: World, readonly skill: Skill = 'solid', seed = 7) { this.R = new Rng(seed); }
  /** Input for this step. */
  play(): Input {
    const w = this.w, g = w.g, R = this.R, K = this.skill, q = this.q; q.burst = 0; q.a[0] = q.a[1] = null; if (w.picks > 0) { if (!w.offer) w.deal(); const o = w.offer!; w.choose(o[R.int(o.length)]); }
    if (--this.think > 0) return q; this.think = K === 'novice' ? 14 : K === 'solid' ? 7 : 4; this.wob = R.range(-0.5, 0.5) * (K === 'novice' ? 1 : 0.4); let mx = 0, my = 0;
    const F = w.foes.filter(f => !f.dead && f.st), near = F.filter(f => dist(f.x, f.y, g.x, g.y) < 3.6), close = F.filter(f => dist(f.x, f.y, g.x, g.y) < 2.2).length; let b = null as (typeof F)[0] | null, bd = 99; for (const f of F) { const d = dist(f.x, f.y, g.x, g.y); if (d < bd) { bd = d; b = f; } }
    const to = (x: number, y: number, k = 1): void => { const d = dist(x, y, g.x, g.y) || 1; if (w.cave.sees(g.x, g.y, x, y, 0.5)) { mx += ((x - g.x) / d) * k; my += ((y - g.y) / d) * k; } else { const C = w.cave; C.flow(x, y); const [a, c] = C.way(g.x, g.y); mx += a * k; my += c * k; C.flow(g.x, g.y); } };
    if (w.phase === 'volno') { const G = w.gates.find(e => e.t > 0.3); if (G) to(G.x, G.y); }
    else if (g.st === 'holy') { let p = null as { x: number; y: number } | null, pd = 9; for (const e of w.kusy) if (e.st === 2) { const d = dist(e.x, e.y, g.x, g.y); if (d < pd) { pd = d; p = e; } } if (p) to(p.x, p.y); else if (b) to(2 * g.x - b.x, 2 * g.y - b.y); }
    else if (b && bd < (K === 'novice' ? 7 : 9)) { const want = 1.3 + b.r; if (bd > want) to(b.x, b.y, 0.9); else { const s = (w.tick >> 7) & 1 ? 1 : -1; mx += (-(b.y - g.y) / bd) * s; my += ((b.x - g.x) / bd) * s; } }
    else { let v = null as { x: number; y: number } | null, vd = 99; for (const p of w.props) if (p.k === 'zila' || p.k === 'truhla') { const d = dist(p.x, p.y, g.x, g.y) - (p.m === w.goal.m && w.goal.k === 'ruda' ? 8 : 0); if (d < vd) { vd = d; v = p; } } for (const f of F) if (f.d.ai === 'hnizdo') v = f; if (v) { if (dist(v.x, v.y, g.x, g.y) > 1.5) to(v.x, v.y); } else if (b) to(b.x, b.y); }
    if (w.pec && w.phase === 'boj' && g.st !== 'holy' && dist(w.pec.x, w.pec.y, g.x, g.y) > 3.9) { mx = my = 0; to(w.pec.x, w.pec.y, 1.4); }
    for (const e of w.drops) if (dist(e.x, e.y, g.x, g.y) < 6 && !near.length) { mx = my = 0; to(e.x, e.y); }
    /* danger */ let risk = 0; for (const t of w.tele) { if (K === 'novice' && R.chance(0.5)) continue; const c = Math.cos(t.a), s = Math.sin(t.a), hit = t.k === 'kruh' ? dist(t.x, t.y, g.x, g.y) < t.r + 0.6 : t.k === 'cara' ? segDist(g.x, g.y, t.x, t.y, t.x + c * t.r, t.y + s * t.r) < t.w + 0.7 : dist(t.x, t.y, g.x, g.y) < t.r + 0.5; if (!hit) continue; risk++; if (t.k === 'cara') { const side = (g.x - t.x) * -s + (g.y - t.y) * c > 0 ? 1 : -1; mx = -s * side; my = c * side; } else { const d = dist(t.x, t.y, g.x, g.y) || 1; mx = (g.x - t.x) / d; my = (g.y - t.y) / d; } }
    for (const r of bossRings(w)) if (Math.abs(dist(r.x, r.y, g.x, g.y) - r.r - 0.9) < 0.7 && K !== 'novice') { q.burst = 1; }
    const low = g.n < 6 && w.s.cap > 8; if (g.ch >= 1 && g.st === 'cely' && !q.burst) { if (risk && R.chance(K === 'novice' ? 0.2 : 0.7)) { q.burst = 2; q.bx = mx || 1; q.by = my; q.bd = 1; } else if (low && close > 1) { let ba = 0, br = 0; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, r = w.cave.reach(g.x, g.y, Math.cos(a), Math.sin(a), leap(w), 0.6) - F.filter(f => dist(f.x, f.y, g.x + Math.cos(a) * 5, g.y + Math.sin(a) * 5) < 2.5).length * 2; if (r > br) { br = r; ba = a; } } q.burst = 2; q.bx = Math.cos(ba); q.by = Math.sin(ba); q.bd = 1; } else if (near.length >= (K === 'novice' ? 4 : 3) || near.some(f => f.hp > 60) && R.chance(0.5)) { if (R.chance(0.45) && b && bd > 1.8) { q.burst = 2; q.bx = b.x - g.x; q.by = b.y - g.y; q.bd = clamp((bd + 1.5) / leap(w), 0, 1); } else q.burst = 1; } }
    if (g.st === 'cely') { if (g.n < w.s.cap - 7 && near.length && g.ab[0] <= 0) q.a[0] = { x: 0, y: 0, d: 0 }; if (near.length >= 2 && g.ab[1] <= 0 && b) q.a[1] = { x: b.x - g.x, y: b.y - g.y, d: 0.6 }; }
    /* around statues and barrels */ if ((mx || my) && !risk) for (const p of w.props) if (p.solid && p.r > 0.1) { const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy) || 1, R0 = p.r + 1.15; if (d < R0 && dx * mx + dy * my < 0) { const k = ((R0 - d) / R0) * 2.2, s = -dy * mx + dx * my > 0 ? 1 : -1; mx += (dx / d) * k * 0.5 + (-dy / d) * k * s; my += (dy / d) * k * 0.5 + (dx / d) * k * s; } }
    if (dist(g.x, g.y, this.lx, this.ly) < 0.12 && (mx || my) && bd > 2.6) this.stuck++; else this.stuck = 0; this.lx = g.x; this.ly = g.y; if (this.stuck > 6) { if (w.phase === 'volno' && w.gates[0] && g.ch >= 1) { const G = w.gates[R.int(w.gates.length)], a = Math.atan2(G.y - g.y, G.x - g.x) + R.range(-1, 1); q.burst = 2; q.bx = Math.cos(a); q.by = Math.sin(a); q.bd = 1; } this.detour = 9; this.da = R.range(0, 6.28); this.stuck = 0; } if (this.detour > 0) { this.detour--; mx = Math.cos(this.da); my = Math.sin(this.da); }
    const l = Math.sqrt(mx * mx + my * my) || 1, a = Math.atan2(my, mx) + this.wob; if (mx || my) { q.mx = Math.cos(a) * Math.min(1, l); q.my = Math.sin(a) * Math.min(1, l); } else q.mx = q.my = 0; void this.tx; void this.ty; return q;
  }
}
