// The shell of the workshop: rail with five places, purse, and one screen at a time over the living scene.
import type { Rng } from '../core/math.js';
import type { Mission } from '../sim/defs.js';
import type { Item, SlotId } from '../sim/items.js';
import { news, type Save } from '../meta/meta.js';
import type { Portraits } from '../gfx/portrait.js';
import type { Home, Tab } from '../app/home.js';
import { sound } from '../audio/audio.js';
import type { Druh } from '../sim/znaky.js';
import { follow } from './bits.js';
import { btn, h, ico, tap } from './dom.js';
import { missions } from './mise.js';
import { forge } from './vyroba.js';
import { gear } from './inventar.js';
import type { Role, Tier } from '../sim/sady.js';
import { works } from './dilna.js';
import { book } from './kniha.js';
import { reveal } from './odhaleni.js';

export interface Ctx { s: Save; P: Portraits; R: Rng; home: Home; play: (m: Mission, day?: string) => void; save: () => void; settings: () => void }
const TABS: [Tab, string, string][] = [['mise', 'Výpravy', 'mise'], ['vyroba', 'Výroba', 'vyroba'], ['vybava', 'Inventář', 'batoh'], ['dilna', 'Dílna', 'zakladna'], ['kniha', 'Kniha', 'kniha']];
export class Base {
  readonly el = h('div', 'zaklad'); private rail = h('nav', 'zebrik'); readonly main = h('main', 'plocha'); private tabs = new Map<Tab, HTMLElement>(); private over: HTMLElement | null = null; private note = h('div', 'vzkaz'); private nt = 0; tab: Tab = 'mise';
  /* what is chosen on each screen */ sel = 0; /** its card is open */ open = false; bag: 'veci' | 'suroviny' = 'veci'; /** only things of this place, of this set */ only: SlotId | '' = ''; setf = ''; /** chosen for the furnace */ melt: Set<number> | null = null; make = ''; kind = 'sady'; /** page of a style, role in the list of styles */ style = ''; role: Role | '' = ''; /** which of its four sets is open; make a new piece, or forge an old one into it */ tier: Tier = 1; anew = false; view: 'vec' | 'znaky' = 'vec'; cat: Druh = 'pest'; page = 'ukoly'; private last: Element | null = null;
  constructor(readonly c: Ctx) {
    this.rail.setAttribute('aria-label', 'Dílna'); for (const [t, n, i] of TABS) { const b = h('button', '', ico(i), h('span', '', n), h('em', 'tecka')); b.type = 'button'; tap(b, () => { sound.ui('tuk'); this.show(t); }); this.tabs.set(t, b); this.rail.append(b); } const S = btn('nast', () => c.settings(), ico('nastaveni')); S.setAttribute('aria-label', 'Nastavení'); this.rail.append(S); this.note.setAttribute('role', 'status'); this.el.append(this.rail, this.main, this.note);
  }
  show(t: Tab = this.tab, keep = false): void { this.sheet(null); if (this.tab === 'vybava' && t !== 'vybava' && this.c.s.fresh.length) { this.c.s.fresh = []; this.c.save(); } this.view = 'vec'; this.open = false; this.melt = null; this.bag = 'veci'; if (!keep) { this.style = ''; this.only = ''; this.setf = ''; } this.c.home.plain(this.c.s); this.tab = t; this.c.home.go(t); this.draw(); }
  /** Draws the open screen again after every change. */
  draw(): void {
    const { s } = this.c, N = news(s, Date.now()); for (const [t, b] of this.tabs) { b.classList.toggle('ma', t === this.tab); b.setAttribute('aria-current', t === this.tab ? 'page' : 'false'); b.classList.toggle('neco', t === 'vybava' ? N.vybava > 0 : t === 'dilna' ? N.zakladna > 0 : t === 'kniha' ? N.kniha > 0 : false); }
    const keep = [...this.main.querySelectorAll<HTMLElement>('.rol')].map(e => [e.dataset.k, e.scrollLeft, e.scrollTop] as const); this.main.textContent = ''; follow(s.styl); this.main.dataset.t = this.tab; this.main.append(...(this.tab === 'mise' ? missions(this) : this.tab === 'vyroba' ? forge(this) : this.tab === 'vybava' ? gear(this) : this.tab === 'dilna' ? works(this) : book(this))); for (const [k, x, y] of keep) { const e = k ? this.main.querySelector<HTMLElement>(`.rol[data-k="${k}"]`) : null; if (e) { e.scrollLeft = x; e.scrollTop = y; } }
    /* the camera looks into the part that no panel covers */ const p = this.main.querySelector('.pult:not(.kusd)'); if (p) { const r = p.getBoundingClientRect(), l = this.rail.getBoundingClientRect().right; this.c.home.mid = (l + r.left) / 2 / innerWidth - 0.5; }
  }
  /** After a purchase: save, show, sound. */
  done(k: 'ano' | 'vyroba' | 'ne' | 'dlato' = 'ano'): void { sound.ui(k); this.c.save(); this.c.home.open(this.c.s); this.draw(); }
  /** Something above the screen; null closes it. */
  sheet(e: HTMLElement | null): void { const was = this.over; was?.remove(); this.over = e; /* what lies below cannot be reached meanwhile */ this.rail.inert = this.main.inert = !!e; if (e) { if (!was) this.last = document.activeElement; this.el.append(e); (e.querySelector('[data-f]') as HTMLElement | null)?.focus({ preventScroll: true }); } else if (was) (this.last as HTMLElement | null)?.focus?.({ preventScroll: true }); }
  get busy(): boolean { return !!this.over; }
  say(t: string, bad = false): void { this.note.textContent = t; this.note.className = 'vzkaz je' + (bad ? ' zle' : ''); clearTimeout(this.nt); this.nt = window.setTimeout(() => { this.note.className = 'vzkaz' + (bad ? ' zle' : ''); }, 2600); if (bad) sound.ui('ne'); }
  reveal(L: Item[], o: { title?: string; again?: () => void; done?: () => void } = {}): void { reveal(this, L, o); }
}
/** Panel on the right: a row to choose from, the thing itself, and what can be done with it. */
export function desk(strip: HTMLElement | null, body: (Node | null)[], acts: (Node | null)[], k = ''): HTMLElement { const b = h('div', 'telo2 rol', ...body); b.dataset.k = 'telo' + k; return h('section', 'pult', strip, b, acts.some(Boolean) ? h('div', 'akce', ...acts) : null); }
/** A sheet over the screen with a way back. */
export function sheet(B: Base, cls: string, ...k: (Node | null)[]): HTMLElement { const e = h('div', 'over list', h('div', 'papir ' + cls, ...k)); e.setAttribute('role', 'dialog'); e.addEventListener('click', ev => { if (ev.target === e) B.sheet(null); }); return e; }
