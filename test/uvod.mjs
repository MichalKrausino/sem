// The picture under the loading bar: the same scene as the title, so the page only comes alive. W=932 H=430 D=2 INS=0 node test/ui.mjs test/uvod.mjs
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { root } from './shot.mjs';
export default async (page, shot, wait) => {
  await wait(500); await page.evaluate(() => { window.requestAnimationFrame = () => 0; document.getElementById('ui').style.visibility = 'hidden'; const v = app.v, h = app.home, r = Math.random; Math.random = () => 0.5; for (let i = 0; i < 110; i++) { h.step(1 / 40); h.w.ev.length = 0; v.frame(h.w, 1, 1 / 40, 96, 44); } Math.random = r; h.step(1 / 60); v.frame(h.w, 1, 1 / 60, innerWidth, innerHeight); });
  await shot('uvod'); execFileSync('python3', ['-c', 'import sys; from PIL import Image; i=Image.open(sys.argv[1]).convert("RGB"); i.resize((1600,round(1600*i.height/i.width)),Image.LANCZOS).save(sys.argv[2],quality=64,method=6)', path.join(root, 'shots/uvod.png'), path.join(root, 'assets/uvod.webp')]); console.log('uvod.webp', fs.statSync(path.join(root, 'assets/uvod.webp')).size >> 10, 'kB');
};
