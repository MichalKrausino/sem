// How new powers look: souls, bones, waves, stars, coins, mirrors, traps, and the lamps of every region.
import { PI, TAU, clamp, lerp } from '../core/math.js';
import { ABYSS, MATS, MI } from '../sim/defs.js';
import type { Prop } from '../sim/cave.js';
import type { Ev, Shot, World, Zone } from '../sim/world.js';
import { mk, rx, ry, rz, sc, type Batch, type Put } from './batch.js';
import { rgb, type Fx, type RGB } from './fx.js';
import { ASH, COLD, FLAME, ICY, LIFE, QUICK, SUN, VENOM } from './fxkraje.js';

type Lit = (x: number, z: number, r: number, c: RGB, occ: boolean, h?: number) => void;
type Mark = (m: { x: number; z: number; rot: number; sx: number; sz: number; k: number; u: number; w: number; c: RGB; a: number }) => void;
const R = Math.random, rnd = (a: number, b: number): number => a + (b - a) * R(), max = Math.max, cos = Math.cos, sin = Math.sin;
const AQUA: RGB = [0.25, 0.95, 0.8], BONE: RGB = [0.85, 1, 0.55], BLOOD: RGB = [1, 0.16, 0.12], STAR: RGB = [0.62, 1, 0.3], DEEP: RGB = [0.68, 0.3, 1], COIN: RGB = [1, 0.78, 0.28], AMBER: RGB = [1, 0.62, 0.18], ROOT: RGB = [0.5, 0.85, 0.35], SILVER: RGB = [0.85, 0.92, 1];
const k3 = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];
/** Drops of something fly up and fall. */
const splash = (F: Fx, n: number, x: number, z: number, r: number, v: number, c: RGB): void => { for (let i = 0; i < n; i++) { const q = R() * TAU, d = Math.sqrt(R()) * r; F.p(1, x + cos(q) * d, 0.2, z + sin(q) * d, cos(q) * v * 0.5, rnd(0.5, 1) * v, sin(q) * v * 0.5, rnd(0.09, 0.18), 0.03, rnd(0.35, 0.75), c, 0.9, 13, 0.6); } };
const rise = (F: Fx, n: number, x: number, z: number, r: number, c: RGB, v = 3, s = 0.18): void => { for (let i = 0; i < n; i++) { const q = R() * TAU, d = rnd(0.3, 1) * r; F.p(0, x + cos(q) * d, rnd(0, 0.5), z + sin(q) * d, 0, rnd(0.4, 1) * v, 0, s, 0.02, rnd(0.5, 1.1), c, 1); } };
/** From one place to another in a small arc. */
const stream = (F: Fx, n: number, x: number, z: number, X: number, Z: number, c: RGB, s = 0.24, h = 0.7): void => { for (let i = 0; i < n; i++) { const u = (i + 1) / n; F.p(0, lerp(x, X, u) + rnd(-0.1, 0.1), 0.6 + sin(u * PI) * h, lerp(z, Z, u) + rnd(-0.1, 0.1), 0, 0.2, 0, s, 0.03, 0.16 + u * 0.34, c, 0.9); } };
const wave = (F: Fx, x: number, z: number, r: number, c: RGB, k = 1): void => { F.mark(3, x, z, r * 1.2, c, 0.42, { grow: 1, w: 0.3 }); F.mark(3, x, z, r * 0.85, c, 0.55, { grow: 1, w: 0.12 }); F.light(x, z, r * 1.7, k3(c, 1.8), 0.4); F.shake = max(F.shake, 0.3 * k); };
const seen = new Set<number>();
export const forget = (): void => seen.clear();

