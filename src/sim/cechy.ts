// What the forty ways of playing do beyond plain numbers: fifth gifts of the old sets and everything the guilds can.
// The world calls in here at the moments that matter: a blow, a kill, falling apart, coming together, a wound, a spell, every step.
import { TAU, clamp, dist, segDist, wrap } from '../core/math.js';
import { MI } from './defs.js';
import { cloud } from './golem.js';
import type { Foe } from './foes.js';
import { ROZ, root, soulCap } from './moc.js';
import type { Pal, PalKind, Piece, World } from './world.js';

const DT = 1 / 60;
/** Counters of the guilds. */
export interface Cech {
  /** time since his last blow; hidden for; where they saw him last */ calm: number; shade: number; sx: number; sy: number; open: number; /** this swing: strength, surely critical */ k: number; sure: boolean; quick: boolean;
  blows: number; wall: number; hill: number; taunt: number; beat: number; beats: number; bites: number; over: number; overT: number; bats: number; batsT: number; eaten: number; rootT: number; still: number; /** poisoned and burning around him */ sick: number; hot: number; bled: number;
  fly: number; flyT: number; rats: number; pack: number; prey: number; runes: number; castT: number; pact: number; paid: number; gale: number; nit: number[]; way: number; fort: boolean; gun: number; roll: number; ghost: number; speed: number; gallop: number; charge: number; react: number; toadT: number; sweet: number; chi: number; chiT: number; dodge: number;
  clock: number; past: [number, number, number][]; axe: number; axeT: number; judged: number; judgeT: number; dead: number; fury: number; volt: number; storm: boolean; soul: number; giant: number; leapT: number; mirror: number; choir: number; sick5: number; joke: number; crow: number; breath: number; ache: number; mead: number; /** what stands between him and a blow: signs of the scribe, the sword, a skeleton */ ward: number; parry: number; bone: number;
}
export const cech = (): Cech => ({ calm: 9, shade: 0, sx: 0, sy: 0, open: 0, k: 1, sure: false, quick: false, blows: 0, wall: 0, hill: 0, taunt: 0, beat: 0, beats: 0, bites: 0, over: 0, overT: 0, bats: 0, batsT: 0, eaten: 0, rootT: 2, still: 0, sick: 0, hot: 0, bled: 0, fly: 0, flyT: 0, rats: 0, pack: 0, prey: 0, runes: 0, castT: 0, pact: 0, paid: 0, gale: 0, nit: [], way: 0, fort: false, gun: 0, roll: 0, ghost: 0, speed: 0, gallop: 0, charge: 1.5, react: 0, toadT: 3, sweet: 0, chi: 0, chiT: 0, dodge: 0, clock: 0, past: [], axe: 0, axeT: 0, judged: 0, judgeT: 0, dead: 0, fury: 0, volt: 0, storm: false, soul: 0, giant: 0, leapT: 0, mirror: 0, choir: 0, sick5: 0, joke: 0, crow: 6, breath: 0, ache: 0, mead: 0, ward: 0, parry: 0, bone: 0 });
/** Blows that come from an explosion. */
const BANG = new Set(['naloz', 'granat', 'cin', 'prach', 'bum']), DOT = new Set(['ohen', 'jed', 'krev']);
const lord = (f: Foe): boolean => f.d.ai === 'boss', nest = (f: Foe): boolean => f.d.ai === 'hnizdo';
/** Strength of those who fight for him: grows with what he wears. */
export const arm = (w: World): number => 0.5 + 0.25 * (w.s.punch + w.s.burst);

/* ───────────── small tools ───────────── */
/** Takes health straight away, nothing multiplies it. */
export function raw(w: World, f: Foe, d: number, how: string): void { if (f.dead || !f.st || d <= 0) return; f.hp -= d; w.stat.dealt += d; f.flash = 1; if (d >= 1) w.say('cislo', f.x, f.y, d, 2 * f.id, how, f.d.h * f.size); if (f.hp <= 0) w.kill(f, how); }
/** Pieces of clay that go straight to him. */
export function grow(w: World, n: number, x = w.g.x, y = w.g.y): void { let have = 0; for (const p of w.kusy) if (p.st !== 2) have++; for (let i = 0; i < n && have + i < w.s.cap; i++) { w.spill(MI.hlina, x, y, 1, false, 1); const q = w.kusy[w.kusy.length - 1]; q.st = 3; q.t = 0; } }
/** They run away and forget to fight. */
export function scare(w: World, f: Foe, t: number): void { if (lord(f) || nest(f) || f.dead) return; if (!(f.fear! > 0)) w.say('e_strach', f.x, f.y, f.d.h * f.size); f.fear = Math.max(f.fear ?? 0, t * (f.el ? 0.6 : 1)); }
export function dance(w: World, f: Foe, t: number): void { if (nest(f)) return; if (lord(f)) { f.stun = Math.max(f.stun, 0.35); return; } f.stun = Math.max(f.stun, t); f.dance = Math.max(f.dance ?? 0, t); void w; }
export function toad(w: World, f: Foe, t: number): void { if (f.dead || nest(f)) return; if (lord(f)) { w.hit(f, 46, 'kletba'); return; } f.toad = Math.max(f.toad ?? 0, f.el ? t * 0.5 : t); f.st = 1; f.t = 0; f.z = 0; w.say('e_ropucha', f.x, f.y, f.r * f.size); }
const cone = (w: World, a: number, r: number, half: number): Foe[] => { const g = w.g; return w.near(g.x, g.y, r).filter(f => { const d = dist(f.x, f.y, g.x, g.y); return d < 0.9 || Math.abs(wrap(Math.atan2(f.y - g.y, f.x - g.x) - a)) < half + (f.r * f.size) / d; }); };
/** Fire out of the mouth. */
export function flame(w: World, a: number, r: number, dmg: number, burn: number): void { w.say('e_dech', w.g.x, w.g.y, r, 0, '', a); for (const f of cone(w, a, r, 0.52)) { f.burn = Math.max(f.burn, burn); f.burnT = Math.max(f.burnT, 2.6); w.hit(f, dmg, 'ohen2', f.x - w.g.x, f.y - w.g.y, 1.5); } }
/** Something thrown in an arc; it does its work where it lands. */
export function toss(w: World, k: string, x: number, y: number, t: number, f: () => void, X = w.g.x, Y = w.g.y): void { w.say('e_hod', X, Y, x, y, k, t); w.after(t, f); }
export function charge(w: World, x: number, y: number, t: number, r: number, dmg: number): void { w.say('naloz', x, y, t); w.after(t, () => w.blast(x, y, r, dmg, 'naloz')); }
const live = (w: World, r = 12): boolean => w.foes.some(f => !f.dead && f.st && dist(f.x, f.y, w.g.x, w.g.y) < r);
const byHp = (w: World, r: number): Foe[] => w.near(w.g.x, w.g.y, r).sort((a, b) => b.hp - a.hp), byD = (w: World, r: number): Foe[] => { const g = w.g; return w.near(g.x, g.y, r).sort((a, b) => dist(a.x, a.y, g.x, g.y) - dist(b.x, b.y, g.x, g.y)); };
export const count = (w: World, k: PalKind): number => w.pals.reduce((n, p) => n + (p.k === k ? 1 : 0), 0);
/** One more helper; when there are too many, the oldest goes. */
export function call(w: World, k: PalKind, x: number, y: number, t: number, pw: number, max: number, s = ''): Pal { const L = w.pals.filter(p => p.k === k); if (L.length >= max) L.sort((a, b) => a.t - b.t)[0].t = 0; const p = w.pal(k, x, y, t, pw); p.s = s; return p; }
/** The dead get up on his side. */
export const deadCap = (w: World): number => (w.fl.has('umrlec5') ? 12 : w.fl.has('umrlec4') ? 8 : 5);
export function raise(w: World, k: string, x: number, y: number, t = 12): void { call(w, 'umrlec', x, y, t, 13 * arm(w), Math.max(deadCap(w), 6), k); }

