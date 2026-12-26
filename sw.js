// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = '75f32877cc', FILES = ["./", "manifest.webmanifest", "75f32877cc/brezove_a.webp", "75f32877cc/brezove_a_n.webp", "75f32877cc/brezove_b.webp", "75f32877cc/brezove_b_n.webp", "75f32877cc/brezove_w.webp", "75f32877cc/brezove_w_n.webp", "75f32877cc/cinovec_a.webp", "75f32877cc/cinovec_a_n.webp", "75f32877cc/cinovec_b.webp", "75f32877cc/cinovec_b_n.webp", "75f32877cc/cinovec_w.webp", "75f32877cc/cinovec_w_n.webp", "75f32877cc/cracks.webp", "75f32877cc/detail.webp", "75f32877cc/eczar-500-a.woff2", "75f32877cc/eczar-500-b.woff2", "75f32877cc/eczar-700-a.woff2", "75f32877cc/eczar-700-b.woff2", "75f32877cc/eczar-800-a.woff2", "75f32877cc/eczar-800-b.woff2", "75f32877cc/hra.css", "75f32877cc/hra.js", "75f32877cc/jedova_a.webp", "75f32877cc/jedova_a_n.webp", "75f32877cc/jedova_b.webp", "75f32877cc/jedova_b_n.webp", "75f32877cc/jedova_w.webp", "75f32877cc/jedova_w_n.webp", "75f32877cc/jilove_a.webp", "75f32877cc/jilove_a_n.webp", "75f32877cc/jilove_b.webp", "75f32877cc/jilove_b_n.webp", "75f32877cc/jilove_w.webp", "75f32877cc/jilove_w_n.webp", "75f32877cc/kapela.m4a", "75f32877cc/krkonose_a.webp", "75f32877cc/krkonose_a_n.webp", "75f32877cc/krkonose_b.webp", "75f32877cc/krkonose_b_n.webp", "75f32877cc/krkonose_w.webp", "75f32877cc/krkonose_w_n.webp", "75f32877cc/kutna_a.webp", "75f32877cc/kutna_a_n.webp", "75f32877cc/kutna_b.webp", "75f32877cc/kutna_b_n.webp", "75f32877cc/kutna_w.webp", "75f32877cc/kutna_w_n.webp", "75f32877cc/new-rocker-400-a.woff2", "75f32877cc/new-rocker-400-b.woff2", "75f32877cc/praha_a.webp", "75f32877cc/praha_a_n.webp", "75f32877cc/praha_b.webp", "75f32877cc/praha_b_n.webp", "75f32877cc/praha_w.webp", "75f32877cc/praha_w_n.webp", "75f32877cc/propast_a.webp", "75f32877cc/propast_a_n.webp", "75f32877cc/propast_b.webp", "75f32877cc/propast_b_n.webp", "75f32877cc/propast_w.webp", "75f32877cc/propast_w_n.webp", "75f32877cc/svet.bin", "75f32877cc/zvuky.m4a", "ikony/ikona-180.png", "ikony/ikona-192.png", "ikony/ikona-32.png", "ikony/ikona-512.png", "ikony/ikona-maska.png"], NAME = 'sem-' + V;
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
