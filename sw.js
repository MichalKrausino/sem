// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = 'e589612588', FILES = ["./", "manifest.webmanifest", "s/brezove_a.8a703d8a.webp", "s/brezove_a_n.fb588e58.webp", "s/brezove_b.64e233cd.webp", "s/brezove_b_n.ef6e2471.webp", "s/brezove_w.5996deeb.webp", "s/brezove_w_n.b3ebc3ef.webp", "s/cinovec_a.3d2e7782.webp", "s/cinovec_a_n.dbe8314c.webp", "s/cinovec_b.2fef9a7b.webp", "s/cinovec_b_n.0a26855d.webp", "s/cinovec_w.5d104e3a.webp", "s/cinovec_w_n.dc4921a4.webp", "s/cracks.5700c656.webp", "s/detail.5a3c38d1.webp", "s/eczar-500-a.6a7336cf.woff2", "s/eczar-500-b.be2eb703.woff2", "s/eczar-700-a.07d563d2.woff2", "s/eczar-700-b.876d60d8.woff2", "s/eczar-800-a.2fe2824a.woff2", "s/eczar-800-b.a4b1c53d.woff2", "s/hra.e91160fe.css", "s/hra.15b25f59.js", "s/jedova_a.211f31bd.webp", "s/jedova_a_n.5a1faba8.webp", "s/jedova_b.adb063fd.webp", "s/jedova_b_n.a8825a62.webp", "s/jedova_w.e749cbd6.webp", "s/jedova_w_n.ad3dcdac.webp", "s/jilove_a.485b1218.webp", "s/jilove_a_n.918903f7.webp", "s/jilove_b.827f33b1.webp", "s/jilove_b_n.63289ab2.webp", "s/jilove_w.a6ec03cc.webp", "s/jilove_w_n.a41f517a.webp", "s/kapela.96523027.m4a", "s/krkonose_a.908ad29e.webp", "s/krkonose_a_n.f7a50a9f.webp", "s/krkonose_b.fe97be1a.webp", "s/krkonose_b_n.50b9eb19.webp", "s/krkonose_w.3ac66333.webp", "s/krkonose_w_n.d4741081.webp", "s/kutna_a.2148dcef.webp", "s/kutna_a_n.18c9db02.webp", "s/kutna_b.df2da9b0.webp", "s/kutna_b_n.367b83bc.webp", "s/kutna_w.3ff94c34.webp", "s/kutna_w_n.c090fc18.webp", "s/new-rocker-400-a.c21b0859.woff2", "s/new-rocker-400-b.0f6ac6d2.woff2", "s/praha_a.25d73244.webp", "s/praha_a_n.51491586.webp", "s/praha_b.e2d2a72e.webp", "s/praha_b_n.e1d2255c.webp", "s/praha_w.9d43f27f.webp", "s/praha_w_n.f6e7ebbf.webp", "s/propast_a.316157c7.webp", "s/propast_a_n.c2c8722e.webp", "s/propast_b.6f93c400.webp", "s/propast_b_n.551bb61b.webp", "s/propast_w.bc9e019c.webp", "s/propast_w_n.a0c417be.webp", "s/svet.eedef069.bin", "s/zvuky.42139054.m4a", "ikony/ikona-180.png?4614fa8e", "ikony/ikona-192.png?a2602da9", "ikony/ikona-32.png?5d03570b", "ikony/ikona-512.png?e2ddda1e", "ikony/ikona-maska.png?aef433d9"], NAME = 'sem-' + V;
// What an older copy already has is taken from there: the name of a file holds a print of its content.
const fill = async c => { const old = (await caches.keys()).filter(k => k.startsWith('sem-') && k !== NAME); await Promise.all(FILES.map(async f => { const sure = f.startsWith('s/') || f.includes('?'); if (sure) for (const k of old) { const r = await (await caches.open(k)).match(f); if (r) { await c.put(f, r); return; } } await c.add(new Request(f, { cache: sure ? 'default' : 'reload' })); })); };
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(fill).then(() => self.skipWaiting())));
// The version before stays one more time: a battle that is being played still needs its files.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sem-') && k !== NAME).slice(0, -1).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => self.clients.matchAll({ type: 'window' })).then(cs => cs.forEach(c => c.postMessage({ v: V })))));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (q.mode === 'navigate') {
    // The page itself: newest when the net answers quickly, otherwise the stored one.
    e.respondWith(new Promise(ok => {
      let done = false; const give = r => { if (!done && r) { done = true; ok(r); } }, old = () => caches.open(NAME).then(c => c.match('./')).then(r => r ?? caches.match('./'));
      setTimeout(() => void old().then(give), 1800);
      fetch(q, { cache: 'no-cache' }).then(r => (r.ok ? give(r) : old().then(o => give(o ?? r))), () => old().then(o => give(o ?? Response.error())));
    }));
    return;
  }
  e.respondWith(caches.match(q, { ignoreSearch: true }).then(r => r ?? fetch(q)));
});
