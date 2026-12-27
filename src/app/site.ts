// What the game needs when it runs as its own page: offline copy, updates, home screen, a lit display.
const nav = navigator as Navigator & { standalone?: boolean; wakeLock?: { request(k: 'screen'): Promise<{ release(): Promise<void> }> } };
export const IOS = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
/** Started from its icon, without the bars of a browser. */
export const APP = nav.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
export const canFull = !IOS && document.fullscreenEnabled === true;
export const full = (): void => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); };
let lock: { release(): Promise<void> } | null = null;
export function awake(on: boolean): void { if (!on) { void lock?.release().catch(() => {}); lock = null; return; } if (lock || document.hidden) return; void nav.wakeLock?.request('screen').then(l => { lock = l; (l as unknown as EventTarget).addEventListener?.('release', () => { if (lock === l) lock = null; }); }).catch(() => {}); }
/** Brings the clothes of these sets home one by one, so that they are at hand without the net as well. */
const had = new Set<string>(); let run = false;
export function stock(files: string[]): void { if (!nav.serviceWorker?.controller) return; const L = files.filter(f => !had.has(f)); for (const f of L) had.add(f); if (run || !L.length) return; run = true; void (async () => { for (const f of had) { if (done.has(f)) continue; await new Promise(ok => setTimeout(ok, 900)); try { const r = await fetch(f, { priority: 'low' } as RequestInit); await r.arrayBuffer(); done.add(f); } catch { had.delete(f); } } run = false; })(); }
const done = new Set<string>();
let ready = false, reg: ServiceWorkerRegistration | null = null, asked = 0;
/** A new version waits: take it as soon as nothing is being played. */
export function renew(idle: boolean): void { if (ready && idle) { ready = false; location.reload(); } }
export function serve(idle: () => boolean): void { if (!('serviceWorker' in nav) || !document.querySelector('meta[name=sw]') || (location.hostname === 'localhost' && !/[?&]sw/.test(location.search))) return; /* the new copy says which version it is: the page reloads only when it is an older one */ nav.serviceWorker.addEventListener('message', e => { const v = (e.data as { v?: string } | null)?.v; if (v && v !== document.documentElement.dataset.v) { ready = true; renew(idle()); } }); void nav.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; asked = Date.now(); if (r.active) void r.update().catch(() => {}); }).catch(() => { /* plays without the offline copy */ }); document.addEventListener('visibilitychange', () => { if (!document.hidden && reg && Date.now() - asked > 60000) { asked = Date.now(); void reg.update().catch(() => {}); } }); }