/* ───────────── numbers ───────────── */
/** Multiplies all he deals. */
export function cBoost(w: World): number { const u = w.u, F = w.fl; let k = 1; if (u.over) k += 0.05 * Math.min(12, u.over); if (u.chi) k += 0.03 * u.chi; if (u.axe) k += 0.05 * u.axe; if (F.has('doktor5')) k += 0.04 * Math.min(15, u.sick); if (F.has('drak5')) k += 0.04 * Math.min(15, u.hot); if (F.has('cert5') && w.g.st === 'cely' && w.g.n < w.s.cap / 2) k *= 1.6; if (u.pact > 0) k *= 1.3; if (u.choir > 0) k *= 1.3; return k; }
/** Multiplies one hit. */
export function cMul(w: World, f: Foe, how: string): number {
  const F = w.fl, u = w.u; let k = 1; if (f.toad! > 0) k *= 1.5; if (f.dance! > 0) k *= 1.25; if (u.react && (how === 'ohen' || how === 'ohen2' || how === 'blesk' || how === 'jed' || how === 'mraz' || how === 'reakce')) k *= 1 + 0.04 * u.react; if (DOT.has(how)) return k;
  if (u.judgeT > 0 && f.id === u.judged) k *= 1.6; if (F.has('saturn5') && f.stun > 0) k *= 1.5; if (F.has('bila5') && f.fear! > 0) k *= 1.4; if (F.has('pytlak4') && how !== 'past') k *= 1 + clamp((dist(f.x, f.y, w.g.x, w.g.y) - 3) * 0.12, 0, 0.9); if (how === 'pest' && F.has('zlodej5') && (f.stun > 0 || f.ice > 0 || f.fear! > 0 || u.sure || Math.abs(wrap(Math.atan2(w.g.y - f.y, w.g.x - f.x) - f.a)) > 1.9)) k *= 1.8; return k;
}
/** Whether this hit is critical whatever the luck. */
export const cSure = (w: World, f: Foe): boolean => (w.fl.has('cisar5') && w.m.gold >= 15) || (w.fl.has('pytlak5') && f.slowT > 0 && f.slow > 0.9);
export const cHaste = (w: World): number => { const u = w.u; return (u.fort ? 1.3 : 1) * (u.quick ? 1.6 : 1) * (u.mead > 0 ? 1.45 : 1) * (w.fl.has('vlk5') ? 1 + Math.min(0.6, 0.06 * u.bled) : 1); };
export const cSpeed = (w: World): number => { const u = w.u; return (u.shade > 0 && w.fl.has('zlodej4') ? 1.35 : 1) * (1 + 0.4 * u.speed) * (u.gallop > 0 ? 1.7 : 1) * (u.sweet > 0 ? 1.25 : 1) * (u.fly > 0 ? 1.3 : 1) * (u.ghost > 0 ? 1.15 : 1) * (u.mead > 0 ? 1.15 : 1); };
/** How much of a blow gets through. */
export const cTaken = (w: World): number => { const u = w.u, F = w.fl; return (u.taunt > 0 ? 0.4 : 1) * (u.fort ? 0.5 : 1) * (F.has('zurivost') && w.g.rage > 0 ? 0.75 : 1) * (F.has('doktor4') ? 1 - 0.03 * Math.min(10, u.sick) : 1) * (F.has('drak4') ? 1 - 0.03 * Math.min(10, u.hot) : 1) * (F.has('semik4') && u.speed > 0.8 ? 0.65 : 1) * (F.has('cisar5') && w.m.gold >= 15 ? 0.65 : 1); };
export const cLeap = (w: World): number => (w.fl.has('semik5') ? 1.5 : 1) * (w.fl.has('x_pera') ? 1.33 : 1), cLand = (w: World): number => (w.fl.has('semik5') ? 2 : 1) * (w.fl.has('x_pera') ? 1.25 : 1), cPush = (w: World): number => (w.fl.has('meluzina2') ? 1.8 : 1);

