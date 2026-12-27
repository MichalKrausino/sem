// Keeps a complete copy of one version of the game, so that it starts at once and plays without the net.
const V = '%V%', FILES = %FILES%, NAME = 'sem-' + V;
// Clothes of the 160 sets: a set is kept once he has seen it, not all of them at once.
const ROBE = new Set(%ROBE%), rel = u => new URL(u).pathname.slice(new URL('./', location.href).pathname.length);
// What an older copy already has is taken from there: the name of a file holds a print of its content.
const fill = async c => {
  const old = (await caches.keys()).filter(k => k.startsWith('sem-') && k !== NAME), left = [...FILES];
  const one = async f => { if (await c.match(f)) return; const sure = f.startsWith('s/') || f.includes('?'); if (sure) for (const k of old) { const r = await (await caches.open(k)).match(f); if (r) { await c.put(f, r); return; } } const get = () => c.add(new Request(f, { cache: sure ? 'default' : 'reload' })); await get().catch(() => new Promise(ok => setTimeout(ok, 1500)).then(get)); };
  /* a few at a time, the game itself is still loading; what is here stays for the next try */ await Promise.all(Array.from({ length: 6 }, async () => { while (left.length) await one(left.shift()); }));
  for (const k of old) { const o = await caches.open(k); for (const q of await o.keys()) if (ROBE.has(rel(q.url)) && !(await c.match(q))) { const r = await o.match(q); if (r) await c.put(q, r); } }
};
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
  e.respondWith(caches.match(q, { ignoreSearch: true }).then(r => r ?? fetch(q).then(a => { if (a.ok && ROBE.has(rel(q.url))) { const b = a.clone(); e.waitUntil(caches.open(NAME).then(c => c.put(q.url, b)).catch(() => {})); } return a; })));
});
