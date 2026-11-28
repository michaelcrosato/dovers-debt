#!/usr/bin/env node
// dayshots.mjs: the same view of the basin through the day (S12): the sky, the sun's light and shadows, the fog, rain.
//   node build/dayshots.mjs [--out evidence/g4/day.png]
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { session, open, scene, presented } from '../tests/browser/lib.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
const out = path.join(ROOT, opt('out', 'evidence/g4/day.png')), W = 480, H = 270, cols = 4;
const HOURS = [[5.4, 0], [6.5, 0], [9, 0], [12.5, 0], [17, 0], [18.6, 0], [19.6, 0], [21, 0], [1, 0], [10, 1], [14, .6], [20, 1]];
mkdirSync(path.dirname(out), { recursive: true });
await session(ROOT, async ({ browser, url }) => {
  const p = await open(browser, `${url}/drover/index.html`, { width: W, height: H });
  await scene(p.tab, 'title');
  await p.tab.addStyleTag({ content: '#e3-corner, .dd-bl, .dd-tl, .dd-tr, .dd-prompts, .dd-cross, .dd-center { display: none !important }' });   // (the HUD's panels hidden: the rain layer stays)
  await p.tab.evaluate(() => { const g = My3D2dge.current; g.stop(); g.go('story', {}, { fade: 0 }); g.advance(.3, { draw: true }); });
  const shots = [];
  for (const [h, rain] of HOURS) {
    await p.tab.evaluate(([h, rain]) => { const g = My3D2dge.current, S = __drover.story, P = S.players[0]; S.clock.t = (h % 24) * 50; S.clock.rainOverride = rain || null; P.cam.orbit = .5; P.cam.pitch = -.05; for (let k = 0; k < 20; k++) g.advance(1 / 30, { draw: true }); }, [h, rain]);
    await presented(p.tab);
    shots.push({ h, rain, png: (await p.tab.screenshot({ type: 'png' })).toString('base64') });
  }
  const sheet = await p.tab.evaluate(async ({ shots, cols, W, H }) => {
    const rows = Math.ceil(shots.length / cols), c = document.createElement('canvas'); c.width = cols * W; c.height = rows * H; const g = c.getContext('2d');
    for (let i = 0; i < shots.length; i++) { const img = new Image(); img.src = 'data:image/png;base64,' + shots[i].png; await img.decode(); const x = (i % cols) * W, y = Math.floor(i / cols) * H; g.drawImage(img, x, y); g.fillStyle = '#000a'; g.fillRect(x, y, 120, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif'; const h = shots[i].h; g.fillText(`${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}${shots[i].rain ? '  rain ' + shots[i].rain : ''}`, x + 4, y + 12); }
    return c.toDataURL('image/png').split(',')[1];
  }, { shots, cols, W, H });
  writeFileSync(out, Buffer.from(sheet, 'base64'));
  console.log(path.relative(ROOT, out), p.errors.slice(0, 3));
});
