#!/usr/bin/env node
// playshots.mjs: the basin as it is played, through the game's own camera (the chase camera behind Jo), for the look
// review of G5: riding out of camp, the town street on foot, the ford at a gallop, hunting on the grass, the Notch's
// mouth at dusk, the line camp, the windmill, a night ride by the creek. One sheet.
//   node build/playshots.mjs [--out evidence/g5/play.png]
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { session, open, scene, presented } from '../tests/browser/lib.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
const out = path.join(ROOT, opt('out', 'evidence/g5/play.png')), W = +opt('w', 960), H = +opt('h', 540), cols = 2;
// [label, Jo at (m, n), heading (rad), riding, hour, the camera's orbit off her back]
const SHOTS = [
  ['riding out of camp, morning', [700, 1236], -.5, true, 8.5, .35],
  ['Tallow Springs on foot, noon', [1170, 1043], 0, false, 12.5, .25],
  ['crossing Bitter Ford', [918, 840], -.9, true, 10.5, .6],
  ['on the grass, stalking a herd', [880, 1340], -.3, false, 16, .3, 'herd'],
  ['the mouth of Gallows Notch, dusk', [1585, 486], -.66, true, 19.2, .15],
  ["Strand's line camp", [1158, 1650], -.9, true, 14, .3],
  ["Pike's Windmill", [1515, 1440], -.7, false, 17.6, .4],
  ['by the creek at night', [640, 1180], 1.6, true, 22, .3]
];
mkdirSync(path.dirname(out), { recursive: true });
await session(ROOT, async ({ browser, url }) => {
  const p = await open(browser, `${url}/drover/index.html`, { width: W, height: H });
  await scene(p.tab, 'title');
  await p.tab.evaluate(() => { const g = My3D2dge.current; g.stop(); g.go('story', {}, { fade: 0 }); g.advance(.3, { draw: true }); });
  const shots = [];
  for (const [label, [m, n], yaw, riding, h, orbit, extra] of SHOTS) {
    await p.tab.evaluate(([m, n, yaw, riding, h, orbit, extra]) => {
      const g = My3D2dge.current, S = __drover.story, M = 16, P = S.players[0], r = P.rider, I = g.input; S.clock.t = h * 50; S.clock.rainOverride = 0;
      if (r.riding) { I.tap('use'); for (let k = 0; k < 60; k++) g.advance(1 / 60); }
      r.place(m * M, n * M, yaw); r.horse.place(m * M + Math.cos(yaw + 1.6) * 1.3 * M, n * M + Math.sin(yaw + 1.6) * 1.3 * M, yaw); for (let k = 0; k < 10; k++) g.advance(1 / 60);
      if (riding) { I.tap('use'); for (let k = 0; k < 75; k++) g.advance(1 / 60); }
      P.cam.yaw = yaw + orbit; P.cam.base = yaw; P.cam.orbit = orbit; P.cam.pitch = -.06;
      if (extra === 'herd') {   // (the herd the wildlife keeps 180-340 m off, brought ahead for the picture, grazing: Jo crouched, as a hunter stalks, so they let her within 38 m)
        I.tap('crouch'); for (let k = 0; k < 20; k++) g.advance(1 / 60);
        for (let k = 0; k < 40 && !S.wild.animals.some(a => a.kind === 'pronghorn' && a.alive); k++) g.advance(.25);
        S.wild.animals.filter(a => a.kind === 'pronghorn' && a.alive).forEach((a, i) => { const d = (46 + (i % 3) * 4) * M, sd = ((i % 4) - 1.5) * 3.5 * M, X = r.x + Math.cos(yaw) * d - Math.sin(yaw) * sd, Y = r.y + Math.sin(yaw) * d + Math.cos(yaw) * sd; a.x = X; a.y = Y; a.z = S.world.ground(X, Y); a.yaw = yaw + 2 + i; });
      }
      for (let k = 0; k < 45; k++) g.advance(1 / 30, { draw: true });
    }, [m, n, yaw, riding, h, orbit, extra]);
    await presented(p.tab);
    shots.push({ label, png: (await p.tab.screenshot({ type: 'png' })).toString('base64') });
  }
  const sheet = await p.tab.evaluate(async ({ shots, W, H, cols }) => {
    const c = document.createElement('canvas'); c.width = cols * W; c.height = Math.ceil(shots.length / cols) * (H + 20); const g = c.getContext('2d');
    for (let i = 0; i < shots.length; i++) { const img = new Image(); img.src = 'data:image/png;base64,' + shots[i].png; await img.decode(); const x = (i % cols) * W, y = Math.floor(i / cols) * (H + 20); g.drawImage(img, x, y);
      g.fillStyle = '#1a1a1a'; g.fillRect(x, y + H, W, 20); g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.fillText(shots[i].label, x + 8, y + H + 14); }   // (the caption in a band under the shot, never over the HUD)
    return c.toDataURL('image/png').split(',')[1];
  }, { shots, W, H, cols });
  writeFileSync(out, Buffer.from(sheet, 'base64'));
  console.log(path.relative(ROOT, out), shots.length + ' shots', p.errors.slice(0, 3));
});
