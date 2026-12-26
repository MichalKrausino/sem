// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = 'c8aad46a90', FILES = ["./", "manifest.webmanifest", "c8aad46a90/brezove_a.webp", "c8aad46a90/brezove_a_n.webp", "c8aad46a90/brezove_b.webp", "c8aad46a90/brezove_b_n.webp", "c8aad46a90/brezove_w.webp", "c8aad46a90/brezove_w_n.webp", "c8aad46a90/cinovec_a.webp", "c8aad46a90/cinovec_a_n.webp", "c8aad46a90/cinovec_b.webp", "c8aad46a90/cinovec_b_n.webp", "c8aad46a90/cinovec_w.webp", "c8aad46a90/cinovec_w_n.webp", "c8aad46a90/cracks.webp", "c8aad46a90/detail.webp", "c8aad46a90/eczar-500-a.woff2", "c8aad46a90/eczar-500-b.woff2", "c8aad46a90/eczar-700-a.woff2", "c8aad46a90/eczar-700-b.woff2", "c8aad46a90/eczar-800-a.woff2", "c8aad46a90/eczar-800-b.woff2", "c8aad46a90/hra.css", "c8aad46a90/hra.js", "c8aad46a90/jedova_a.webp", "c8aad46a90/jedova_a_n.webp", "c8aad46a90/jedova_b.webp", "c8aad46a90/jedova_b_n.webp", "c8aad46a90/jedova_w.webp", "c8aad46a90/jedova_w_n.webp", "c8aad46a90/jilove_a.webp", "c8aad46a90/jilove_a_n.webp", "c8aad46a90/jilove_b.webp", "c8aad46a90/jilove_b_n.webp", "c8aad46a90/jilove_w.webp", "c8aad46a90/jilove_w_n.webp", "c8aad46a90/krkonose_a.webp", "c8aad46a90/krkonose_a_n.webp", "c8aad46a90/krkonose_b.webp", "c8aad46a90/krkonose_b_n.webp", "c8aad46a90/krkonose_w.webp", "c8aad46a90/krkonose_w_n.webp", "c8aad46a90/kutna_a.webp", "c8aad46a90/kutna_a_n.webp", "c8aad46a90/kutna_b.webp", "c8aad46a90/kutna_b_n.webp", "c8aad46a90/kutna_w.webp", "c8aad46a90/kutna_w_n.webp", "c8aad46a90/new-rocker-400-a.woff2", "c8aad46a90/new-rocker-400-b.woff2", "c8aad46a90/praha_a.webp", "c8aad46a90/praha_a_n.webp", "c8aad46a90/praha_b.webp", "c8aad46a90/praha_b_n.webp", "c8aad46a90/praha_w.webp", "c8aad46a90/praha_w_n.webp", "c8aad46a90/propast_a.webp", "c8aad46a90/propast_a_n.webp", "c8aad46a90/propast_b.webp", "c8aad46a90/propast_b_n.webp", "c8aad46a90/propast_w.webp", "c8aad46a90/propast_w_n.webp", "c8aad46a90/svet.bin", "c8aad46a90/zvuky.m4a", "ikony/ikona-180.png", "ikony/ikona-192.png", "ikony/ikona-32.png", "ikony/ikona-512.png", "ikony/ikona-maska.png"], NAME = 'sem-' + V;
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
