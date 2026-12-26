// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = 'b07bdec01a', FILES = ["./", "manifest.webmanifest", "b07bdec01a/brezove_a.webp", "b07bdec01a/brezove_a_n.webp", "b07bdec01a/brezove_b.webp", "b07bdec01a/brezove_b_n.webp", "b07bdec01a/brezove_w.webp", "b07bdec01a/brezove_w_n.webp", "b07bdec01a/cinovec_a.webp", "b07bdec01a/cinovec_a_n.webp", "b07bdec01a/cinovec_b.webp", "b07bdec01a/cinovec_b_n.webp", "b07bdec01a/cinovec_w.webp", "b07bdec01a/cinovec_w_n.webp", "b07bdec01a/cracks.webp", "b07bdec01a/detail.webp", "b07bdec01a/eczar-500-a.woff2", "b07bdec01a/eczar-500-b.woff2", "b07bdec01a/eczar-700-a.woff2", "b07bdec01a/eczar-700-b.woff2", "b07bdec01a/eczar-800-a.woff2", "b07bdec01a/eczar-800-b.woff2", "b07bdec01a/hra.css", "b07bdec01a/hra.js", "b07bdec01a/jedova_a.webp", "b07bdec01a/jedova_a_n.webp", "b07bdec01a/jedova_b.webp", "b07bdec01a/jedova_b_n.webp", "b07bdec01a/jedova_w.webp", "b07bdec01a/jedova_w_n.webp", "b07bdec01a/jilove_a.webp", "b07bdec01a/jilove_a_n.webp", "b07bdec01a/jilove_b.webp", "b07bdec01a/jilove_b_n.webp", "b07bdec01a/jilove_w.webp", "b07bdec01a/jilove_w_n.webp", "b07bdec01a/krkonose_a.webp", "b07bdec01a/krkonose_a_n.webp", "b07bdec01a/krkonose_b.webp", "b07bdec01a/krkonose_b_n.webp", "b07bdec01a/krkonose_w.webp", "b07bdec01a/krkonose_w_n.webp", "b07bdec01a/kutna_a.webp", "b07bdec01a/kutna_a_n.webp", "b07bdec01a/kutna_b.webp", "b07bdec01a/kutna_b_n.webp", "b07bdec01a/kutna_w.webp", "b07bdec01a/kutna_w_n.webp", "b07bdec01a/new-rocker-400-a.woff2", "b07bdec01a/new-rocker-400-b.woff2", "b07bdec01a/praha_a.webp", "b07bdec01a/praha_a_n.webp", "b07bdec01a/praha_b.webp", "b07bdec01a/praha_b_n.webp", "b07bdec01a/praha_w.webp", "b07bdec01a/praha_w_n.webp", "b07bdec01a/svet.bin", "b07bdec01a/zvuky.m4a", "ikony/ikona-180.png", "ikony/ikona-192.png", "ikony/ikona-32.png", "ikony/ikona-512.png", "ikony/ikona-maska.png"], NAME = 'sem-' + V;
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
