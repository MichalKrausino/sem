// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = '63532b9a13', FILES = ["./", "manifest.webmanifest", "63532b9a13/cracks.webp", "63532b9a13/detail.webp", "63532b9a13/eczar-500-a.woff2", "63532b9a13/eczar-500-b.woff2", "63532b9a13/eczar-700-a.woff2", "63532b9a13/eczar-700-b.woff2", "63532b9a13/eczar-800-a.woff2", "63532b9a13/eczar-800-b.woff2", "63532b9a13/hra.css", "63532b9a13/hra.js", "63532b9a13/new-rocker-400-a.woff2", "63532b9a13/new-rocker-400-b.woff2", "63532b9a13/praha_a.webp", "63532b9a13/praha_a_n.webp", "63532b9a13/praha_b.webp", "63532b9a13/praha_b_n.webp", "63532b9a13/praha_w.webp", "63532b9a13/praha_w_n.webp", "63532b9a13/svet.bin", "63532b9a13/zvuky.m4a", "ikony/ikona-180.png", "ikony/ikona-192.png", "ikony/ikona-32.png", "ikony/ikona-512.png", "ikony/ikona-maska.png"], NAME = 'sem-' + V;
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: f === './' ? 'reload' : 'default' })))).then(() => self.skipWaiting())));
// The version before stays one more time: a battle that is being played still needs its files.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sem-') && k !== NAME).slice(0, -1).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (q.mode === 'navigate') {
    // The page itself: newest when the net answers quickly, otherwise the stored one.
    e.respondWith(new Promise(ok => {
      let done = false; const give = r => { if (!done && r) { done = true; ok(r); } }, old = () => caches.match('./');
      setTimeout(() => void old().then(give), 1800);
      fetch(q, { cache: 'no-cache' }).then(r => (r.ok ? give(r) : old().then(o => give(o ?? r))), () => old().then(o => give(o ?? Response.error())));
    }));
    return;
  }
  e.respondWith(caches.match(q, { ignoreSearch: true }).then(r => r ?? fetch(q)));
});