/* ───────────── fists ───────────── */
/** A swing begins: how strong this one is. */
export function cSwing(w: World, a: number, heavy: boolean): void {
  const u = w.u, F = w.fl, g = w.g; u.k = 1; u.sure = false; if (u.shade > 0 && u.open <= 0 && F.has('zlodej2')) { u.k = 3; u.sure = true; u.open = 0.45; w.say('e_zestinu', g.x, g.y, 0, 0, '', a); if (!inSmoke(w)) u.shade = 0; } if (F.has('merkur5') && u.quick && u.open <= 0) { u.sure = true; u.open = 2; } u.calm = 0; if (w.weapon.id === 'semik' && u.speed > 0.8) u.k *= 1.5;
  if (u.runes > 0) { u.runes--; w.cast(() => { const s = w.mine('runa', a + w.R.range(-0.5, 0.5), 9, 46, 1, 0.4); s.n = 1; }); w.say('e_runa', g.x, g.y, u.runes); } if (F.has('drak2') && g.swn % 4 === 0) flame(w, a, 4.6, 25 * w.s.punch, 11 * arm(w)); void heavy;
}
/** A fist found somebody. */
export function cFist(w: World, f: Foe, dmg: number, heavy: boolean): void {
  const u = w.u, F = w.fl, g = w.g; if (F.has('doktor2') && !f.dead) { f.poison += 9 * arm(w); f.poisonT = 4; } if (F.has('upir2') && ++u.bites >= 8) { u.bites = 0; if (g.n < w.s.cap) grow(w, 1, f.x, f.y); else if (F.has('upir4')) { u.over = Math.min(12, u.over + 1); u.overT = 10; } w.say('e_krev', f.x, f.y, g.x, g.y); }
  if (F.has('mnich2')) { u.chi = Math.min(20, u.chi + 1); u.chiT = 3; if (F.has('mnich5') && u.chi >= 20 && !f.dead) w.after(0.07, () => { if (!f.dead) { w.hit(f, dmg * 0.7, 'pest', f.x - g.x, f.y - g.y, 0.6); w.say('uder', f.x, f.y, 1, 0, 'f', Math.atan2(f.y - g.y, f.x - g.x)); } }); }
  if (F.has('alchymista2') && g.swn % 3 === 0) element(w, f, w.R.int(4)); if (heavy && F.has('saturn5')) f.stun = Math.max(f.stun, lord(f) ? 0.15 : 1); if (F.has('hlubina5') && !f.dead && !f.el && !lord(f) && !nest(f) && f.hp < f.mhp * 0.15) { w.say('polkl', f.x, f.y); w.kill(f, 'pest'); grow(w, 1, f.x, f.y); }
}
/** One of the four elements on somebody: 0 fire, 1 ice, 2 poison, 3 lightning. Two different ones react. */
export function element(w: World, f: Foe, e: number): void {
  if (f.dead) return; const has = [f.burnT > 0, f.ice > 0 || (f.slowT > 0 && f.slow > 0.25), f.poison > 0], other = has.some((h, i) => h && i !== e); w.say('e_zivel', f.x, f.y, e, f.d.h * f.size); if (other && w.fl.has('alchymista4')) { f.burnT = 0; f.poison = 0; f.poisonT = 0; f.ice = 0; f.slowT = 0; const x = f.x, y = f.y; w.say('e_reakce', x, y, 2.2 * w.s.area, e); for (const o of w.near(x, y, 2.2 * w.s.area)) { o.stun = Math.max(o.stun, lord(o) ? 0.1 : 0.7); w.hit(o, 38 * arm(w) * w.s.elem, 'reakce', o.x - x, o.y - y, 5); } if (w.fl.has('alchymista5')) w.u.react = Math.min(25, w.u.react + 1); return; }
  if (e === 0) { f.burn = Math.max(f.burn, 11 * arm(w)); f.burnT = 3; } else if (e === 1) { f.slow = Math.max(f.slowT > 0 ? f.slow : 0, 0.45); f.slowT = Math.max(f.slowT, 2.4); w.hit(f, 10 * arm(w), 'mraz'); } else if (e === 2) { f.poison += 13 * arm(w); f.poisonT = 4; } else w.chain(f, 2, 11 * arm(w));
}

