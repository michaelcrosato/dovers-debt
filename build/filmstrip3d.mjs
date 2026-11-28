#!/usr/bin/env node
// filmstrip3d.mjs: a contact sheet of a 3D animation, frame by frame, deterministic. The engine's own tools/filmstrip.mjs
// reads the game's 2D buffer, which in a 3D game holds only the HUD; this one stops the page's loop, steps the game in
// exact fixed steps with drawing (game.advance), and screenshots the picture after each. It also prints the lab's proof:
// each foot's touchdowns in order and the largest movement of a planted foot.
//   node build/filmstrip3d.mjs "drover/index.html#lab/horse/gallop" [--frames 16] [--every 0.0333] [--warm 1.5]
//        [--size 420x260] [--cols 8] [--out evidence/anim/horse-gallop.png]
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { session, open, scene, presented } from '../tests/browser/lib.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
const frames = +opt('frames', 16), every = +opt('every', 1 / 30), warm = +opt('warm', 1.5), [W, H] = opt('size', '420x260').split('x').map(Number), cols = +opt('cols', 8);
const page = a[0], name = (page.split('#')[1] || 'strip').replace(/^lab\//, '').replace(/\//g, '-');
const out = path.join(ROOT, opt('out', `evidence/anim/${name}.png`));
mkdirSync(path.dirname(out), { recursive: true });
const result = await session(ROOT, async ({ browser, url }) => {
  const p = await open(browser, `${url}/${page}`, { width: W, height: H });
  await scene(p.tab, page.includes('#lab') ? 'lab' : 'title');
  // the page's loop stopped; the warm-up stepped and drawn a frame at a time (the rigs pose when drawn); the corner buttons hidden
  await p.tab.addStyleTag({ content: '#e3-corner, .esh-nav, .esh-hb, #e3-boot { display: none !important }' }).catch(() => {});
  // (in chunks of 0.1 s: the page's own work between bursts of draws, uploads and pipelines, gets its turn)
  await p.tab.evaluate(() => My3D2dge.current.stop());
  for (let t = 0; t < warm - 1e-6; t += .1) await p.tab.evaluate(w => { const g = My3D2dge.current; for (let u = 0; u < w - 1e-6; u += 1 / 30) g.advance(1 / 30, { draw: true }); }, Math.min(.1, warm - t));
  const shots = [];
  for (let i = 0; i < frames; i++) {
    await p.tab.evaluate(s => { const g = My3D2dge.current; for (let t = 0; t < s - 1e-6; t += 1 / 60) g.advance(Math.min(1 / 60, s - t), { draw: true }); }, every);
    await presented(p.tab);   // (the frame just drawn on the screen: tests/browser/lib.mjs)
    shots.push((await p.tab.screenshot({ type: 'png' })).toString('base64'));
  }
  const proof = await p.tab.evaluate(() => { const L = __drover.lab; if (!L || !L.q) return null; const Q = L.proofQ || L.q; return { slide: L.slide.map(v => +v.toFixed(3)), touches: Q.touch.map(t => [t.leg, +t.t.toFixed(3)]), gait: Q.gait }; });
  // the sheet: the frames in a grid, each numbered, composed in the page itself
  const sheet = await p.tab.evaluate(async ({ shots, cols, W, H }) => {
    const rows = Math.ceil(shots.length / cols), c = document.createElement('canvas'); c.width = cols * W; c.height = rows * H; const g = c.getContext('2d');
    for (let i = 0; i < shots.length; i++) { const img = new Image(); img.src = 'data:image/png;base64,' + shots[i]; await img.decode(); g.drawImage(img, (i % cols) * W, Math.floor(i / cols) * H); g.fillStyle = '#000a'; g.fillRect((i % cols) * W, Math.floor(i / cols) * H, 26, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(String(i), (i % cols) * W + 4, Math.floor(i / cols) * H + 12); }
    return c.toDataURL('image/png').split(',')[1];
  }, { shots, cols, W, H });
  writeFileSync(out, Buffer.from(sheet, 'base64'));
  if (p.errors.length) throw new Error(p.errors.slice(0, 3).join(' | '));
  return proof;
});
console.log(path.relative(ROOT, out));
if (result) console.log(JSON.stringify(result));
