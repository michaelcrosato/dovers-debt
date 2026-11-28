#!/usr/bin/env node
// playtest.mjs: play the Story by hand from a list of key presses, as a blind tester would (G6). What comes back is
// what a player sees and reads: screenshots, and the HUD's own words (the objective, the prompts, who is speaking and
// what they say, the money line, any panel's title and rows), never the game's state. The game runs in its own fixed
// steps while the keys are held (real keyboard events), so a minute of play takes the same game time on a slow
// machine. The browser keeps its profile between runs, so the game's own saves carry a playtest on: end a run with
// { "save": 1 } and start the next from the title with { "load": 1 }.
//   node build/playtest.mjs steps.json [--out tmp/playtest] [--port 8764] [--profile tmp/playtest-profile]
// steps.json: an array of
//   { "new": true }                               New Game: the title's first entry
//   { "load": 1 }                                 load save slot 1
//   { "hold": ["KeyW", "ShiftLeft"], "for": 3 }   hold keys for 3 s of play (add "shot": "name" for a picture taken
//                                                 before they are let go: Sign held, the weapon wheel open)
//   { "tap": "KeyE" }                             press and let go of a key (the game sees one press)
//   { "turn": 0.5 }                               turn the view right by about 0.5 of a half-turn (mouse movement)
//   { "aim": true } / { "aim": false }            hold / let go of the right mouse button (aim, and focus on a person or the horse)
//   { "fire": true }                              click the left mouse button (fire)
//   { "wait": 2 }                                 2 s of play with no key held
//   { "shot": "name" }                            a screenshot (out/name.png) and the HUD's words
//   { "save": 1 }                                 save into slot 1 (the pause menu's Save; slots 0, 1, 2 are its Slot 1, 2, 3)
import path from 'node:path';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { GL } from '../tests/browser/lib.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
const out = path.join(ROOT, opt('out', 'tmp/playtest')), steps = JSON.parse(readFileSync(a[0], 'utf8'));
mkdirSync(out, { recursive: true });
const port = +opt('port', 8764), profile = opt('profile', 'tmp/playtest-profile');   // (a second player alongside: its own port and profile)
const srv = await serve(ROOT, { port }), ctx = await chromium.launchPersistentContext(path.join(ROOT, profile), { args: GL, viewport: { width: 1280, height: 720 } });
const tab = ctx.pages()[0] || await ctx.newPage(), errors = [];
tab.on('pageerror', e => errors.push(e.message)); tab.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await tab.goto(`${srv.url}/drover/index.html`);
await tab.waitForFunction(() => globalThis.__drover && __drover.game.sceneName === 'title', null, { timeout: 120000 });
await tab.evaluate(() => My3D2dge.current.stop());
const run = s => tab.evaluate(s => { const g = My3D2dge.current; for (let t = 0; t < s - 1e-9; t += 1 / 60) g.advance(Math.min(1 / 60, s - t), { draw: Math.round(t * 60) % 4 === 0 }); g.advance(1e-6, { draw: true }); }, s);
const words = () => tab.evaluate(() => { const q = s => [...document.querySelectorAll(s)].filter(e => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .05).map(e => e.innerText.trim()).filter(Boolean);
  return { objective: q('.dd-tl'), speech: q('.dd-say'), prompts: q('.dd-prompts'), money: q('.dd-tr'), panel: q('.dd-panel'), screen: q('.dd-screen, #e3-corner') }; });
// a press on the canvas takes the pointer lock (the game's mouse-look). In this headless, software-rendered browser a held
// lock stalls the renderer and grows its memory until the page dies (measured: the JS heap and the game's lists stay
// flat; released, it stops), and the harness turns the view itself ({ turn }), so the lock is let go at once
const unlock = () => tab.evaluate(() => { if (document.pointerLockElement) document.exitPointerLock(); });
const log = [];
for (const st of steps) {
  if (st.new) { await tab.keyboard.press('Enter'); await run(2); }
  if (st.load !== undefined) { await tab.evaluate(k => My3D2dge.current.saves.load(k), st.load); await run(1.5); }
  const snap = async name => { await run(1 / 30); await tab.screenshot({ path: path.join(out, name + '.png') }); const w = await words(); log.push({ shot: name, ...w }); console.log(`[${name}]`, JSON.stringify(w)); };
  if (st.hold) { for (const k of st.hold) await tab.keyboard.down(k); await run(st.for || 1); if (st.shot) await snap(st.shot); for (const k of st.hold) await tab.keyboard.up(k); await run(1 / 30); }   // (with "shot": the picture while the keys are still down: Sign's view, the wheel)
  if (st.tap) { await tab.keyboard.down(st.tap); await run(1 / 30); await tab.keyboard.up(st.tap); await run(1 / 30); }
  if (st.turn) { await tab.evaluate(d => { const c = My3D2dge.World3D.worlds[0].camera; c.mouse[0] += d * 1309; }, st.turn); await run(.2); }   // (the mouse moved: what a captured pointer gives the camera; headless Chromium cannot take the pointer lock)
  if (st.aim !== undefined) { await tab.mouse.move(640, 360); if (st.aim) await tab.mouse.down({ button: 'right' }); else await tab.mouse.up({ button: 'right' }); await unlock(); await run(.1); }
  if (st.fire) { await tab.mouse.move(640, 360); await tab.mouse.down({ button: 'left' }); await unlock(); await run(1 / 30); await tab.mouse.up({ button: 'left' }); await run(1 / 30); }
  if (st.wait) await run(st.wait);
  if (st.save !== undefined) { await tab.evaluate(k => My3D2dge.current.saves.save(k), st.save); await run(.3); }
  if (st.shot && !st.hold) await snap(st.shot);
}
writeFileSync(path.join(out, 'words.json'), JSON.stringify(log, null, 1));
console.log(errors.length ? 'PAGE ERRORS: ' + errors.slice(0, 3).join(' | ') : 'no page errors');
await ctx.close(); await srv.close();
