#!/usr/bin/env node
// fightstrip.mjs: gun feedback, frame by frame (1/30 s): Jo aims at a gunman 15 m off (the double-barrel: 8 m) with his
// back to her and presses fire twice (frames 3 and 14; a press while the gun cycles fires when it can); the strip shows the
// muzzle flash and tracer, the recoil and the view's kick, the hit's stagger and burst, and the fall. Deterministic.
//   node build/fightstrip.mjs [--weapon revolver] [--out evidence/anim/fight-revolver.png] [--mounted]
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { session, open, scene, presented } from '../tests/browser/lib.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
const weapon = opt('weapon', 'revolver'), mounted = a.includes('--mounted'), out = path.join(ROOT, opt('out', `evidence/anim/fight-${weapon}${mounted ? '-mounted' : ''}.png`));
const W = 720, H = 405, cols = 5, N = 30;
mkdirSync(path.dirname(out), { recursive: true });
await session(ROOT, async ({ browser, url }) => {
  const p = await open(browser, `${url}/drover/index.html`, { width: W, height: H });
  
  await scene(p.tab, 'title');
  await p.tab.addStyleTag({ content: '#e3-corner, .esh-nav, .esh-hb, .dd-bl, .dd-tl { display: none !important }' });
  await p.tab.evaluate(([weapon, mounted]) => {
    const g = My3D2dge.current, S = __drover.story; g.stop(); g.go('story', {}, { fade: 0 }); g.advance(.3);
    S.clock.t = Math.floor(S.clock.t / 1200) * 1200 + 10 * 50; g.advance(.05);   // (mid-morning: the chapter opens at first light, into the sun)
    const P = S.players[0], r = P.rider, M = 16; P.arms.has.add(weapon); P.arms.equip(weapon); P.arms.ammo.shells = 12;
    if (mounted) { r.horse.place(r.x + 1.5 * M, r.y, -.6); g.advance(.05); r.mount(S.world); g.advance(1.2); }   // (the horse headed so the man is ahead and to her right)
    const D = weapon === 'shotgun' ? 8 : 15;   // (the double-barrel at its own range: close)
    const [t] = S.spawnGang(1, [r.x + D * M, r.y + 2 * M], { state: 'idle', spread: 0, hp: 90 }); t.r.place(r.x + D * M, r.y + 2 * M, 0); window.__t = t;   // (his back to her)
    // the view turned onto his chest through the camera's own orbit and pitch, as a player's hand would, then held there
    const settle = () => { const c = P.cam.pose; if (!c) return; const want = Math.atan2(t.r.y - c.y, t.r.x - c.x), wp = Math.atan2(t.r.z + 17 - c.z, Math.hypot(t.r.x - c.x, t.r.y - c.y)); P.cam.orbit += My3D2dge.angDiff(c.yaw, want); P.cam.pitch += (wp - c.pitch) * .8; };
    g.input.hold('aim'); for (let k = 0; k < 40; k++) { settle(); g.advance(1 / 30, { draw: true }); }
    // (during the shots, a hand following him: the yaw at most 0.04 rad a frame, the pitch held on his chest without
    //  taking out the view's kick, which is the camera's own)
    window.__track = () => { const c = P.cam.pose; if (!c || !t.r.alive) return; const want = Math.atan2(t.r.y - c.y, t.r.x - c.x), wp = Math.atan2(t.r.z + 17 - c.z, Math.hypot(t.r.x - c.x, t.r.y - c.y)); P.cam.orbit += Math.max(-.04, Math.min(.04, My3D2dge.angDiff(c.yaw, want))); P.cam.pitch += (wp - (c.pitch - (P.cam.kickX || 0))) * .5; };
  }, [weapon, mounted]);
  const shots = [];
  const zones = [];
  for (let i = 0; i < N; i++) {
    await p.tab.evaluate(i => { const g = My3D2dge.current, S = __drover.story; if (!window.__hooked) { window.__hooked = []; const f0 = S.combat.o.onHit; S.combat.o.onHit = h => { if (h.shooter === S.players[0].rider) window.__hooked.push(h.zone + ' ' + Math.round(h.dmg)); return f0(h); }; }
      if (i === 3 || i === 14) g.input.tap('fire'); for (let k = 0; k < 2; k++) { window.__track(); g.advance(1 / 60, { draw: true }); } }, i);
    await presented(p.tab);   // (the frame just drawn on the screen: tests/browser/lib.mjs)
    if (i % 1 === 0) shots.push((await p.tab.screenshot({ type: 'png' })).toString('base64'));
  }
  const res = await p.tab.evaluate(() => ({ hp: Math.round(window.__t.r.hp), alive: window.__t.r.alive, hits: window.__hooked }));
  const sheet = await p.tab.evaluate(async ({ shots, cols, W, H }) => {
    const rows = Math.ceil(shots.length / cols), c = document.createElement('canvas'); c.width = cols * W; c.height = rows * H; const g = c.getContext('2d');
    for (let i = 0; i < shots.length; i++) { const img = new Image(); img.src = 'data:image/png;base64,' + shots[i]; await img.decode(); g.drawImage(img, (i % cols) * W, Math.floor(i / cols) * H); g.fillStyle = '#000a'; g.fillRect((i % cols) * W, Math.floor(i / cols) * H, 26, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(String(i), (i % cols) * W + 4, Math.floor(i / cols) * H + 12); }
    return c.toDataURL('image/png').split(',')[1];
  }, { shots, cols, W, H });
  writeFileSync(out, Buffer.from(sheet, 'base64'));
  console.log(path.relative(ROOT, out), JSON.stringify(res), p.errors.slice(0, 2));
});