/* ───────────── hits and kills ───────────── */
/** After somebody lost health. */
export function cHit(w: World, f: Foe, d: number, how: string): void {
  const F = w.fl, u = w.u; if (F.has('loutkar2') && how !== 'nit' && u.nit.length > 1 && u.nit.includes(f.id)) for (const o of w.foes) if (o !== f && u.nit.includes(o.id)) raw(w, o, d * 0.4, 'nit'); if (F.has('venuse5') && how === 'blesk' && !u.storm && ++u.volt >= 14) { u.volt = 0; u.storm = true; w.say('e_boure', w.g.x, w.g.y); const T = byD(w, 11).slice(0, 8); T.forEach((o, i) => w.after(0.05 + i * 0.05, () => { u.storm = true; if (!o.dead) w.bolt(o.x, o.y, 26 * w.s.punch, 1.3); u.storm = false; })); u.storm = false; }
  if (F.has('kat2') && !f.dead && f.hp > 0 && !nest(f)) { const big = F.has('kat5'), t = lord(f) ? (big ? 0.08 : 0.04) : f.el ? (big ? 0.3 : 0.1) : 0.18; if (f.hp < f.mhp * t) execute(w, f); }
}
export function execute(w: World, f: Foe): void {
  const u = w.u, F = w.fl, g = w.g; w.say('e_poprava', f.x, f.y, f.d.h * f.size, 0, '', Math.atan2(f.y - g.y, f.x - g.x)); f.hp = 0; w.kill(f, 'pest'); if (F.has('kat4')) { u.axe = Math.min(10, u.axe + 1); u.axeT = 8; if (g.ch < w.s.charges) g.cht += 0.3 / (2.7 * w.s.bcd); } if (F.has('kat5')) for (const o of w.near(f.x, f.y, 4.5)) scare(w, o, 1.8);
}
export function cKill(w: World, f: Foe, how: string): void {
  const F = w.fl, u = w.u, g = w.g, x = f.x, y = f.y, R = w.R, alive = !nest(f), burst = ROZ.has(how) || how === 'naloz'; if (u.judgeT > 0 && f.id === u.judged) { u.judgeT = 0; g.ab[1] = 0; w.say('nabito', g.x, g.y, 1); } if (!F.size) return;
  if (F.has('zlodej4') && how === 'pest') hide(w, 1.4); if (F.has('doktor2') && f.poison > 0) { for (const o of w.near(x, y, 2.9)) { o.poison += 11 * arm(w); o.poisonT = 4; } w.say('e_nakaza', x, y, 2.9); if (F.has('doktor4')) w.zone('jed', x, y, 1.5 * w.s.area, 3, 19 * arm(w), true); if (F.has('doktor5') && ++u.sick5 >= 5) { u.sick5 = 0; grow(w, 1, x, y); } }
  if (F.has('krysar4') && alive && ++u.rats >= 3) { u.rats = 0; if (count(w, 'krysa') < (F.has('krysar5') ? 16 : 10)) w.pal('krysa', x, y, 15, 4.2 * arm(w)); } if (F.has('hejkal4') && f.slowT > 0 && f.slow > 0.9 && alive) call(w, 'strazek', x, y, 14, 17 * arm(w), 4); if (F.has('cert5') && g.n < w.s.cap / 2 && ++u.paid >= 4) { u.paid = 0; grow(w, 1, x, y); }
  if (F.has('loutkar5') && u.nit.includes(f.id) && alive && !lord(f)) call(w, 'loutka', x, y, 10, 12 * arm(w), 5, f.k); if (F.has('strelmistr5') && BANG.has(how)) w.after(0.1, () => w.blast(x, y, 1.8, 32 * w.s.burst, 'naloz')); if (F.has('umrlec2') && alive && !lord(f)) { const up = F.has('umrlec5') && burst; if (up || ++u.dead >= 4) { if (!up) u.dead = 0; raise(w, f.k, x, y); } }
  if (f.toad! > 0) { if (F.has('jezibaba4')) { const o = w.near(x, y, 5).filter(q => q !== f && !lord(q) && !nest(q) && !(q.toad! > 0)).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))[0]; if (o) toad(w, o, 4); } if (F.has('jezibaba5')) { grow(w, 1, x, y); u.sweet = 3; w.say('e_pernik', x, y); } }
  if (F.has('mars5') && g.rage > 0) { g.rage = Math.min(9, g.rage + 0.5); if (++u.fury % 3 === 0) grow(w, 1, x, y); } if (F.has('luna5') && f.ice > 0) { w.say('tristi', x, y); for (let i = 0; i < 6; i++) w.mine('strepl', (i / 6) * TAU + R.range(0, 1), 13, 13 * w.s.punch, 2, 0.26, x, y); } if (F.has('jupiter5') && how === 'blesk' && g.ch < w.s.charges) g.cht += 0.2;
  if (F.has('slunce5') && f.burnT > 0) { w.blast(x, y, 2.1, 24 * arm(w) * w.s.elem, 'ohen', f); for (const o of w.near(x, y, 2.4)) { o.burn = Math.max(o.burn, 14); o.burnT = 3; } } if (F.has('vodnik5') && w.m.souls >= soulCap(w) && soulCap(w) && !u.soul) { u.soul = 1; g.ch = w.s.charges; g.cht = 0; w.say('nabito', g.x, g.y, g.ch); } if (F.has('vlk5') && how === 'pest' && u.leapT <= 0 && !w.m.pounce) { u.leapT = 1.1; w.m.pounce = { n: 1, t: 0.05, hit: [f.id] }; }
  if (F.has('x_sasek') && alive && ++u.joke >= 10) { u.joke = 0; w.after(0.12, () => { w.say('e_ohnostroj', x, y, 2.6); w.blast(x, y, 2.6, 58 * arm(w), 'naloz'); }); }
}

