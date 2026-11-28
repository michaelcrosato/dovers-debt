#!/usr/bin/env node
// ridestrip.mjs: the ride as the player sees it: Jo mounts Juniper, spurs up through the gaits to a gallop, turns
// right and pulls up; the chase camera, the HUD's horse rings and the dust, a frame every 0.3 s. Deterministic (fixed
// steps, the game's own input actions).   node build/ridestrip.mjs [--out evidence/anim/ride-chase.png]
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { session, open, scene, presented } from '../tests/browser/lib.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
const cine = a.includes('--cine'), out = path.join(ROOT, opt('out', cine ? 'evidence/anim/ride-cine.png' : 'evidence/anim/ride-chase.png')), W = 560, H = 315, cols = 6;
mkdirSync(path.dirname(out), { recursive: true });
// what happens before each frame (the frame index → the input changes), then 0.3 s of play
const PLAN = { 0: ['use'], 3: ['+mvUp'], 4: ['sprint'], 5: ['sprint'], 6: ['sprint', '+sprint'], 10: ['+mvRight'], 13: ['-mvRight'], 15: ['-sprint', '-mvUp', '+mvDown'] };
// --cine: the cinematic camera from frame 6 (the camera key), held through its three shots (a frame every 1.2 s there:
// each frame is labelled with its time)
if (cine) Object.assign(PLAN, { 6: ['sprint', '+sprint', 'camera'], 10: [], 13: [], 15: [] });
await session(ROOT, async ({ browser, url }) => {
  const p = await open(browser, `${url}/drover/index.html`, { width: W, height: H });
  await scene(p.tab, 'title');
  await p.tab.addStyleTag({ content: '#e3-corner, .esh-nav, .esh-hb { display: none !important }' });
  await p.tab.evaluate(() => { const g = My3D2dge.current, S = __drover.story, M = 16; g.stop(); g.go('story', {}, { fade: 0 }); g.advance(.3);
    const r = S.players[0].rider; r.horse.place(r.x + 1.1 * M, r.y + .4 * M); r.horse.yaw = r.yaw; for (let k = 0; k < 10; k++) g.advance(1 / 30, { draw: true }); });
  const shots = [], info = []; let clock = 0;
  for (let i = 0; i < 18; i++) {
    const cineSlow = cine && i > 6;
    const r = await p.tab.evaluate(([acts, cineSlow]) => { const g = My3D2dge.current, I = g.input;
      for (const a of acts || []) { if (a[0] === '+') I.hold(a.slice(1), true); else if (a[0] === '-') I.hold(a.slice(1), false); else I.tap(a); }
      for (let k = 0; k < (cineSlow ? 72 : 18); k++) g.advance(1 / 60, { draw: true });
      const r = __drover.story.players[0].rider; return { riding: r.riding, gait: r.gait, speed: Math.round(r.speed) }; }, [PLAN[i], cineSlow]);
    await presented(p.tab);   // (the frame just drawn on the screen: tests/browser/lib.mjs)
    clock += cineSlow ? 1.2 : .3; r.t = clock; info.push(r); shots.push((await p.tab.screenshot({ type: 'png' })).toString('base64'));
  }
  const sheet = await p.tab.evaluate(async ({ shots, cols, W, H, info }) => {
    const rows = Math.ceil(shots.length / cols), c = document.createElement('canvas'); c.width = cols * W; c.height = rows * H; const g = c.getContext('2d');
    for (let i = 0; i < shots.length; i++) { const img = new Image(); img.src = 'data:image/png;base64,' + shots[i]; await img.decode(); const x = (i % cols) * W, y = Math.floor(i / cols) * H; g.drawImage(img, x, y); g.fillStyle = '#000a'; g.fillRect(x, y, 210, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(`${i}  t ${info[i].t.toFixed(1)} s  gait ${info[i].gait}  ${(info[i].speed / 16).toFixed(1)} m/s`, x + 4, y + 12); }
    return c.toDataURL('image/png').split(',')[1];
  }, { shots, cols, W, H, info });
  writeFileSync(out, Buffer.from(sheet, 'base64'));
  console.log(path.relative(ROOT, out), JSON.stringify(info.map(i => i.gait)), p.errors.slice(0, 2));
});
