// The built page in WebKit, the engine of every browser on iPhone. node test/wk.mjs [width height] ; STEPS=file.mjs with export default async ({js, shot, wait}); DIR=site for the finished page
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { serve, root } from './shot.mjs';
const W = +(process.argv[2] ?? 874), H = +(process.argv[3] ?? 402), wait = ms => new Promise(r => setTimeout(r, ms));
const env = { ...process.env, DISPLAY: ':77', LIBGL_ALWAYS_SOFTWARE: '1', GALLIUM_DRIVER: 'llvmpipe', WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1', NO_AT_BRIDGE: '1', no_proxy: '*', NO_PROXY: '*', http_proxy: '', https_proxy: '', HTTP_PROXY: '', HTTPS_PROXY: '' };
const X = spawn('Xvfb', [':77', '-screen', '0', `${W}x${H + 90}x24`, '+extension', 'GLX'], { stdio: 'ignore' }); await wait(1200);
const D = spawn('WebKitWebDriver', ['--port=4477'], { env, stdio: ['ignore', 'pipe', 'pipe'] }); D.stderr.on('data', d => { const s = String(d); if (!/dbus|Gtk|GLib|accessib|gst|ALSA|pulse/i.test(s)) process.stderr.write('[wk] ' + s.slice(0, 300)); }); await wait(800);
const port = 9100 + Math.floor(Math.random() * 700), sv = await serve(port, path.join(root, process.env.DIR ?? 'dist/web')), U = 'http://127.0.0.1:4477';
const call = async (m, p, b) => { const r = await fetch(U + p, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }), j = await r.json(); if (j.value?.error) throw new Error(j.value.error + ': ' + j.value.message?.slice(0, 500)); return j.value; };
try {
  const s = await call('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'MiniBrowser', 'webkitgtk:browserOptions': { binary: '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation', `--geometry=${W}x${H}`] } } } }), S = '/session/' + s.sessionId;
  await call('POST', S + '/timeouts', { script: 280000, pageLoad: 120000 });
  const js = (f, ...a) => call('POST', S + '/execute/async', { script: `const d=arguments[arguments.length-1];(${f})(...arguments).then(v=>d(JSON.stringify(v??null)),e=>d(JSON.stringify({chyba:String(e),kde:e.stack})));`, args: a }).then(v => JSON.parse(v));
  const shot = async n => { fs.writeFileSync(`${root}/shots/${n}.png`, Buffer.from(await call('GET', S + '/screenshot'), 'base64')); };
  await call('POST', S + '/url', { url: `http://localhost:${port}/` }); if (process.env.PROG) { await js(async p => { localStorage.setItem('sem.v1', p); }, process.env.PROG); await call('POST', S + '/url', { url: `http://localhost:${port}/?p` }); }
  await js(async () => { window.__err = []; addEventListener('error', e => __err.push(e.message + ' ' + e.filename?.split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => __err.push('slib ' + e.reason)); const c = console.error; console.error = (...a) => { __err.push('console ' + a.map(String).join(' ').slice(0, 300)); c(...a); }; });
  for (let i = 0; i < 160; i++) { const v = await js(async () => [!!window.app && !document.getElementById('nacitani'), document.getElementById('nacitani')?.textContent ?? '']); if (v[0] || (v[1] && !/^Šém/.test(v[1]) && i > 20)) { console.log('start:', v, i / 2 + ' s'); break; } await wait(500); }
  if (process.env.STEPS) await (await import(path.resolve(process.env.STEPS))).default({ js, shot, wait, call, S, sv, port }); console.log('chyby:', JSON.stringify(await js(async () => window.__err)));
} catch (e) { console.log('CHYBA', e.message); } finally { D.kill(); X.kill(); sv.close(); setTimeout(() => process.exit(0), 300); }