/* ───────────── falling apart and coming together ───────────── */
export function cBurst(w: World, drag: boolean, on: Piece[], D: number, dx: number, dy: number): void {
  const F = w.fl, u = w.u, g = w.g, R = w.R, S = w.s, B = S.burst * g.pwk; void on; u.still = 0; if (F.has('zlodej2') && drag) hide(w, 1.5); if (F.has('blanik4') && u.wall) { const n = u.wall, r = (3.6 + 0.35 * n) * S.area; u.wall = 0; w.say('e_vlna', g.x, g.y, r, n, 'blanik'); for (const f of w.near(g.x, g.y, r)) { w.hit(f, 25 * n * B, 'dopad', f.x - g.x, f.y - g.y, 12); f.stun = Math.max(f.stun, lord(f) ? 0.15 : 0.6); } }
  if (F.has('krysar5')) { const t = byHp(w, 12)[0]; if (t) { u.pack = 4; u.prey = t.id; w.say('e_piskot', g.x, g.y, t.x, t.y); } } if (F.has('dudak5') && Math.min(u.beat, 2 - u.beat) < 0.24) { u.beat = u.beat > 1 ? u.beat - 2 : u.beat; refrain(w); g.ch = Math.min(S.charges, g.ch + 1); w.say('rytmus', g.x, g.y, 2); }
  if (F.has('loutkar4') && u.nit.length > 1) { const T = w.foes.filter(f => u.nit.includes(f.id) && !f.dead), c = T.length || 1, x = T.reduce((a, f) => a + f.x, 0) / c, y = T.reduce((a, f) => a + f.y, 0) / c; w.say('e_trhnuti', x, y, T.length); for (const f of T) { const k = lord(f) ? 0.3 : 6.6 / Math.max(1, f.d.mass * f.size * 0.5); f.vx += (x - f.x) * k; f.vy += (y - f.y) * k; f.stun = Math.max(f.stun, lord(f) ? 0.2 : 0.9); } w.after(0.28, () => w.blast(x, y, 2, 34 * B, 'dopad')); }
  if (F.has('strelmistr4')) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + R.range(-0.3, 0.3), r = R.range(1.5, 3.4), x = g.x + Math.cos(a) * r, y = g.y + Math.sin(a) * r; if (w.cave.at(x, y) > 0.1) toss(w, 'patrona', x, y, 0.32, () => charge(w, x, y, R.range(0.3, 0.6), 1.9, 33 * B)); }
  if (F.has('jupiter5')) for (const f of byHp(w, 9).slice(0, 4)) w.bolt(f.x, f.y, 25 * B, 1.2); if (F.has('garda5')) for (const p of w.pals) if (p.k === 'strelec' && p.at) { const T = byD(w, 11); for (let i = 0; i < 3; i++) { const t = T[(i + p.id) % Math.max(1, T.length)]; if (t) w.after(0.05 + i * 0.09, () => { const a = Math.atan2(t.y - p.y, t.x - p.x); p.a = a; p.sw = 0; w.mine('kulka', a, 22, 20 * arm(w), 2, 0.26, p.x, p.y); w.say('pstrel', p.x, p.y, 0, 0, p.k, a); }); } }
  if (!drag) return; if (F.has('bruncvik4')) { const x = g.x, y = g.y, X = x + dx * D, Y = y + dy * D; w.say('e_mecdraha', x, y, X, Y); for (const t of [0.08, 0.42]) w.after(t, () => { for (const f of w.foes) if (!f.dead && f.st && segDist(f.x, f.y, x, y, X, Y) < f.r * f.size + 0.75) sword(w, f, 50); }); }
  if (F.has('drak4')) for (let d = 0.6; d < D + 0.6; d += 1.5) w.zone('ohen', g.x + dx * d, g.y + dy * d, 1.15 * S.area, 4, 18 * arm(w), true);
}
export function cCompose(w: World, slam: boolean, n: number): void {
  const F = w.fl, u = w.u, g = w.g, S = w.s, R = w.R; if (u.eaten) { grow(w, u.eaten); u.eaten = 0; } if (F.has('puskar2')) { const max = F.has('puskar4') ? 4 : 2; if (slam && F.has('puskar5')) { const L = w.pals.filter(p => p.k === 'delo'); L.forEach((p, i) => { const a = (i / Math.max(1, L.length)) * TAU + 0.6; p.at = [a, 1.75]; p.lone = 26; }); } call(w, 'delo', g.x + R.range(-0.5, 0.5), g.y + R.range(-0.5, 0.5), 9, 20 * arm(w), max); }
  if (F.has('meluzina4')) { u.gale = 3; w.say('e_smrst', g.x, g.y, 3.3 * S.area); } if (F.has('bila4')) { u.ghost = 1.6; g.inv = Math.max(g.inv, 1.6); w.say('e_prizrak', g.x, g.y); } if (F.has('merkur5') && slam) { u.quick = true; u.open = 0; w.after(2, () => { u.quick = false; }); } if (F.has('vodnik5')) u.soul = 0;
  if (F.has('x_houba')) for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + R.range(0, 1), x = g.x + Math.cos(a) * 1.5, y = g.y + Math.sin(a) * 1.5; w.say('e_houba', x, y, 0.8); w.after(0.8, () => { w.blast(x, y, 1.7, 24 * arm(w), 'houba'); for (const f of w.near(x, y, 1.8)) { f.poison += 14; f.poisonT = 4; } }); } void n;
}
/** A piece in flight met somebody. */
export function cPiece(w: World): void { const u = w.u; if (u.bats > 0 && ++u.bites >= 6) { u.bites = 0; u.eaten = Math.min(14, u.eaten + 1); } }

