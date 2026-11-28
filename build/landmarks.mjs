#!/usr/bin/env node
// landmarks.mjs: the places of the basin (notes/design.md §2) at three times of day, from the Story (live: the camp's
// fire, the townsfolk, the lamps), for the look review of G5. One sheet: a row per place, a column per hour.
//   node build/landmarks.mjs [--out evidence/g5/landmarks.png] [--only camp,town]
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { session, open, scene, presented } from '../tests/browser/lib.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
const out = path.join(ROOT, opt('out', 'evidence/g5/landmarks.png')), only = opt('only', ''), W = +opt('w', 960), H = +opt('h', 540);   // (960 × 540: the game draws at half that, 480 × 270, as in a 960-wide window; a real 1280–1920 window is sharper still)
// each place: where the camera stands (metres), how high above the ground there, and what it looks at (metres, height)
const VIEWS = [
  ['camp', 'Three Cottonwoods', [695, 1262, 2.4], [672, 1240, 1.2]],
  ['town', 'Tallow Springs', [1196, 1044, 2.6], [1320, 1030, 5]],
  ['ford', 'Bitter Ford and the trestle', [948, 852, 4], [912, 818, 1.5], false, [8, -7]],
  ['notch', 'Gallows Notch', [1630, 458, 2.5], [1672, 408, 2]],
  ['linecamp', "Strand's line camp", [1158, 1586, 3.5], [1183, 1614, 1.5]],
  ['windmill', "Pike's Windmill", [1512, 1447, 3], [1536, 1420, 5]],
  ['sentinel', 'The Sentinel', [736, 612, 2], [760, 560, 6]],
  ['anvil', 'Anvil Butte', [560, 850, 3], [420, 760, 9], false, [16, 3]],
  ['draw', 'Painted Draw', [862, 1131, 2], [960, 1094, 1]],
  ['bones', 'Bone Flats', [508, 1730, 2], [520, 1722, .2]],
  ['cairn', 'Cairn Hill', [992, 286, 7], [1015, 470, 6]],
  // (close looks, only when asked for by name: the wagon and tents, the ford's water)
  ['wagon', 'the chuck wagon and a tent', [694, 1236, 1.8], [686, 1246, 1.2], true],
  ['water', 'the ford\'s water', [944, 806, 2.2], [926, 822, 0], true]
].filter(v => only ? only.split(',').includes(v[0]) : !v[4]);
const HOURS = [[9, 'morning'], [18.2, 'golden hour'], [21.5, 'night']];
mkdirSync(path.dirname(out), { recursive: true });
await session(ROOT, async ({ browser, url }) => {
  const p = await open(browser, `${url}/drover/index.html`, { width: W, height: H });
  await scene(p.tab, 'title');
  await p.tab.addStyleTag({ content: '#e3-corner, .dd-hud, .dd-screen { display: none !important }' });
  await p.tab.evaluate(() => { const g = My3D2dge.current; g.stop(); g.go('story', {}, { fade: 0 }); g.advance(.3, { draw: true }); });
  const shots = [];
  for (const [id, name, cam, look, , jo] of VIEWS) for (const [h, when] of HOURS) {
    await p.tab.evaluate(([cam, look, h, jo]) => {
      const g = My3D2dge.current, S = __drover.story, w = S.world, M = 16, r = S.players[0].rider;
      const cx = cam[0] * M, cy = cam[1] * M, cz = w.ground(cx, cy) + cam[2] * M, lx = look[0] * M, ly = look[1] * M, lz = w.ground(lx, ly) + look[2] * M;
      // Jo and Juniper stand a little ahead of the camera, off to one side, for the scale
      const yaw = Math.atan2(ly - cy, lx - cx), side = yaw + Math.PI / 2; let [ah, sd] = jo || [9, 6.5]; if (!jo) { let best = 1e9; for (const [a2, s2] of [[9, 6.5], [9, -6.5], [12, 7], [12, -7], [7, 5], [7, -5]]) { const X = cx + Math.cos(yaw) * a2 * M + Math.cos(side) * s2 * M, Y = cy + Math.sin(yaw) * a2 * M + Math.sin(side) * s2 * M, sl = Math.abs(w.ground(X + 2 * M, Y) - w.ground(X - 2 * M, Y)) + Math.abs(w.ground(X, Y + 2 * M) - w.ground(X, Y - 2 * M)); if (sl < best - 2) { best = sl; ah = a2; sd = s2; } } }   // (they stand on the levellest of a few spots near the frame's edge)
      r.place(cx + Math.cos(yaw) * ah * M + Math.cos(side) * sd * M, cy + Math.sin(yaw) * ah * M + Math.sin(side) * sd * M, yaw + Math.PI - .5); r.horse.place(r.x + Math.cos(side) * 2.4 * M, r.y + Math.sin(side) * 2.4 * M, yaw - Math.PI / 2 + .3); r.act2 = null; r.drawn = false; r.carry = null;   // (at the frame's edge, turned to the camera)
      S.clock.t = h * 50; S.clock.rainOverride = 0;
      S.shotCam = { x: cx, y: cy, z: cz, yaw, pitch: Math.atan2(lz - cz, Math.hypot(lx - cx, ly - cy)), roll: 0, fov: 58, near: 2 };
      for (let k = 0; k < 45; k++) g.advance(1 / 30, { draw: true });   // (the scatter and the grass streamed in round the view)
    }, [cam, look, h, jo || null]);
    await presented(p.tab);
    shots.push({ id, name, when, png: (await p.tab.screenshot({ type: 'png' })).toString('base64') });
  }
  const sheet = await p.tab.evaluate(async ({ shots, W, H, n }) => {
    const c = document.createElement('canvas'), cols = n; c.width = cols * W; c.height = Math.ceil(shots.length / cols) * (H + 24); const g = c.getContext('2d');
    for (let i = 0; i < shots.length; i++) { const img = new Image(); img.src = 'data:image/png;base64,' + shots[i].png; await img.decode(); const x = (i % cols) * W, y = Math.floor(i / cols) * (H + 24) + 24; g.drawImage(img, x, y);   // (the caption in a band above the shot, not over it)
      g.fillStyle = '#1a1a1a'; g.fillRect(x, y - 24, W, 24); g.fillStyle = '#fff'; g.font = '15px sans-serif'; g.fillText(shots[i].name + ' · ' + shots[i].when, x + 8, y - 7); }
    return c.toDataURL('image/png').split(',')[1];
  }, { shots, W, H, n: HOURS.length });
  writeFileSync(out, Buffer.from(sheet, 'base64'));
  console.log(path.relative(ROOT, out), shots.length + ' shots', p.errors.slice(0, 3));
});
