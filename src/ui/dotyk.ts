// Fingers on the interface. A browser makes a click out of a touch only when it likes it: a finger that slides by a pixel, another one resting on the glass or a button drawn again in the meantime lose it. So a touch is judged here: what it presses lights up at once, lifting it does the thing, and the click that comes after it is thrown away. The mouse, the keyboard and a screen reader still click.
type Act = (e: Event) => void;
interface Press { e: HTMLElement; /** who it was, should the screen be drawn again meanwhile */ kind: string; x: number; y: number; /** what rolls around it, and how far it was rolled */ rolls: [Element, number][]; list: boolean; /** lifting the finger now would do it */ on: boolean; /** this finger is after something else */ gone: boolean; /** since when */ s: number; t: number }
const acts = new WeakMap<Element, Act>(), outs = new WeakMap<Element, Act>(), holds = new WeakMap<Element, () => boolean>(), wired = new WeakSet<Element>(), held = new Map<number, Press>(), pace = new WeakMap<Element, { t: number; p: number; v: number }>();
/** How far a finger may slide, and how far beside a button it may fall. */
const SLIP = 18, NEAR = 14;
let last: { x: number; y: number; t: number; /** when something was done for the last time, and to what */ did: number; layer: Element | null; kind: string } = { x: 0, y: 0, t: -1e4, did: -1e4, layer: null, kind: '' }, tapped: ((e: HTMLElement) => void) | null = null, fight: () => boolean = () => false;
/** What every tap does besides, and when the glass belongs to the fight. */
export const onTap = (f: (e: HTMLElement) => void, busy: () => boolean): void => { tapped = f; fight = busy; };
const run = (e: HTMLElement, f: Act | undefined, ev: Event): void => { tapped?.(e); f?.(ev); };
export function tap(e: HTMLElement, f: Act): void { let t0 = 0; acts.set(e, f); e.addEventListener('click', ev => { ev.stopPropagation(); const t = performance.now(); if (t - t0 < 160) return; t0 = t; run(e, f, ev); }); }
/** A tap beside the sheet, on what lies around it. */
export function beside(e: HTMLElement, f: () => void): void { outs.set(e, f); e.addEventListener('click', ev => { if (ev.target === e) f(); }); }
/** Holding the button keeps going as long as `f` lets it. */
export function hold(e: HTMLElement, f: () => boolean): void { holds.set(e, f); }

const own = (n: Element | null): HTMLElement | null => { for (; n; n = n.parentElement) if (acts.has(n)) return n as HTMLElement; return null; };
const off = (e: HTMLElement): boolean => (e as HTMLButtonElement).disabled === true, kind = (e: HTMLElement): string => e.tagName + (e.classList[0] ?? '') + (e.getAttribute('aria-label') ?? ''), spot = (e: Element): number => e.scrollTop + e.scrollLeft;
/** The button under the finger, or the nearest one when it fell just beside. */
function aim(x: number, y: number, t: Element): HTMLElement | null {
  const e = own(t); if (e || fight() || t.closest('input, textarea, a')) return e; let best: HTMLElement | null = null, d = NEAR; const seen = new Set<Element>();
  for (let i = 0; i < 24; i++) { const r = i < 8 ? NEAR / 2 : NEAR, a = (i * Math.PI) / (i < 8 ? 4 : 8), q = own(document.elementFromPoint(x + Math.cos(a) * r, y + Math.sin(a) * r)); if (!q || seen.has(q) || off(q)) continue; seen.add(q); const b = q.getBoundingClientRect(), k = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom)); if (k < d) { d = k; best = q; } } return best ?? (outs.has(t) ? (t as HTMLElement) : null);
}
/** Would lifting the finger here do it? In a list a longer way means rolling; elsewhere it may wander over the button, but a long way is a drag that belongs to something else. */
function fits(h: Press, x: number, y: number): boolean {
  if (h.gone || h.rolls.some(([e, p]) => e.isConnected && Math.abs(spot(e) - p) > 3)) { h.gone = true; return false; } const way = Math.hypot(x - h.x, y - h.y); if (way <= SLIP) return true; if (h.list || way > SLIP * 2) { h.gone = true; return false; } const b = h.e.getBoundingClientRect(); return x > b.left - NEAR && x < b.right + NEAR && y > b.top - NEAR && y < b.bottom + NEAR;
}
const lit = (h: Press, on: boolean): void => { h.on = on; h.e.classList.toggle('dotek', on); };
/** Repeats while it is held; the release then adds nothing. */
function repeat(h: Press): void { const f = holds.get(h.e); if (!f) return; let n = 0; const go = (): void => { if (!h.on) return; h.kind = ''; if (f()) h.t = window.setTimeout(go, Math.max(70, 190 - n++ * 12)); }; /* a finger that has left while the picture was stuck comes first */ h.t = window.setTimeout(() => requestAnimationFrame(() => { h.t = window.setTimeout(go, 0); }), 420); }