/* ───────────── blows he takes ───────────── */
export function cShield(w: World, sx: number, sy: number): boolean {
  const u = w.u, F = w.fl, g = w.g; if (u.gallop > 0 || u.fly > 0) return true; if (F.has('blanik2') && ++u.blows >= 3) { u.blows = 0; g.inv = 0.35; if (F.has('blanik4')) u.wall = Math.min(5, u.wall + 1); w.say('e_stit', g.x, g.y, u.wall, 0, '', Math.atan2(sy - g.y, sx - g.x)); return true; }
  if (u.ward > 0) { u.ward--; g.inv = 0.35; w.say('e_stit', g.x, g.y, 1, 0, 'kabala', Math.atan2(sy - g.y, sx - g.x)); return true; } if (F.has('bruncvik2') && u.parry <= 0) { u.parry = 5; g.inv = 0.35; w.say('e_stit', g.x, g.y, 1, 0, 'bruncvik', Math.atan2(sy - g.y, sx - g.x)); return true; }
  if (F.has('kosti4') && u.bone <= 0) { const p = w.pals.filter(q => q.k === 'kostlivec' && !(q.hide! > 0)).sort((a, b) => dist(a.x, a.y, g.x, g.y) - dist(b.x, b.y, g.x, g.y))[0]; if (p && dist(p.x, p.y, g.x, g.y) < 5) { u.bone = 4; g.inv = 0.4; p.x = g.x + (sx - g.x) * 0.4; p.y = g.y + (sy - g.y) * 0.4; w.say('kostpryc', p.x, p.y); w.pals.splice(w.pals.indexOf(p), 1); return true; } }
  if (F.has('mnich4') && u.dodge <= 0) { u.dodge = 3; g.inv = 0.45; const f = w.close(sx, sy, 1.4) ?? w.close(g.x, g.y, 3); w.say('e_uhyb', g.x, g.y, 0, 0, '', Math.atan2(sy - g.y, sx - g.x)); if (f) { w.hit(f, 34 * w.s.punch, 'pest', f.x - g.x, f.y - g.y, 7, true); w.say('uder', f.x, f.y, 1, 1, 'f', Math.atan2(f.y - g.y, f.x - g.x)); } return true; }
  if (F.has('zrcadlo5') && u.mirror <= 0) { const p = w.pals.find(q => q.k === 'odraz' && q.t > 1e6); if (p) { u.mirror = 8; g.inv = 0.4; p.hide = 1; w.say('odrazpryc', p.x, p.y, 0, 0, 'odraz'); return true; } } return false;
}
/** Pieces are gone: by a blow, or because he paid with them. */
export function cLost(w: World, n: number): void { const g = w.g; if (n > 0 && w.fl.has('cert4')) { const r = (1.7 + 0.12 * Math.min(8, n)) * w.s.area; w.say('e_peklo', g.x, g.y, r, n); for (const f of w.near(g.x, g.y, r)) { f.burn = Math.max(f.burn, 13); f.burnT = 2.4; w.hit(f, (11 + 9 * Math.min(8, n)) * w.s.burst, 'ohen2', f.x - g.x, f.y - g.y, 6); } } }
export function cHurt(w: World, d: number, lost: number): void {
  const u = w.u, F = w.fl, g = w.g, S = w.s; u.calm = 0; if (u.shade > 0) u.shade = 0; if (u.chi) u.chi = Math.floor(u.chi / 2); cLost(w, lost); void d;
  if (u.taunt > 0) { const f = w.close(g.x, g.y, 3.2); if (f) w.hit(f, 30 * w.s.punch, 'trny', f.x - g.x, f.y - g.y, 6); }
  if (F.has('blanik5') && u.hill <= 0 && g.n <= S.cap / 3) { u.hill = 40; w.say('e_hora', g.x, g.y); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; w.pal('rytir', g.x + Math.cos(a) * 1.8, g.y + Math.sin(a) * 1.8, 12, 22 * arm(w)); } }
  if (F.has('upir5') && u.batsT <= 0 && g.st === 'cely' && g.n > 1 && g.n < S.cap / 2) { u.batsT = 40; u.bats = 3; u.bites = 0; w.say('e_hejno', g.x, g.y); cloud(w, 2.7); }
  if (F.has('x_sud')) { w.say('e_pivo', g.x, g.y, 3); for (const f of w.near(g.x, g.y, 3)) { f.slow = Math.max(f.slowT > 0 ? f.slow : 0, 0.6); f.slowT = Math.max(f.slowT, 2); } } if (F.has('x_ul') && u.ache <= 0) { u.ache = 1.2; for (let i = 0; i < 5; i++) w.mine('vcela', w.R.range(0, TAU), 6, 20 * arm(w), 1, 0.3); w.say('e_vcely', g.x, g.y); }
}

/* ───────────── spells ───────────── */
/** Whether a spell may be used before its time, and pays for it. */
export function cPay(w: World): boolean { if (!w.fl.has('cert2') || w.g.n < 6) return false; w.say('e_platba', w.g.x, w.g.y); w.shed(4); return true; }
export function cCast(w: World): void {
  const u = w.u, F = w.fl, g = w.g; if (F.has('kabala4')) { u.runes = Math.min(6, u.runes + 2); u.ward = Math.min(2, u.ward + 1); } if (F.has('kabala5')) { if (u.castT > 0) { u.castT = 0; w.after(0.12, () => { const r = 4.6 * w.s.area; w.say('e_vlna', g.x, g.y, r, 3, 'kabala'); for (const f of w.near(g.x, g.y, r)) w.hit(f, 140, 'kouzlo', f.x - g.x, f.y - g.y, 9); }); } else u.castT = 2; }
}