export function mocEvent(F: Fx, e: Ev, w: World): boolean {
  const { x, y: z } = e, a = e.a ?? 0, b = e.b ?? 0, s = e.s ?? '', an = e.c ?? 0, g = w.g, H = F.heart;
  switch (e.k) {
    case 'dusicka': stream(F, 7, x, z, g.x, g.y, AQUA, 0.22); break;
    case 'duseven': F.light(x, z, 11, k3(AQUA, 2.2), 0.5); rise(F, 18, x, z, 1.2, AQUA, 4); F.mark(3, x, z, 3.4, AQUA, 0.4, { grow: 1, w: 0.16 }); break;
    case 'vlna_': wave(F, x, z, a, AQUA, 1.3); for (let i = 0; i < 40; i++) { const q = (i / 40) * TAU, v = a * 2.6; F.p(3, x + cos(q) * 0.6, 0.5, z + sin(q) * 0.6, cos(q) * v, 0.6, sin(q) * v, 0.45, 1.1, 0.42, AQUA, 0.5, 0, 2.4); } splash(F, 40, x, z, a * 0.7, 6, [0.6, 1, 0.95]); break;
    case 'vlnka': case 'povoden': { const big = e.k === 'povoden'; F.light(x + cos(an), z + sin(an), big ? 10 : 5, k3(AQUA, big ? 2.2 : 1.2), 0.3); splash(F, big ? 26 : 9, x + cos(an) * 1.2, z + sin(an) * 1.2, 0.9, big ? 7 : 4.5, [0.6, 1, 0.95]); if (big) F.shake = max(F.shake, 0.35); break; }
    case 'salvam': F.light(x, z, 9, [3, 1.8, 0.8], 0.2); for (let i = 0; i < 12; i++) { const q = R() * TAU; F.p(2, x + cos(q) * 0.7, rnd(0.6, 1.2), z + sin(q) * 0.7, cos(q) * 3, rnd(0.2, 0.9), sin(q) * 3, 0.4, 1.3, rnd(0.6, 1.1), [0.32, 0.3, 0.28], 0.4, -0.2, 3); } F.shake = max(F.shake, 0.25); break;
    case 'mvystrel': case 'pstrel': { const own = e.k === 'mvystrel', X = x + cos(an) * (own ? 0.95 : 0.6), Z = z + sin(an) * (own ? 0.95 : 0.6), c: RGB = s === 'bludicka' ? LIFE : s === 'vez' ? H : [1, 0.82, 0.5]; F.light(X, Z, own ? 5.5 : 3.6, k3(c, own ? 2.6 : 1.7), 0.13); F.p(4, X, s === 'vez' ? 1.5 : 0.85, Z, 0, 0, 0, own ? 1.2 : 0.7, 0.2, 0.12, c, 1.1); if (s !== 'bludicka' && s !== 'vez') for (let i = 0; i < 2; i++) F.p(2, X, 0.8, Z, cos(an) * 2, 0.5, sin(an) * 2, 0.24, 0.8, 0.7, [0.3, 0.28, 0.26], 0.35, -0.2, 2.6); break; }
    case 'mincedest': F.light(x, z, 9, k3(COIN, 2.2), 0.4); F.sparks(24, x, 1.2, z, 9, COIN, 0.15, 0, 0, 0.6); break;
    case 'zlatak': F.chip('mc_mince', 1, x, 0.9, z, 3.4, 0.5, { tint: 0xffd060, own: true, metal: 1, rough: 0.25 }, 1.6); F.sparks(4, x, 0.9, z, 4, COIN, 0.1); break; case 'zlatokonec': F.sparks(6, x, 1.4, z, 3, COIN, 0.08); break;
    case 'zlatorozb': F.chip('nuget', 8, x, 0.7, z, 4.6, 0.22, { tint: 0xffc53d, own: true, metal: 1, rough: 0.22 }); F.sparks(16, x, 0.8, z, 7, COIN, 0.14); F.light(x, z, 6, k3(COIN, 1.8), 0.4); break;
    case 'sopka': F.light(x, z, 14, [4, 1.7, 0.5], 0.7); F.sparks(46, x, 0.3, z, 12, FLAME, 0.18, 0, 0, 0.9); F.chip('kus3', 12, x, 0.2, z, 8, 0.2, { tint: 0x4a2c20, glow: 0xff6a20, crack: 1, own: true, rough: 0.9 }, 1.5); F.shake = max(F.shake, 0.6); break;
    case 'naloz': F.grow('naloz', x, z, a + 0.06, 1.15); break; case 'sykot': F.sparks(10, x, 0.8, z, 4, FLAME, 0.1); F.light(x, z, 5, [2.4, 1.2, 0.4], 0.3); break;
    case 'praskla': if (s === 'kost') { F.grow('hrot', x, z, 0.7, 0.8 * a + rnd(0, 0.2)); F.dust(4, x, z, 0.3, 2.4, 0.45, 0.5); } else { F.mark(5, x, z, a * 1.2, FLAME, 6, { w: 1.8 }); F.chip('kus1', 4, x, 0.1, z, 5.4, 0.2, { tint: 0x8c8378 }, 1.3); F.dust(5, x, z, 0.4, 3, 0.5, 0.6); F.light(x, z, 3.4, [1.6, 0.7, 0.25], 0.22); } F.shake = max(F.shake, 0.14); break;
    case 'odrazb': for (let i = 0; i < 12; i++) { const q = an + rnd(-0.9, 0.9), r = rnd(0.9, 2.2); F.p(1, x + cos(q) * r, rnd(0.6, 1.4), z + sin(q) * r, cos(q) * 6, 0, sin(q) * 6, 0.18, 0.04, rnd(0.12, 0.26), SILVER, 1, 0, 3); } F.light(x + cos(an) * 1.5, z + sin(an) * 1.5, 4, k3(SILVER, 1.1), 0.18); break;
    case 'odrazpryc': F.chip('tr_strep', 9, x, 1, z, 5, 0.3, { tint: 0xe8f0ff, own: true, metal: 1, rough: 0.05 }); F.sparks(8, x, 1, z, 5, SILVER, 0.1); break;
    case 'skokv': { const n = 9; for (let i = 0; i < n; i++) { const u = i / n, X = lerp(x, a, u), Z = lerp(z, b, u); F.p(1, X, rnd(0.4, 1.4), Z, (a - x) * 5, 0, (b - z) * 5, 0.34, 0.06, 0.1 + u * 0.16, i & 1 ? H : [1, 0.9, 0.8], 0.9, 0, 6); } F.dust(3, x, z, 0.3, 2, 0.4, 0.5); break; }
    case 'honkonec': F.mark(3, x, z, 2.4, H, 0.35, { grow: 1, w: 0.2 }); break;
    case 'meteor': { F.mark(0, x, z, b, STAR, a, { u: 0.02, a: 0.55 }); const t = max(0.15, a), h0 = 15, k = F.A.part('meteorit'), m = mk(x + 3.4, h0, z - 2.2); sc(m, clamp(b * 0.42, 0.45, 1.5)); if (k >= 0) F.ds.push({ k, m: Float32Array.from(m), vx: -3.4 / t, vy: (0.3 - h0 + 8.5 * t * t) / t, vz: 2.2 / t, ax: 5, ay: 3, az: 4, t: 0, life: t, o: { glow: 0x9dff4a, crack: 1 }, r: -0.5 }); for (let i = 0; i < 12; i++) { const u = i / 12; F.p(1, x + 3.4 * (1 - u), h0 * (1 - u) + 0.3, z - 2.2 * (1 - u), (-3.4 / t) * 0.8, (-h0 / t) * 0.8, (2.2 / t) * 0.8, 0.4, 0.1, t * (0.25 + 0.75 * u), STAR, 0.32 + 0.5 * u, 0, 0); } break; }
    case 'meteorbum': F.light(x, z, a * 4, k3(STAR, 3), 0.42); F.p(0, x, 0.7, z, 0, 0, 0, a * 1.4, a * 0.4, 0.24, STAR, 1.2); F.mark(5, x, z, a * 0.95, STAR, 8, { w: 2.2 }); F.sparks(16, x, 0.5, z, 10, STAR, 0.16); F.chip('kus1', a > 2.6 ? 16 : 6, x, 0.3, z, 6.6, 0.24, { tint: 0x3a3c44, glow: 0x9dff4a, crack: 1, own: true, rough: 0.9 }, 1.3); F.chip('drahokam', a > 2.6 ? 8 : 2, x, 0.3, z, 6, 0.14, { tint: 0x8fe04e, glow: 0x9dff4a, own: true, rough: 0.1 }, 1.3); F.dust(10, x, z, 0.5, a * 2.4, 0.5, 0.8); F.shake = max(F.shake, 0.16 + a * 0.11); if (a > 2.6) { F.flash = [0.6, 1, 0.4, 0.3]; F.stop = max(F.stop, 0.07); } break;
    case 'konecsveta': F.flash = [0.5, 1, 0.35, 0.45]; F.shake = 0.7; F.light(x, z, 16, k3(STAR, 2), 1); break;
    case 'roste': rise(F, 22, x, z, 1.1, DEEP, 3.4, 0.22); F.mark(3, x, z, 2.6, DEEP, 0.6, { grow: 1, w: 0.18 }); F.light(x, z, 7, k3(DEEP, 1.8), 0.5); break;
    case 'krevel': case 'vypil': stream(F, 8, x, z, g.x, g.y, BLOOD, 0.24); rise(F, 8, g.x, g.y, 0.8, BLOOD, 2.6); break;
    case 'kura': case 'pevnost': F.chip('kus3', 9, x, 1.1, z, 4.6, 0.17, { tint: 0x8a8076 }); F.mark(3, x, z, 1.9, [0.9, 0.8, 0.65], 0.35, { grow: 1, w: 0.25 }); F.light(x, z, 5, [1.4, 1.1, 0.7], 0.3); F.shake = max(F.shake, 0.14); break;
    case 'trny': for (let i = 0; i < 9; i++) { const q = (i / 9) * TAU + R(), r = rnd(0.6, 1.1); F.grow('kr_osten', x + cos(q) * r, z + sin(q) * r, 0.5, 0.42); } F.sparks(8, x, 0.7, z, 6, ROOT, 0.12); break;
    case 'roztekl': F.chip('kp_telo', 10, x, 0.9, z, 5, 0.26, { own: true, metal: 1, rough: 0.05, tint: 0xd4e0f0 }); F.sparks(14, x, 0.9, z, 7, QUICK, 0.12); F.light(x, z, 6, k3(QUICK, 1.6), 0.4); break;
    case 'stitdruh': stream(F, 6, x, z, a, b, [0.9, 0.9, 1]); F.p(4, a, 1, b, 0, 0, 0, 1.7, 0.3, 0.2, [0.9, 0.95, 1], 1.1); F.sparks(12, a, 1, b, 7, SILVER, 0.13); break;
    case 'stoji': F.mark(3, x, z, 2.4, SUN, 0.5, { grow: 1, w: 0.12 }); rise(F, 12, x, z, 1, SUN, 2.4); break; case 'nabitypoutnik': rise(F, 12, x, z, 0.8, [0.7, 0.9, 1], 3.6); F.light(x, z, 4, [0.8, 1.2, 1.9], 0.3); break;
    case 'dozvuk': case 'pamet': case 'zadarmo': F.p(0, x, 1.3, z, 0, 0, 0, 1.5, 2.6, 0.28, e.k === 'zadarmo' ? QUICK : H, 0.8); rise(F, 8, x, z, 0.7, e.k === 'zadarmo' ? QUICK : H, 3); break;
    case 'bubnuje': for (let i = 0; i < 3; i++) F.mark(3, x, z, 3.2 + i * 1.6, [1, 0.6, 0.28], 0.4 + i * 0.14, { grow: 1, w: 0.07 }); F.light(x, z, 7, [2, 1.1, 0.5], 0.35); break;
    case 'salamandr': wave(F, x, z, a, FLAME, 0.8); for (let i = 0; i < 34; i++) { const q = (i / 34) * TAU, v = a * 2.7; F.p(5, x + cos(q) * 0.5, 0.4, z + sin(q) * 0.5, cos(q) * v, 0.5, sin(q) * v, 0.5, 0.2, 0.42, FLAME, 0.8, 0, 2.2); } break;
    case 'magnet': for (let i = 0; i < 54; i++) { const q = R() * TAU, r = rnd(0.4, 1) * a, v = r * 2.6; F.p(1, x + cos(q) * r, rnd(0.2, 1.4), z + sin(q) * r, -cos(q) * v, 0, -sin(q) * v, 0.18, 0.04, rnd(0.26, 0.4), i % 3 ? COLD : [1, 0.5, 0.4], 0.95, 0, 0); } for (let i = 0; i < 2; i++) F.mark(3, x, z, a * (0.9 - i * 0.35), COLD, 0.4, { w: 0.06 }); F.light(x, z, 10, k3(COLD, 1.6), 0.4); break;
    case 'koreny': wave(F, x, z, a, ROOT, 0.8); for (let i = 0; i < 16; i++) { const q = R() * TAU, r = Math.sqrt(R()) * a; F.grow('kr_osten', x + cos(q) * r, z + sin(q) * r, rnd(1.6, 3), rnd(0.35, 0.6)); } break;
    case 'koren_': F.grow('kr_osten', x + rnd(-0.2, 0.2), z + rnd(-0.2, 0.2), 1.3, 0.5); break;
    case 'lepi': F.sparks(4, x, 0.8, z, 3, AMBER, 0.12); F.p(0, x, 0.8, z, 0, 0, 0, 0.6, 0.9, 0.7, AMBER, 0.7); break;
    case 'jicen': for (let i = 0; i < 46; i++) { const q = an + rnd(-0.75, 0.75), r = rnd(0.35, 1) * a, v = r * 2.2; F.p(1, x + cos(q) * r, rnd(0.2, 1.5), z + sin(q) * r, -cos(q) * v, 0, -sin(q) * v, 0.2, 0.05, rnd(0.3, 0.48), DEEP, 0.95, 0, 0); } F.mark(1, x, z, a, DEEP, 0.5, { rot: an, w: 0.75, u: 1, a: 0.8 }); F.light(x, z, 9, k3(DEEP, 1.8), 0.5); break;
    case 'sklapl': for (let j = -1; j < 2; j += 2) for (let i = 0; i < 9; i++) { const q = an + (i / 8 - 0.5) * 1.6, r = 1.9; F.p(1, x + cos(q) * r, j > 0 ? 2.1 : 0.1, z + sin(q) * r, 0, -j * 9, 0, 0.3, 0.06, 0.15, [1, 0.9, 1], 1, 0, 0); } F.shake = max(F.shake, 0.4); F.light(x + cos(an) * 1.5, z + sin(an) * 1.5, 6, k3(DEEP, 2), 0.25); break;
    case 'promena': wave(F, x, z, a, COIN, 1.1); for (let i = 0; i < 50; i++) { const q = R() * TAU, r = Math.sqrt(R()) * a; F.p(0, x + cos(q) * r, rnd(0.1, 1.6), z + sin(q) * r, 0, rnd(0.2, 1), 0, rnd(0.1, 0.2), 0.02, rnd(0.6, 1.4), COIN, 0.95); } F.flash = [1, 0.8, 0.35, 0.3]; break;
    case 'pramen': splash(F, 34, x, z, 0.8, 8, [0.6, 1, 0.95]); F.light(x, z, 9, k3(AQUA, 1.8), 0.5); break; case 'nabral': stream(F, 6, x, z, g.x, g.y, AQUA, 0.2, 0.9); break;
    case 'slehla': if (s === 'mandragora') for (let i = 0; i < 14; i++) { const q = R() * TAU, r = rnd(0.8, a); F.p(1, x + cos(q) * r, rnd(0.2, 0.9), z + sin(q) * r, -sin(q) * 11, 0, cos(q) * 11, 0.2, 0.04, rnd(0.14, 0.26), ROOT, 0.9, 0, 3); } break;
    case 'kocour': F.dust(3, x, z, 0.2, 1.6, 0.35, 0.35); F.sparks(4, x, 0.6, z, 4, [1, 0.95, 0.8], 0.1); break;
    case 'oznacil': F.mark(3, x, z, 1.8, [0.75, 0.55, 1], 0.6, { w: 0.14, grow: 1 }); F.p(0, x, 1.8, z, 0, 0, 0, 1.2, 0.3, 0.4, [0.75, 0.55, 1], 0.9); break;
    case 'rozpadm': F.light(x, z, 8, k3(H, 1.8), 0.35); F.mark(3, x, z, 2.9, H, 0.36, { grow: 1, w: 0.2 }); F.chip('hrouda', 9, x, 0.7, z, 7, 0.22, { tint: 0xb39a7e, glow: 0xff7a30, crack: 1, own: true, rough: 0.9 }); F.dust(8, x, z, 0.4, 5, 0.45, 0.6); break;
    case 'trofej': { const M = MATS[a], c = rgb(M?.glow ?? 0xffc080); rise(F, 16, x, z, 0.8, c, 4.4, 0.2); F.light(x, z, 7, k3(c, 1.8), 0.5); break; }
    case 'klecpryc': F.chip('cihla', 10, x, 0.7, z, 5, 0.22, { tint: 0x6a6258, own: true, metal: 1, rough: 0.5 }); F.sparks(24, x, 0.9, z, 8, COIN, 0.14); F.light(x, z, 9, [2.6, 1.9, 0.8], 0.8); F.shake = max(F.shake, 0.25); break;
    case 'obetoval': F.light(x, z, 13, [2.6, 0.7, 2.2], 1); rise(F, 40, x, z, 0.8, [1, 0.35, 0.8], 7, 0.24); stream(F, 16, g.x, g.y, x, z, H, 0.32, 1.1); F.flash = [0.7, 0.15, 0.6, 0.5]; F.shake = 0.5; F.stop = max(F.stop, 0.12); break;
    case 'udalost': rise(F, 20, x, z, 0.6, COIN, 5); F.light(x, z, 7, k3(COIN, 1.8), 0.7); break; case 'kolej': F.dust(1, x + rnd(-0.4, 0.4), z + rnd(-0.4, 0.4), 0.1, 0.6, 0.3, 0.3); if (R() < 0.4) F.sparks(2, x + rnd(-0.4, 0.4), 0.1, z + rnd(-0.4, 0.4), 3, FLAME, 0.08); break;
    case 'tristi': F.chip('krystal', 5, x, 0.6, z, 5, 0.2, { tint: 0xbfe8ff, glow: 0x8fdcff, own: true, rough: 0.1 }); F.sparks(8, x, 0.7, z, 6, ICY, 0.12); F.light(x, z, 4, k3(ICY, 1), 0.25); break;
    default: return false;
  }
  return true;
}
/** What he and his people shoot. */
export function mocShot(F: Fx, s: Shot, x: number, y: number, z: number, B: Batch, L: Lit, tick: boolean): boolean {
  const put = (n: string, k: number, o: Put, spin = 0): void => { const m = mk(x, y, z); ry(m, PI / 2 - s.a); if (spin) rx(m, s.t * spin); sc(m, k); B.put(F.A.part(n), m, o); };
  switch (s.k) {
    case 'broky': F.one(0, x, y, z, 0.28, SUN, 1); F.one(0, x - cos(s.a) * 0.25, y, z - sin(s.a) * 0.25, 0.2, FLAME, 0.7); return true;
    case 'kule': case 'kulka': { const c = s.k === 'kule' ? SUN : ([1, 0.85, 0.6] as RGB); for (let i = 0; i < 5; i++) F.one(0, x - cos(s.a) * i * 0.22, y, z - sin(s.a) * i * 0.22, 0.27 - i * 0.035, c, 0.9 - i * 0.14); L(x, z, 2.2, k3(c, 0.7), false); return true; }
    case 'cepel': case 'kamenc': { const st = s.k === 'kamenc', m = mk(x, 0.8, z); ry(m, s.a); rz(m, 0.12); sc(m, st ? 0.95 : 1.15); B.put(F.A.part('cepel'), m, st ? { tint: 0x9a948c, glow: 0xff8a40, crack: 0.6, own: true, rough: 0.85 } : { tint: 0xf2f6ff, own: true, metal: 1, rough: 0.05, glow: 0xffffff, crack: 0.3 }); for (let i = 0; i < 2; i++) { const q = s.a + i * PI; F.one(0, x + cos(q) * 0.55, 0.8, z + sin(q) * 0.55, 0.3, st ? FLAME : SILVER, 0.6); } L(x, z, 2.6, k3(st ? FLAME : SILVER, 0.5), false); if (tick) F.p(0, x + rnd(-0.3, 0.3), 0.8, z + rnd(-0.3, 0.3), 0, 0, 0, 0.22, 0.02, 0.26, st ? FLAME : SILVER, 0.6); return true; }
    case 'vlna': case 'vlnav': { const big = s.k === 'vlnav', n = big ? 13 : 8, px = -sin(s.a), pz = cos(s.a), h = big ? 1.1 : 0.6; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, X = x + px * u * s.r - cos(s.a) * u * u * s.r * 0.4, Z = z + pz * u * s.r - sin(s.a) * u * u * s.r * 0.4, e = 1 - u * u * 0.6; F.one(3, X, h * 0.45 * e, Z, (big ? 1.5 : 0.95) * e, AQUA, 0.62); F.one(0, X, h * e, Z, (big ? 0.6 : 0.4) * e, [0.75, 1, 0.96], 0.75); if (tick && R() < 0.5) F.p(1, X, h * e, Z, s.vx * 0.3 + rnd(-1, 1), rnd(1, 3.4), s.vy * 0.3 + rnd(-1, 1), 0.12, 0.03, 0.4, [0.7, 1, 0.96], 0.9, 12, 0.5); } L(x, z, s.r * 2.6, k3(AQUA, big ? 1.1 : 0.7), false); return true; }
    case 'dusicka': case 'svetylko': { const c = s.heal ? BONE : s.k === 'svetylko' ? LIFE : AQUA; F.one(0, x, 0.9, z, 0.62, c, 0.8); F.one(0, x, 0.95, z, 0.26, [1, 1, 1], 1); L(x, z, 2.4, k3(c, 0.7), false); F.p(0, x, 0.88, z, 0, 0.1, 0, 0.34, 0.03, 0.3, c, 0.5); return true; }
    case 'mincka': { const m = mk(x, 0.85, z); ry(m, s.t * 15); sc(m, 1.1); B.put(F.A.part('mc_mince'), m, { tint: 0xffd060, own: true, metal: 1, rough: 0.22 }); F.one(0, x, 0.85, z, 0.5, COIN, 0.55); L(x, z, 2, k3(COIN, 0.6), false); if (tick) F.p(0, x, 0.85, z, 0, 0, 0, 0.2, 0.02, 0.25, COIN, 0.7); return true; }
    case 'strep': put('tr_strep', 0.42, { tint: 0x9fe06a, glow: 0x9dff4a, own: true, rough: 0.1, metal: 0.3 }, 18); F.one(0, x, y, z, 0.3, STAR, 0.45); return true;
    case 'led': put('krystal', 0.36, { tint: 0xbfe8ff, glow: 0x8fdcff, own: true, rough: 0.1 }, 14); F.one(0, x, y, z, 0.34, ICY, 0.5); return true;
  }
  return false;
}
export function mocZone(F: Fx, z: Zone, _B: Batch, L: Lit, M: Mark, tick: boolean): boolean {
  const u = clamp(z.t / z.t0, 0, 1), first = !seen.has(z.id), spot = (k: number, c: RGB, a = 0.9): void => M({ x: z.x, z: z.y, rot: 0, sx: z.r * 1.15, sz: z.r * 1.15, k, u: min(1, u * 4), w: 0, c, a }); if (first) { seen.add(z.id); if (seen.size > 900) seen.clear(); }
  switch (z.k) {
    case 'led': spot(7, [0.55, 0.85, 1], 0.75); if (first) { for (let i = 0; i < z.r * 2.4; i++) { const q = R() * TAU, r = rnd(0.5, 1) * z.r; F.grow('krystal', z.x + cos(q) * r, z.y + sin(q) * r, z.t0 * rnd(0.8, 1), rnd(0.18, 0.36), { tint: 0xbfe8ff, glow: 0x8fdcff, own: true, rough: 0.1 }); } } L(z.x, z.y, z.r * 1.7, [0.2, 0.42, 0.66], false); if (tick && R() < 0.4) F.p(0, z.x + rnd(-1, 1) * z.r, 0.15, z.y + rnd(-1, 1) * z.r, 0, rnd(0.2, 0.6), 0, 0.12, 0.02, 1, ICY, 0.8); return true;
    case 'ruce': if (first) for (let i = 0; i < 3; i++) { const q = R() * TAU, r = rnd(0.1, 0.8) * z.r; F.grow('ruka', z.x + cos(q) * r, z.y + sin(q) * r, z.t0 * rnd(0.85, 1), rnd(0.6, 0.9), { glow: 0xdcff8a }); } spot(5, [0.6, 0.8, 0.3], 0.6); return true;
    case 'lava': spot(4, [1, 0.36, 0.08], 1.25); L(z.x, z.y, z.r * 2.6, [1.5, 0.55, 0.14], false); if (tick) { const q = R() * TAU, r = Math.sqrt(R()) * z.r; F.p(5, z.x + cos(q) * r, 0.3, z.y + sin(q) * r, 0, 1.1, 0, 0.46, 0.1, 0.4, FLAME, 0.8); if (R() < 0.3) F.p(1, z.x + cos(q) * r, 0.2, z.y + sin(q) * r, rnd(-1, 1), rnd(2, 5), rnd(-1, 1), 0.13, 0.03, 0.7, FLAME, 1, 11, 0.4); } return true;
    case 'koreny': M({ x: z.x, z: z.y, rot: 0, sx: z.r, sz: z.r, k: 8, u: 1, w: 0, c: ROOT, a: 0.35 * min(1, u * 4) }); return true;
    case 'pramen': spot(7, AQUA, 0.95); L(z.x, z.y, z.r * 2.4, [0.3, 1.1, 0.95], false); if (tick) for (let i = 0; i < 2; i++) { const q = R() * TAU, r = Math.sqrt(R()) * z.r * 0.8; F.p(0, z.x + cos(q) * r, 0.05, z.y + sin(q) * r, 0, rnd(1.2, 3), 0, 0.15, 0.02, 0.9, AQUA, 0.95); } return true;
    case 'jed': if (!z.mine) return false; spot(7, VENOM, 0.8); L(z.x, z.y, z.r * 1.9, [0.3, 0.7, 0.16], false); if (tick) { const q = R() * TAU, r = Math.sqrt(R()) * z.r; F.p(2, z.x + cos(q) * r, 0.3, z.y + sin(q) * r, rnd(-0.2, 0.2), 0.5, rnd(-0.2, 0.2), 0.45, 1.2, 1.2, [0.09, 0.2, 0.04], 0.4, -0.1, 1); } return true;
  }
  return false;
}
const min = Math.min;
/** Whatever circles around him, clings to enemies, or shows how far something has got. */
export function mocAura(F: Fx, w: World, gx: number, gz: number, al: number, B: Batch, L: Lit, M: Mark, tick: boolean): void {
  const T = F.T, g = w.g, m = w.m, H = F.heart, on = g.st === 'cely' || g.st === 'holy'; if (w.phase === 'dilna') return;
  for (let i = 0; i < m.souls; i++) { const q = T * 1.7 + (i / m.souls) * TAU, r = 1.25 + 0.14 * sin(T * 3 + i * 2), y = 0.9 + 0.35 * sin(T * 2.2 + i * 1.3), X = gx + cos(q) * r, Z = gz + sin(q) * r; F.one(0, X, y, Z, 0.36, AQUA, 0.8); F.one(0, X, y, Z, 0.15, [1, 1, 1], 0.9); } if (m.souls) L(gx, gz, 3 + m.souls * 0.12, k3(AQUA, 0.25 + 0.03 * m.souls), false);
  for (let i = 0; i < m.gold; i++) { const q = -T * 1.4 + (i / m.gold) * TAU, e = mk(gx + cos(q) * 1.02, 1.55 + 0.1 * sin(T * 4 + i), gz + sin(q) * 1.02); ry(e, T * 5 + i); sc(e, 0.55 * clamp(m.goldT * 2, 0, 1)); B.put(F.A.part('mc_mince'), e, { tint: 0xffd060, own: true, metal: 1, rough: 0.22 }); }
  if (on) {
    if (m.still > 1) { M({ x: gx, z: gz, rot: T * 0.4, sx: 2.1, sz: 2.1, k: 8, u: 1, w: 0, c: SUN, a: 0.9 }); if (tick) F.p(0, gx + rnd(-1, 1), 0.05, gz + rnd(-1, 1), 0, 1.6, 0, 0.14, 0.02, 0.8, SUN, 0.8); } if (m.run >= 7 && tick) F.p(1, gx + rnd(-0.5, 0.5), rnd(0.5, 1.6), gz + rnd(-0.5, 0.5), rnd(-5, 5), rnd(-3, 3), rnd(-5, 5), 0.16, 0.03, 0.12, [0.7, 0.9, 1], 1); if (m.drum > 0 && tick) F.p(0, gx + rnd(-0.6, 0.6), rnd(0.2, 1.5), gz + rnd(-0.6, 0.6), 0, 1.2, 0, 0.18, 0.02, 0.5, [1, 0.6, 0.28], 0.9); if (m.decree > 0) { M({ x: gx, z: gz, rot: 0, sx: 1.7, sz: 1.7, k: 8, u: 1, w: 0, c: [1, 0.35, 0.6], a: 0.9 * clamp(m.decree, 0, 1) }); if (tick) F.p(0, gx + rnd(-0.6, 0.6), rnd(0.2, 1.8), gz + rnd(-0.6, 0.6), 0, 0.9, 0, 0.18, 0.02, 0.6, [1, 0.5, 0.7], 0.9); }
    if (m.thorn > 0) for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU + 0.4, e = mk(gx + cos(q) * 0.62, 0.75 + 0.28 * (i % 3), gz + sin(q) * 0.62); ry(e, PI / 2 - q); rx(e, 1.25); sc(e, 0.62 * clamp(m.thorn * 3, 0, 1)); B.put(F.A.part('kr_osten'), e, {}); } if (m.fireRun > 0 && tick) for (let i = 0; i < 2; i++) F.p(5, gx + rnd(-0.5, 0.5), rnd(0.3, 1.6), gz + rnd(-0.4, 0.4), 0, 1.3, 0, 0.46, 0.08, 0.34, FLAME, 0.75); if ((m.mom > 0 || m.heat > 6) && tick && R() < 0.6) F.p(1, gx + rnd(-0.6, 0.6), rnd(0.4, 1.6), gz + rnd(-0.6, 0.6), 0, 3, 0, 0.12, 0.03, 0.24, H, 0.9); if (m.free > 0) M({ x: gx, z: gz, rot: 0, sx: 1.5, sz: 1.5, k: 3, u: 1, w: 0.12, c: QUICK, a: 0.8 }); if (m.echo > 0 && tick && R() < 0.4) F.p(0, gx + rnd(-0.7, 0.7), rnd(0.4, 1.8), gz + rnd(-0.5, 0.5), 0, 0.5, 0, 0.15, 0.02, 0.7, H, 0.8);
  }
  if (g.hold > 1.5 && g.st === 'rozpad') { M({ x: gx, z: gz, rot: 0, sx: 2.6, sz: 2.6, k: 3, u: 1, w: 0.4, c: H, a: 0.5 }); if (tick) F.dust(2, gx, gz, 1.6, 2.4, 0.35, 0.6); }
  for (const f of w.foes) { if (f.dead || f.under || Math.abs(f.x - F.cam[0]) > 15) continue; const x = lerp(f.px, f.x, al), z = lerp(f.py, f.y, al), h = f.d.h * f.size; if (f.bleed > 0 && tick && R() < 0.35) F.p(1, x + rnd(-0.2, 0.2), h * 0.6, z + rnd(-0.2, 0.2), rnd(-1, 1), rnd(0.5, 1.6), rnd(-1, 1), 0.11, 0.05, 0.4, BLOOD, 1, 12, 0.5); if (f.mark > w.tick) { const y = h + 0.5 + 0.08 * sin(T * 4); F.one(0, x, y, z, 0.5, [0.75, 0.5, 1], 0.9); F.one(0, x, y, z, 0.2, [1, 1, 1], 1); M({ x, z, rot: -T, sx: f.r * f.size * 2.1, sz: f.r * f.size * 2.1, k: 8, u: 1, w: 0, c: [0.75, 0.5, 1], a: 0.8 }); } if (f.stick > 0) { for (let i = 0; i < min(4, f.stick); i++) { const q = i * 1.7 + f.id; F.one(0, x + cos(q) * f.r * 0.8, h * (0.4 + 0.15 * i), z + sin(q) * f.r * 0.8, 0.34 + 0.08 * sin(T * 30), AMBER, 0.95); } } if (f.k === 'skritek') { L(x, z, 4.6, k3(COIN, 1.2), false); if (tick) F.p(0, x + rnd(-0.3, 0.3), rnd(0.3, 1.2), z + rnd(-0.3, 0.3), 0, rnd(0.2, 1), 0, 0.16, 0.02, 0.7, COIN, 1); } }
  if (w.use) { const u = w.use; M({ x: u.x, z: u.y, rot: 0, sx: 2, sz: 2, k: 0, u: clamp(u.u, 0, 1), w: 0.1, c: u.k === 'studna' ? AQUA : [1, 0.35, 0.8], a: 0.8 }); }
  if (w.cart && w.goal.k === 'vozik' && w.phase === 'boj') { const c = w.cart, near = Math.hypot(gx - c.x, gz - c.y) < 4.4; M({ x: c.x, z: c.y, rot: 0, sx: 4.4, sz: 4.4, k: 8, u: 1, w: 0, c: near ? H : [0.8, 0.35, 0.3], a: near ? 0.35 : 0.65 }); const P = w.path, k = Math.round((w.goal.have / 100) * (P.length - 1)); for (let i = k + 6; i < P.length; i += 5) M({ x: P[i][0], z: P[i][1], rot: 0, sx: 0.2, sz: 0.2, k: 6, u: 1, w: 0, c: H, a: 0.85 }); const e = P[P.length - 1]; if (e) M({ x: e[0], z: e[1], rot: T * 0.3, sx: 1.5, sz: 1.5, k: 8, u: 1, w: 0, c: [0.6, 1, 0.75], a: 0.9 }); }
}
/** Light of things that stand around: every region has its own. */
export function propLight(F: Fx, p: Prop, w: World, L: Lit, tick: boolean): void {
  const T = F.T, f = 0.88 + 0.12 * sin(T * 9 + p.id) * sin(T * 6.1 + p.id * 2), slow = 0.8 + 0.2 * sin(T * 1.3 + p.id), dust = (c: RGB, h = 0.6, v = 0.6, r = 0.5, n = 0.2): void => { if (tick && R() < n) F.p(0, p.x + rnd(-r, r), h * R(), p.y + rnd(-r, r), 0, rnd(0.3, 1) * v, 0, 0.13, 0.02, 1.4, c, 0.85); };
  switch (p.k) {
    case 'krystal_k': L(p.x, p.y, 6, [0.42 * slow, 0.78 * slow, 1.5 * slow], true, 0.8); dust([0.6, 0.85, 1]); break;
    case 'krystal_j': L(p.x, p.y, 5.6, [0.95 * slow, 0.42 * slow, 1.55 * slow], true, 0.8); dust([0.8, 0.55, 1]); break;
    case 'vltavin_l': L(p.x, p.y, 5.8, [0.5 * slow, 1.35 * slow, 0.34 * slow], true, 0.8); dust(STAR, 0.8, 0.9); break;
    case 'houby': L(p.x, p.y, 5, [0.32 * slow, 1.15 * slow, 0.62 * slow], true, 0.5); dust([0.5, 1, 0.65], 0.7, 0.5, 0.8, 0.35); break;
    case 'lucerna': L(p.x, p.y, 5.8, [1.4 * f, 0.8 * f, 0.32 * f], true, 1); break;
    case 'ohniste': L(p.x, p.y, 7.2, [1.9 * f, 0.92 * f, 0.3 * f], true, 1.1); if (tick) { F.p(5, p.x + rnd(-0.22, 0.22), 0.9, p.y + rnd(-0.2, 0.2), 0, 1.1, 0, 0.55 * f, 0.14, 0.42, FLAME, 0.8); if (R() < 0.2) F.p(0, p.x, 1.1, p.y, rnd(-0.4, 0.4), rnd(1, 2.4), rnd(-0.4, 0.4), 0.07, 0.01, 1.2, FLAME, 1, -0.6, 0.6); } break;
    case 'vltavin_k': case 'meteorit': L(p.x, p.y, 2.8, [0.2 * slow, 0.6 * slow, 0.12], false); break;
    case 'sud_t': L(p.x, p.y, 2.6, [0.9 * f, 0.4 * f, 0.12], false); if (tick) { const c = cos(p.a), s = sin(p.a), X = p.x + (0.17 * c + 0.04 * s) * p.s, Z = p.y + (0.04 * c - 0.17 * s) * p.s; F.one(0, X, 0.96, Z, 0.2, FLAME, 1); if (R() < 0.4) F.p(1, X, 0.98, Z, rnd(-1.5, 1.5), rnd(1, 2.4), rnd(-1.5, 1.5), 0.07, 0.02, 0.25, FLAME, 1, 8, 1); } break;
    case 'klec': L(p.x, p.y, 4.6, [1.1 * f, 0.8 * f, 0.34], false); dust(COIN, 1.4, 0.8, 0.6, 0.3); break;
    case 'oltar': if (p.left! > 0) { L(p.x, p.y, 5.4, [1.2 * slow, 0.32 * slow, 1.0 * slow], false); dust([1, 0.4, 0.85], 0.4, 1.8, 0.4, 0.5); } break;
    case 'studna': if (p.left! > 0) { L(p.x, p.y, 5, [0.25 * slow, 1.1 * slow, 0.85 * slow], false); dust(AQUA, 0.5, 1, 0.5, 0.4); } break;
    case 'vuz': { const c = F.heart, X = p.x + cos(p.a) * 0.75, Z = p.y + sin(p.a) * 0.75; L(X, Z, 5.6, [c[0] * 1.2 * f, c[1] * 1.2 * f, c[2] * 1.2 * f], false); if (tick) F.one(0, p.x + cos(p.a) * 0.66, 1.02, p.y + sin(p.a) * 0.66, 0.5, c, 0.7); break; }
  } void w; void ABYSS; void ASH; void MI;
}
