#!/usr/bin/env node
// covers.mjs: three screenshots per edition (Catalogue v1), taken big as 52in1's catalogue asks: a 960 × 720 window at
// device scale 2, a baseline JPEG at quality 90 (1920 × 1440); the hub makes the wall's 640 × 480 copy itself. Each edition's own page from package/, outside a session, in English. 0.jpg the title (the edition's
// mode highlighted); 1.jpg and 2.jpg play: each edition's shots are scripted below. Writes build/covers.json (sizes).
//   node build/covers.mjs [edition ...]
import { mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PKG = path.join(ROOT, 'package');
const EDS = JSON.parse(readFileSync(path.join(ROOT, 'build', 'editions.json'), 'utf8'));
const only = process.argv.slice(2);
/** each edition's play shots, staged in the page and played in the game's own fixed steps (the loop stopped), so a
 *  cover is the same picture every time: { go: [scene, data], hour (Story only), place: [m, n, yaw] (Jo, metres),
 *  ride: true (on Juniper), orbit (the camera turned round Jo, radians), hold: [actions], secs (of play) } */
const SHOTS = {
  story: [{ go: ['story', {}], hold: [], secs: 1.2 },   // (the opening: the camp at first light, the outfit at the fire)
    { go: ['story', {}], hour: 18.4, place: [1160, 1040.5, 0], ride: true, hold: ['mvUp'], secs: 1.6, orbit: -.35 }],   // (into Tallow Springs at sundown)
  mail: [{ go: ['stage', { mode: 'mail', session: false }], hold: ['mvUp', 'sprint'], secs: 2.2 },
    { go: ['story', {}], hour: 16.9, place: [600, 880, -2.57], ride: true, hold: ['mvUp', 'sprint'], secs: 3, orbit: .7 }],   // (an afternoon ride toward Anvil Butte)
  posse: [{ go: ['stage', { mode: 'posse', session: false }], hold: ['mvUp'], secs: 2.5 },
    { go: ['story', {}], hour: 17.8, place: [960, 865, -2.39], ride: true, hold: ['mvUp'], secs: 2.5, orbit: .8 }],   // (Bitter Ford late in the day)
  showdown: [{ go: ['stage', { mode: 'showdown', session: false }], hold: ['mvUp', 'sprint'], secs: 2.5 },
    { go: ['story', {}], hour: 21.2, place: [1262, 1040.5, 3.14], hold: ['mvUp'], secs: 1.2, orbit: .45, drawn: true }]   // (the street at night, the gun out)
};
const srv = await serve(PKG);
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const report = [];
try {
  for (const e of EDS) {
    if (only.length && !only.includes(e.edition)) continue;
    const ctx = await browser.newContext({ viewport: { width: 960, height: 720 }, deviceScaleFactor: 2 });
    const tab = await ctx.newPage(); const errors = [];
    tab.on('pageerror', x => errors.push(x.message)); tab.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await tab.goto(`${srv.url}/games/${e.folder}/index.html?lang=en`);
    await tab.waitForFunction(() => globalThis.__drover && __drover.game.sceneName === 'title', null, { timeout: 120000 });
    await tab.waitForTimeout(2500);
    const dir = path.join(PKG, 'covers', e.slug); mkdirSync(dir, { recursive: true });
    const shot = async n => { const f = path.join(dir, n + '.jpg'); await tab.screenshot({ path: f, type: 'jpeg', quality: 90 }); report.push({ edition: e.edition, file: path.relative(ROOT, f), bytes: statSync(f).size }); };
    await shot(0);
    let n = 1;
    for (const s of SHOTS[e.edition]) {
      await tab.evaluate(g => __drover.game.go(g[0], g[1], { fade: 0 }), s.go);
      await tab.waitForFunction(sc => __drover.game.sceneName === sc, s.go[0], { timeout: 60000 });
      await tab.evaluate(s => {
        const g = __drover.game, I = g.input, M = 16, run = (secs, every = 6) => { for (let k = 0, n = Math.round(secs * 60); k < n; k++) g.advance(1 / 60, { draw: k % every === 0 }); };
        g.stop(); run(.5);
        if (s.go[0] === 'story') {
          const S = __drover.story, P = S.players[0], r = P.rider, w = S.world;
          if (s.hour !== undefined) S.clock.t = Math.floor(S.clock.t / 1200) * 1200 + s.hour * 50;
          if (s.place) { r.place(s.place[0] * M, s.place[1] * M, s.place[2]); P.cam.yaw = P.cam.base = s.place[2]; }
          if (s.ride && r.horse) { r.horse.place(r.x + Math.cos(r.yaw + Math.PI / 2) * 1.2 * M, r.y + Math.sin(r.yaw + Math.PI / 2) * 1.2 * M, r.yaw); run(.1); r.mount(w); run(1.4); }
          if (s.drawn) { I.hold('aim'); run(.6); }
          run(.4);
        } else run(3.6);   // (a round: past its countdown)
        for (const a of s.hold) I.hold(a);
        run(s.secs * .6);
        if (s.go[0] === 'story' && s.orbit) { const P = __drover.story.players[0]; P.cam.orbit = s.orbit; }
        run(s.secs * .4);
        for (const a of s.hold) I.hold(a, false);
      }, s);
      for (let k = 0; k < 2; k++) await tab.evaluate(() => { __drover.game.advance(1e-6, { draw: true }); return new Promise(r => requestAnimationFrame(() => setTimeout(r, 40))); });   // (the last frame on the screen)
      await shot(n++);
      await tab.evaluate(() => { const I = __drover.game.input; I.hold('aim', false); __drover.game.start && __drover.game.start(); });
    }
    if (errors.length) throw new Error(e.edition + ': ' + errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
writeFileSync(path.join(ROOT, 'build', 'covers.json'), JSON.stringify(report, null, 2) + '\n');
for (const r of report) console.log(r.file, r.bytes);