/* ───────────── what the guilds do by themselves ───────────── */
const inSmoke = (w: World): boolean => w.zones.some(z => z.k === 'kour' && dist(z.x, z.y, w.g.x, w.g.y) < z.r);
export function hide(w: World, t: number): void { const u = w.u; if (u.shade <= 0) { u.sx = w.g.x; u.sy = w.g.y; w.say('e_stin', w.g.x, w.g.y); } u.shade = Math.max(u.shade, t); }
export function refrain(w: World): void { const g = w.g, r = 6 * w.s.area; w.u.beats = 0; w.say('e_refren', g.x, g.y, r); for (const f of w.near(g.x, g.y, r)) { dance(w, f, 1.8); w.hit(f, 16 * w.s.punch, 'hudba'); } }
/** The flying sword bites. */
export function sword(w: World, f: Foe, dmg: number): boolean { const five = w.fl.has('bruncvik5') && !lord(f) && f.hp < f.mhp * (f.el ? 0.1 : 0.2); if (five) { w.say('e_poprava', f.x, f.y, f.d.h * f.size, 1); w.kill(f, 'mec'); return true; } w.hit(f, dmg * w.s.punch, 'mec', f.x - w.g.x, f.y - w.g.y, 1.5); w.say('kuszasah', f.x, f.y, 1); return f.dead; }
/** Those who walk with him all the time. */
export function cEnter(w: World): void {
  const F = w.fl, g = w.g, u = w.u; u.nit = []; u.prey = 0; u.past = []; u.react = 0; u.fort = false; u.still = 0; if (w.mis.home) return; const all = (k: PalKind, n: number, pw: number, at?: number): void => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.8, p: Pal = { id: w.id(), k, x: g.x + Math.cos(a), y: g.y + Math.sin(a), px: g.x, py: g.y, a, t: 1e9, cd: 0.4 + i * 0.13, pw, s: '', walk: 0, sw: 9 }; if (at) p.at = [a, at]; w.pals.push(p); } };
  if (F.has('krysar2')) all('krysa', 5, 4.2 * arm(w)); if (F.has('bruncvik2')) all('mec', 1, 32); if (F.has('garda5')) all('strelec', 2, 13 * arm(w), 1.7); if (F.has('zrcadlo5')) all('odraz', 1, 0, 1.9);
}
export function cStep(w: World): void {
  const F = w.fl, u = w.u, g = w.g, S = w.s, T = w.tick, v = Math.hypot(g.vx, g.vy), on = g.st === 'cely'; for (const k of ['shade', 'open', 'hill', 'taunt', 'overT', 'bats', 'batsT', 'fly', 'flyT', 'pack', 'castT', 'pact', 'gale', 'roll', 'ghost', 'gallop', 'sweet', 'chiT', 'dodge', 'axeT', 'judgeT', 'giant', 'leapT', 'mirror', 'choir', 'ache', 'mead', 'parry', 'bone'] as const) if (u[k] > 0) u[k] = Math.max(0, u[k] - DT);
  u.calm += DT; if (u.over && u.overT <= 0) u.over = 0; if (u.chi && u.chiT <= 0) { u.chi--; u.chiT = 0.25; } if (u.axe && u.axeT <= 0) u.axe = 0; if (w.phase !== 'boj' || g.st === 'mrtvy' || g.st === 'pad') { u.fort = false; u.shade = 0; return; } const near = live(w);
  if (T % 15 === 0) { u.sick = u.hot = u.bled = 0; for (const f of w.foes) if (!f.dead && dist(f.x, f.y, g.x, g.y) < 12) { if (f.poison > 0) u.sick++; if (f.burnT > 0) u.hot++; if (f.bleed > 0) u.bled++; } if (T % 60 === 0) { u.past.push([g.x, g.y, g.n]); if (u.past.length > 4) u.past.shift(); } }
  if (v < 0.7 && on) u.still += DT; else u.still = 0; const go = (on || g.st === 'holy') && v > 2.4; if (F.has('semik2') || w.weapon.id === 'semik') u.speed = clamp(u.speed + (go ? DT / 2.2 : -DT * 2.5), 0, 1); if (!F.has('semik2')) u.speed = w.weapon.id === 'semik' ? Math.min(u.speed, 1) : 0;
  if (F.has('zlodej2')) { if (on && u.calm > 1.2 && near) hide(w, 0.3); if (inSmoke(w)) hide(w, 0.25); }
  if (F.has('dudak2')) { const o = u.beat; u.beat += DT; if (o < 0 && u.beat >= 0) u.beat = 0; if (u.beat >= 2) { u.beat -= 2; u.beats++; if (near) { const r = 3.6 * S.area; w.say('e_takt', g.x, g.y, r, u.beats % 4); for (const f of w.near(g.x, g.y, r)) w.hit(f, 21 * S.punch, 'hudba', f.x - g.x, f.y - g.y, 2.5); if (F.has('dudak4') && u.beats % 4 === 0) refrain(w); } } }
  if (F.has('hejkal2') && near && (u.rootT -= DT) <= 0) { u.rootT = 5; for (const f of byD(w, 8).slice(0, 3)) { root(f, 2.4); w.hit(f, 13 * arm(w), 'koren'); w.say('koren_', f.x, f.y); } } if (F.has('hejkal5') && u.still > 1) { if (T % 15 === 0) for (const f of w.near(g.x, g.y, 5 * S.area)) { root(f, 0.5); if (T % 60 === 0) { w.hit(f, 12 * arm(w), 'koren'); w.say('koren_', f.x, f.y); } } if (T % 36 === 0) grow(w, 1); }
  if (F.has('drak5')) { if (u.hot >= 10 && u.flyT <= 0 && on) { u.fly = 4; u.flyT = 19; w.say('e_vzlet', g.x, g.y); } if (u.fly > 0) { g.inv = Math.max(g.inv, 0.15); if (T % 12 === 0) { const t = w.close(g.x, g.y, 8); flame(w, t ? Math.atan2(t.y - g.y, t.x - g.x) : g.a, 6, 15 * S.punch, 15); } } } if (u.breath > 0) { u.breath -= DT; if (T % 9 === 0) w.cast(() => flame(w, v > 1.5 ? Math.atan2(g.vy, g.vx) : g.a, 7, 13, 16)); }
  if (u.gale > 0 && T % 11 === 0) { const r = 3.3 * S.area; for (const f of w.near(g.x, g.y, r)) { const d = dist(f.x, f.y, g.x, g.y) || 1, k = 3.4 / Math.max(1, f.d.mass * f.size * 0.7), X = (f.x - g.x) / d, Y = (f.y - g.y) / d; f.vx += (-Y * 1.4 + X * 0.9) * k; f.vy += (X * 1.4 + Y * 0.9) * k; w.hit(f, 7.5 * S.burst, 'vitr'); } } if (F.has('meluzina5') && w.shots.length) for (let i = w.shots.length - 1; i >= 0; i--) { const s = w.shots[i]; if (!s.mine && !s.vz && dist(s.x, s.y, g.x, g.y) < 1.7) { w.shots.splice(i, 1); w.say('e_odfuk', s.x, s.y); w.mine('poryv', Math.atan2(-s.vy, -s.vx), 15, 24 * S.burst, 3, 0.45, s.x, s.y); } }
  if (F.has('loutkar2') && T % 20 === 0) { u.nit = u.nit.filter(i => w.foes.some(f => f.id === i && !f.dead && f.st && dist(f.x, f.y, g.x, g.y) < 10)); if (u.nit.length < 4) for (const f of byD(w, 7.5)) if (!u.nit.includes(f.id) && !nest(f) && u.nit.length < 4) { u.nit.push(f.id); w.say('e_nit', g.x, g.y, f.x, f.y); } }
  if (F.has('pytlak2')) { u.way += v * DT; if (u.way > 4.6 && near) { u.way = 0; const L = w.zones.filter(z => z.k === 'past'); if (L.length >= 6) L[0].t = 0; w.zone('past', g.x, g.y, 0.95, 24, 0, true); w.say('e_past', g.x, g.y); } } if (T % 4 === 0) for (const z of w.zones) if (z.k === 'past' && z.t > 0 && z.t0 - z.t > 0.35) { const L = w.near(z.x, z.y, z.r * 0.55); if (L.length) { z.t = 0; w.say('e_klap', z.x, z.y, z.r); for (const f of w.near(z.x, z.y, z.r)) { root(f, z.r > 2 ? 3 : 1.7); w.hit(f, (z.r > 2 ? 80 : 46) * (z.ab ? w.s.abp : arm(w)), 'past'); } } }
  if (F.has('husita2')) { if (!u.fort && u.still > 0.5) { u.fort = true; w.say('e_hradba', g.x, g.y); } else if (u.fort && (v > 1.6 || !on)) { u.fort = false; w.say('e_hradbapryc', g.x, g.y); if (F.has('husita5') && u.roll <= 0 && near) { u.roll = 4; for (let i = 0; i < 6; i++) w.mine('povoz', (i / 6) * TAU + g.a, 11, 62 * S.burst, 99, 0.7); } } if (u.fort && F.has('husita4') && T % 120 === 0) grow(w, 1); if (u.fort && F.has('husita4') && (u.gun -= DT) <= 0) { const t = w.close(g.x, g.y, 9.5); if (t) { u.gun = 0.55; const a = Math.atan2(t.y - g.y, t.x - g.x); w.mine('kule', a, 23, 36 * S.punch, 3, 0.28); w.say('mvystrel', g.x, g.y, 0, 0, '', a); } } }
  if (F.has('bila2') && T % 5 === 0 && (on || g.st === 'rozpad')) for (const f of w.near(g.x, g.y, 0.55)) if (!(f.touch! > T)) { f.touch = T + (u.ghost > 0 ? 16 : 34); w.hit(f, 13 * S.punch * (u.ghost > 0 ? 3 : 1), 'dotek'); f.slow = Math.max(f.slowT > 0 ? f.slow : 0, 0.4); f.slowT = Math.max(f.slowT, 1.4); w.say('e_dotek', f.x, f.y, f.d.h * f.size); if (F.has('bila5')) scare(w, f, 1.7); }
  if (((F.has('semik4') && u.speed > 0.85) || u.gallop > 0 || (F.has('x_kola') && v > 4.2)) && T % 3 === 0 && on) for (const f of w.near(g.x, g.y, 0.75)) if (!(f.touch! > T) && (u.gallop > 0 || F.has('semik4') || f.d.mass * f.size < 3)) { f.touch = T + 30; w.hit(f, (u.gallop > 0 ? 46 : F.has('semik4') ? 42 : 17) * S.punch, 'kopyta', f.x - g.x + g.vx * 0.2, f.y - g.y + g.vy * 0.2, 11); w.say('e_srazka', f.x, f.y, f.size); } if (u.gallop > 0) g.inv = Math.max(g.inv, 0.1);
  if (F.has('strelmistr2') && near && on && (u.charge -= DT) <= 0) { u.charge = 3; charge(w, g.x, g.y, 1, 2, 44 * S.burst); }
  if (F.has('jezibaba2') && near && (u.toadT -= DT) <= 0) { const f = byD(w, 8).find(q => !nest(q) && !(q.toad! > 0)); if (f) { u.toadT = 5; toad(w, f, 4); w.say('e_kletba', g.x, g.y, f.x, f.y); } }
  if (F.has('hodinar2')) { for (let i = 0; i < 2; i++) if ((T + i * 5) % 10 === 0) { const a = T * DT * 3.4 + i * Math.PI, x = g.x + Math.cos(a) * 1.95, y = g.y + Math.sin(a) * 1.95; for (const f of w.near(x, y, 0.62)) w.hit(f, 12 * S.punch, 'kola', f.x - g.x, f.y - g.y, 0.8); } if (F.has('hodinar4') && (u.clock += DT) >= 12) { u.clock = 0; g.ab[0] = g.ab[1] = 0; g.ch = S.charges; g.cht = 0; w.say('e_odbije', g.x, g.y, F.has('hodinar5') ? 8 : 3); if (F.has('hodinar5')) { for (const f of w.near(g.x, g.y, 9)) f.stun = Math.max(f.stun, lord(f) ? 0.4 : 1.5); for (let i = 0; i < 6; i++) w.mine('kolo', (i / 6) * TAU, 12, 42 * S.punch, 99, 0.55); } } }
  if (F.has('kost5') && u.giant <= 0) { const L = w.pals.filter(p => p.k === 'kostlivec' && !(p.hide! > 0)); if (L.length >= 5) { u.giant = 20; let x = 0, y = 0; for (const p of L.slice(0, 5)) { x += p.x / 5; y += p.y / 5; w.pals.splice(w.pals.indexOf(p), 1); w.say('kostpryc', p.x, p.y); } w.pal('obrkost', x, y, 12, 40 * arm(w)); w.say('e_obr', x, y); } } if (F.has('hvezda5') && T % 6 === 0 && w.zones.some(z => z.k === 'hvezdny' && dist(z.x, z.y, g.x, g.y) < z.r)) for (const i of [0, 1] as const) g.ab[i] = Math.max(0, g.ab[i] - 0.2);
  if (F.has('x_kohout') && near && (u.crow -= DT) <= 0) { u.crow = 10; w.say('e_kokrh', g.x, g.y, 5); for (const f of w.near(g.x, g.y, 5)) f.stun = Math.max(f.stun, lord(f) ? 0.4 : 1.5); } if (F.has('x_brusle') && v > 2.4 && (u.way += F.has('pytlak2') ? 0 : v * DT) > 1.3 && !F.has('pytlak2')) { u.way = 0; w.zone('led', g.x, g.y, 1, 2.6, 0, true); } if (u.mead > 0 && T % 30 === 0) grow(w, 1);
}
/** Thrown against a wall. */
export function cWall(w: World, f: Foe, v: number): void { if (v < 5.5 || f.slam! > w.tick || lord(f)) return; f.slam = w.tick + 36; w.say('e_narazil', f.x, f.y, f.size); w.hit(f, (12 + 2.4 * v) * w.s.burst, 'stena'); if (w.fl.has('meluzina5') && !f.dead) f.stun = Math.max(f.stun, 1.5); f.vx *= 0.2; f.vy *= 0.2; }
