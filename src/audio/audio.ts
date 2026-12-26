// Sounds that know where they happened, and music that follows the fight.
import { clamp } from '../core/math.js';
import { MATS } from '../sim/defs.js';
import type { Ev, World } from '../sim/world.js';
import { SOUNDS } from './table.js';
const BASE = document.documentElement.dataset.base ?? './', R = (n: number): number => 1 + Math.floor(Math.random() * n);
interface Track { src: AudioBufferSourceNode; g: GainNode; want: number; now: number }
export class Sound {
  c: AudioContext | null = null; private out!: GainNode; private mus!: GainNode; private sfx!: GainNode; private bank: AudioBuffer | null = null; private raw: Promise<ArrayBuffer> | null = null; private last = new Map<string, number>(); private live = 0; vm = 0.75; vs = 0.9; private off = false; private clap = 0; private spark = 0; private wind: Track | null = null;
  /** Fetch early, so that the first touch already sounds. */
  fetch(): void { this.raw ??= fetch(BASE + 'zvuky.m4a').then(r => r.arrayBuffer()); this.raw.catch(() => { this.raw = null; }); }
  /** Browsers let sound out only after a touch. */
  unlock(): void {
    if (this.c) { if (this.c.state !== 'running' && !this.off) void this.c.resume().catch(() => {}); return; } const A = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!A) return;
    try { const c = (this.c = new A({ latencyHint: 'interactive' })), lim = c.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.14; lim.knee.value = 8; this.out = c.createGain(); this.mus = c.createGain(); this.sfx = c.createGain(); this.mus.connect(this.out); this.sfx.connect(this.out); this.out.connect(lim); lim.connect(c.destination); this.level(this.vm, this.vs); void c.resume().catch(() => {}); this.fetch(); void this.raw!.then(b => c.decodeAudioData(b.slice(0))).then(b => { this.bank = b; this.air(); }).catch(() => {}); } catch { this.c = null; }
  }
  level(m: number, s: number): void { this.vm = m; this.vs = s; if (!this.c) return; const t = this.c.currentTime; this.mus.gain.setTargetAtTime(m * m, t, 0.05); this.sfx.gain.setTargetAtTime(s * s, t, 0.05); }
  pause(on: boolean): void { this.off = on; if (!this.c) return; if (on) void this.c.suspend().catch(() => {}); else void this.c.resume().catch(() => {}); }
  private air(): void { const c = this.c!, s = SOUNDS.vitr; if (!s || !this.bank) return; const src = c.createBufferSource(), g = c.createGain(); src.buffer = this.bank; src.loop = true; src.loopStart = s[0]; src.loopEnd = s[0] + s[1] - 0.005; g.gain.value = 0; src.connect(g); g.connect(this.sfx); src.start(0, s[0]); g.gain.setTargetAtTime(0.32, c.currentTime, 1.5); this.wind = { src, g, want: 0.3, now: 0 }; }
  play(n: string, v = 1, rate = 1, pan = 0, gap = 0.045): void {
    const c = this.c, s = SOUNDS[n]; if (!c || !this.bank || !s || v < 0.02 || this.vs === 0 || c.state !== 'running') return; const t = c.currentTime, k = n.replace(/\d+$/, ''); if (t - (this.last.get(k) ?? -9) < gap || this.live > 28) return; this.last.set(k, t); const q = c.createBufferSource(), g = c.createGain(); q.buffer = this.bank; q.playbackRate.value = rate * (0.95 + Math.random() * 0.1); g.gain.value = v; q.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -0.8, 0.8); g.connect(p); p.connect(this.sfx); } else g.connect(this.sfx); this.live++; q.onended = () => { this.live--; q.disconnect(); g.disconnect(); }; q.start(t, s[0], s[1]);
  }
  ui(k: 'tuk' | 'ano' | 'ne' | 'karta' | 'slovo' | 'vyroba'): void { this.play(k, k === 'tuk' ? 0.5 : 0.75, 1, 0, 0.03); }
  step(k: number): void { this.play('krok' + R(4), clamp(0.2 + 0.24 * k, 0.2, 0.75), 1.25 - 0.22 * k, 0, 0.12); }
  event(e: Ev, w: World): void {
    if (!this.c || !this.bank) return; const g = w.g, d = Math.hypot(e.x - g.x, e.y - g.y), f = clamp(1.1 - d / 17, 0, 1) ** 1.3, pan = (e.x - g.x) / 11, a = e.a ?? 0, b = e.b ?? 0, s = e.s ?? '', P = (n: string, v: number, r = 1, q = 0.045): void => this.play(n, v * f, r, pan, q), G = (n: string, v: number, r = 1, q = 0.08): void => this.play(n, v, r, 0, q), size = 1.2 - 0.3 * clamp(g.n / 50, 0, 1);
    switch (e.k) {
      case 'svih': G('svih' + R(3), s ? 0.5 : 0.32, s ? 0.8 : 1); break; case 'uder': P(b ? 'udert' + R(2) : 'uder' + R(4), b ? 0.85 : 0.6, size, 0.05); break; case 'kuszasah': P(MATS[a]?.metal ? 'kovn' + R(2) : 'uder' + R(4), 0.3, 1.3, 0.05); break;
      case 'rozpad': G('rozpad', 0.95, size); this.clap = 0; break; case 'prenos': G('prenos', 0.8, size); G('rozpad', 0.4, 1.35); this.clap = 0; break; case 'slozil': G('slozil' + R(2), b ? 0.95 : 0.7, size); break; case 'dopadl': G('slozil1', 1, 0.8); break; case 'klap': if (this.clap < 40) this.clap++; G('klap' + R(6), 0.34, 0.8 + this.clap * 0.022, 0.022); break; case 'nabito': G('nabito', 0.55); break; case 'rytmus': G('rytmus', 0.7, 1 + a * 0.12); break; case 'prazdno': G('prazdno', 0.6); break;
      case 'ruda': P('ruda' + R(3), 0.75); break; case 'kopanec': P(s === 'sud' || s === 'bedna' ? 'uder1' : 'ruda' + R(3), 0.4, 1.2); break; case 'zilapryc': P('zila', 0.8); break; case 'rozbito': P(s === 'alembik' ? 'lampa' : 'zila', 0.55, 1.35); break; case 'sebral': { const t = MATS[a].tier; if (t >= 2) G('drahokam', 0.8, 1 + (t - 2) * 0.12); else if (t) G('sebral' + R(3), 0.5, 1, 0.05); break; } case 'jiskra': this.spark = (this.spark + 1) % 14; G('jiskra' + R(3), 0.4, 0.85 + this.spark * 0.035, 0.035); break; case 'uroven': G('uroven', 0.85); break; case 'poklad': G('poklad', 0.9); break;
      case 'vylez': P('vylez', b ? 0.9 : 0.36, b ? 0.75 : 1.1, 0.1); break; case 'naprah': P(s === 'krysa' ? 'krysa' + R(3) : s === 'zmetek' ? 'zme' + R(2) : s === 'chrlic' ? 'chr' : s === 'kolecko' ? 'rozjezd' : 'per' + R(3), 0.55, 1, 0.12); break; case 'smrt': P(s === 'krysa' ? 'krysas' + R(3) : s === 'zmetek' ? 'zmes' + R(2) : s === 'chrlic' ? 'chrs' : s === 'kolecko' ? 'naraz' : s === 'hnizdo' ? 'zila' : 'pers' + R(3), b ? 0.9 : 0.5, b ? 0.75 : 1, 0.05); break;
      case 'mach': P('svih' + R(3), 0.45, 0.75); break; case 'hod': P('svih1', 0.5, 0.8); break; case 'plivl': P('voda', 0.6); break; case 'strelarozb': P('strela', 0.5); break; case 'lamparozb': P('lampa', 0.8); break; case 'rozjezd': P('svih2', 0.6, 0.6); break; case 'naraz': P('naraz', 0.75); break;
      case 'auu': if (s === 'm') G('klap' + R(6), 0.4, 0.7, 0.15); else { G('auu' + R(3), clamp(0.55 + b * 0.12, 0, 1)); if (g.n < 5) G('srdce', 0.7, 1, 0.5); } break; case 'holy': G('holy', 1); break; case 'ozil': G('nabito', 0.9, 0.8); break; case 'smrtgolema': G('smrtg', 1); break;
      case 'blesk': P('blesk' + R(2), 0.5, 1, 0.07); break; case 'hrom': P('hrom', 0.8); break; case 'vybuch': P(s === 'balvan' ? 'zila' : 'vybuch', 0.7, 1.1); break; case 'otres': P('udert' + R(2), 0.7, 0.8); break; case 'krik': G('udert1', 0.8, 0.7); break; case 'zvon': G('zvon', 0.8); break; case 'ozvena': G('rozpad', 0.5, 1.2); break; case 'zmrzl': P('mraz', 0.6); break; case 'schopnost': G(s === 'balvan' ? 'prenos' : 'vylez', 0.7, 0.9); break; case 'dusevzal': P('jiskra1', 0.4, 0.6); break;
      case 'vlna': G('vlna', 0.7); break; case 'volno': G('volno', 0.85); break; case 'cil': G('nabito', 0.8, 1.2); break; case 'sachta': P('sachta', 0.75); break; case 'skok': G('skok', 0.8); break; case 'slovo': break;
      case 'kosa': P('kosa', 0.95); break; case 'umiracek': G('umiracek', 0.9); break; case 'zvonizdvih': G('zvon', 0.35, 1.4); break; case 'hodiny': G('hodiny', 0.8); break; case 'apostolove': G('sachta', 0.6, 1.3); break; case 'zmizeni': case 'zjeveni': P('navrat', 0.7, 0.8); break; case 'zurivost': G('umiracek', 1, 0.7); G('hrom', 0.7); break; case 'panpadl': G('smrtg', 1, 0.9); G('zvon', 1, 0.6); break;
    }
  }
}
export const sound = new Sound();