/* not every Safari can walk through the list of touches by itself */ const each = (ev: TouchEvent, f: (q: Touch) => void): void => { const L = ev.changedTouches; for (let i = 0; i < L.length; i++) f(L[i]); };
function start(ev: TouchEvent): void {
  const now = performance.now(); each(ev, q => {
    const t = q.target as Element; if (!(t instanceof Element)) return; const e = aim(q.clientX, q.clientY, t); if (!e || off(e)) return; const layer = e.closest('.over');
    const rolls: [Element, number][] = []; for (let p: Element | null = e.parentElement; p && p.id !== 'ui'; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1) rolls.push([p, spot(p)]);
    /* the second half of a double tap was meant for what lay here before; a finger that stops a gliding list chooses nothing */ const gone = (now - last.did < 250 && (layer !== last.layer || kind(e) !== last.kind) && Math.hypot(q.clientX - last.x, q.clientY - last.y) < 40) || rolls.some(([r]) => { const o = pace.get(r); return !!o && now - o.t < 80 && o.v > 0.3; });
    const h: Press = { e, kind: kind(e), x: q.clientX, y: q.clientY, rolls, list: !!e.closest('.rol') || outs.has(e), on: false, gone, s: now, t: 0 }; held.set(q.identifier, h); if (!gone) { lit(h, true); repeat(h); }
    /* these come to the place where the finger landed even after it has left the page */ if (!wired.has(t)) { wired.add(t); t.addEventListener('touchmove', move as EventListener, { passive: true }); t.addEventListener('touchend', end as EventListener, { passive: false }); t.addEventListener('touchcancel', end as EventListener); }
  });
}
function move(ev: TouchEvent): void { each(ev, q => { const h = held.get(q.identifier); if (!h || h.gone) return; const on = fits(h, q.clientX, q.clientY); if (on !== h.on) lit(h, on); }); }
function end(ev: TouchEvent): void {
  each(ev, q => {
    const h = held.get(q.identifier); if (!h) return; held.delete(q.identifier); clearTimeout(h.t); const ok = ev.type === 'touchend' && !!h.kind && fits(h, q.clientX, q.clientY); lit(h, false); if (ev.type !== 'touchend') return; last = { ...last, x: q.clientX, y: q.clientY, t: performance.now() }; if (!h.gone && ev.cancelable) ev.preventDefault(); if (!ok) return; let e: HTMLElement | null = h.e, layer = e.closest('.over');
    /* drawn again under the finger: the same thing in the same place is still it */ if (!e.isConnected) { e = own(document.elementFromPoint(h.x, h.y)); if (!e || kind(e) !== h.kind) return; layer = e.closest('.over'); } if (off(e)) return; /* a thumb that only rests there meanwhile does nothing when it leaves */ for (const o of held.values()) if (last.t - o.s > 500) { o.gone = true; clearTimeout(o.t); lit(o, false); } last.did = last.t; last.layer = layer; last.kind = h.kind; run(e, acts.get(e) ?? outs.get(e), ev); last.t = performance.now();
  });
}
if (typeof document !== 'undefined') {
  document.addEventListener('touchstart', start, { capture: true, passive: true });
  document.addEventListener('scroll', ev => { const e = ev.target as Element, t = performance.now(), p = e instanceof Element ? spot(e) : 0, o = pace.get(e); if (e instanceof Element) pace.set(e, { t, p, v: o && t > o.t && t - o.t < 200 ? Math.abs(p - o.p) / (t - o.t) : 0 }); }, { capture: true, passive: true });
  document.addEventListener('click', ev => { if (ev.detail && performance.now() - last.t < 800 && Math.hypot(ev.clientX - last.x, ev.clientY - last.y) < 50) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  document.addEventListener('visibilitychange', () => { for (const h of held.values()) { clearTimeout(h.t); lit(h, false); } held.clear(); });
  /* the mouse presses too */ let m: Press | null = null; document.addEventListener('pointerdown', ev => { if (ev.pointerType === 'touch') return; const e = own(ev.target as Element); if (!e || off(e)) return; m = { e, kind: '', x: 0, y: 0, rolls: [], list: false, on: false, gone: false, s: 0, t: 0 }; lit(m, true); repeat(m); }, true); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, ev => { if (!m || (n === 'blur' && ev.target !== window)) return; clearTimeout(m.t); lit(m, false); m = null; }, true);
}
