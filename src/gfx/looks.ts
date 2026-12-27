// Which creature stands for which helper, how big and in what colours.
import type { FoeDef } from '../sim/defs.js';
import type { Put } from './batch.js';
export const CAT = { k: 'kocour', n: '', hp: 1, sp: 1, r: 0.3, h: 0.6, dmg: 0, reach: 1, wind: 0.3, rec: 0.4, xp: 0, cost: 0, mass: 1, ai: 'honi', txt: '' } as FoeDef;
export interface Look2 { k: string; s: number; o: Put; f?: number }
export const LOOK: Record<string, Look2> = {
  pomocnik: { k: 'permonik', s: 0.92, o: { tint: 0x9fd4ff, glow: 0x6fc4ff, crack: 0.7 } }, havir: { k: 'permonik', s: 0.92, o: {} }, kostlivec: { k: 'kostlivec', s: 1, o: { tint: 0xeef6cc, glow: 0xdcff8a, crack: 0.55 } }, vlcek: { k: 'vlk', s: 1.15, o: { tint: 0x9fc4ff, glow: 0x6fa8ff, crack: 0.8 }, f: 0.45 }, strelec: { k: 'strelec', s: 0.95, o: { tint: 0xcfe0ff, glow: 0x5c9cff, crack: 0.35 } },
  krysa: { k: 'krysa', s: 1.1, o: { tint: 0xffe2b8, glow: 0xffc861, crack: 0.25 } }, rytir: { k: 'zrcadlak', s: 0.86, o: { tint: 0xffe6b0, glow: 0xffd27a, crack: 0.4 } }, lev: { k: 'lev', s: 0.52, o: { glow: 0xfff2c0 } }, obrkost: { k: 'kostlivec', s: 2.15, o: { tint: 0xeef6cc, glow: 0xdcff8a, crack: 0.7 } }, strazek: { k: 'kamenak', s: 0.72, o: { tint: 0x9ac070, glow: 0xa6ff5a, crack: 0.8 } }, netopyrek: { k: 'netopyr', s: 0.95, o: { tint: 0xb06070, glow: 0xff2a44, crack: 0.4 } },
  kral: { k: 'krysa', s: 2.3, o: { tint: 0xd8b4e8, glow: 0xffc861, crack: 0.55 } }, cepnik: { k: 'permonik', s: 1.02, o: { tint: 0xd8c08a, glow: 0xffd27a, crack: 0.35 } },
  permonik: { k: 'permonik', s: 0.86, o: { tint: 0xffe6bc } }, kocour: { k: 'kocour', s: 1.15, o: { glow: 0xb8ff5a } }, netopyr: { k: 'netopyr', s: 1.15, o: { tint: 0xd8a0b0, glow: 0xff5060 } }, vlce: { k: 'vlk', s: 0.86, o: { tint: 0xd8e0f0, glow: 0x7fd0ff } }, bludicka: { k: 'bludicka', s: 0.85, o: { tint: 0xffffff } }, havran: { k: 'havran', s: 1.2, o: { glow: 0xc090ff } }, vojacek: { k: 'strelec', s: 0.8, o: { tint: 0xffe0b0, glow: 0xffc050 } }, kapka: { k: 'kapka', s: 0.72, o: {} }, macarat: { k: 'macarat', s: 0.85, o: { tint: 0xffe8f0 } }, brouk: { k: 'brouk', s: 1.35, o: { glow: 0xffd060 } }, golem: { k: 'zmetek', s: 0.74, o: { tint: 0xe8c8a0, glow: 0xff9a3c, crack: 0.75 } },
};
