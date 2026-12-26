// What the golem carries: fists that change how he fights, and the two abilities.
import { TAU, clamp, dist } from '../core/math.js';
import { MI } from './defs.js';
import type { Foe } from './foes.js';
import type { World } from './world.js';

export interface Weapon { id: string; n: string; per: number; reach: number; arc: number; dmg: number; kb: number; combo: number; heavy: number; quake?: number; on?: (w: World, f: Foe, heavy: boolean) => void; d: string }
export const WEAPONS: Record<string, Weapon> = {
  hlina: { id: 'hlina', n: 'Hliněné pěsti', per: 0.5, reach: 1.75, arc: 2.0, dmg: 11, kb: 2.6, combo: 4, heavy: 1.7, d: 'Poctivé údery. Každý čtvrtý je silnější.' },
};
export interface Ability { id: string; n: string; cd: number; aim: 'smer' | 'misto' | 'sam'; r?: number; d: string; use: (w: World, dx: number, dy: number, d: number) => void }
const A = (a: Ability): Ability => a;
export const ABIL: Record<string, Ability> = Object.fromEntries([
  A({ id: 'hlina', n: 'Nabal hlínu', cd: 18, aim: 'sam', d: 'Ze země na tebe naskáče 8 kusů hlíny.', use: w => { const g = w.g, n = Math.max(2, Math.min(8, w.s.cap - g.n)); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, p = w.piece(MI.hlina, g.x + Math.cos(a) * 1.9, g.y + Math.sin(a) * 1.9, 0.1); p.st = 3; p.t = -0.05 - i * 0.03; p.pw = 0; } g.wound = 0; for (const f of w.near(g.x, g.y, 2.6)) w.hit(f, 12, 'dopad', f.x - g.x, f.y - g.y, 8); w.say('otres', g.x, g.y, 2.6); } }),
  A({ id: 'balvan', n: 'Balvan', cd: 7.5, aim: 'smer', d: 'Vrhneš balvan, který se prokutálí davem a o zeď vybuchne.', use: (w, dx, dy) => { const g = w.g; w.shots.push({ id: w.id(), k: 'balvan', x: g.x + dx * 0.9, y: g.y + dy * 0.9, z: 0.6, px: g.x, py: g.y, pz: 0.6, vx: dx * 13, vy: dy * 13, vz: 0, r: 0.8, dmg: 44, t: 0, mine: true, hit: [], a: Math.atan2(dy, dx) }); } }),
].map(a => [a.id, a]));
void clamp; void dist;
