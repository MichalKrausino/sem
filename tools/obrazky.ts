// Writes down what every picture in the interface is made of, so that Blender can paint it: node dist/obrazky.mjs > blender/obrazky.json
import { BASES } from '../src/sim/items.js';
import { FOES, MATS, REGIONS, type Mission } from '../src/sim/defs.js';
import { Portraits } from '../src/gfx/portrait.js';
import { thing, beast, emblem } from '../src/ui/pics.js';
interface B { k: string; m: ArrayLike<number>; o: Record<string, unknown> }
const names: string[] = [], id: Record<string, number> = {}, A = { part: (n: string): number => (id[n] ??= names.push(n) - 1), get shapes() { return names.map(name => ({ name })); } }, out: Record<string, { fit: number; bits: { k: string; m: number[]; o: unknown }[] }> = {};
const P = { A, take(key: string, bits: () => B[], _r?: unknown, fit = 1): string { const q = key.replace(/^(vec:.*):\d$/, '$1').replace(/:/g, '-'); if (!out[q]) out[q] = { fit, bits: bits().map(b => ({ k: b.k, m: [...Array.from(b.m)].map(v => +v.toFixed(5)), o: b.o })) }; return key; } } as unknown as Portraits;
for (const k in BASES) thing(P, k, 0); for (const k in FOES) beast(P, k); for (let r = 0; r < REGIONS.length; r++) for (const kind of (r === 7 ? ['propast'] : ['tezba', 'hnizda', 'obrana', 'lov', 'straz', 'vozik'])) emblem(P, { region: r, kind } as unknown as Mission); for (let i = 0; i < MATS.length; i++) Portraits.prototype.mat.call(P, i);
process.stdout.write(JSON.stringify(out));
