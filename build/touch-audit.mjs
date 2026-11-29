// touch-audit.mjs: the touch controls on emulated phones (TOUCH-PLAN.md §2): the game's states, upright and on its
// side, real touches through CDP; a screenshot of each state and its measurements (every thumb target and its size, the
// HUD's boxes and what overlaps, the buttons in the move stick's half, the camera's horizontal field of view).
//   node build/touch-audit.mjs        the dev page (drover/index.html); writes tmp/touch-audit/*.png and report.json
// A probe, not a pass or fail: the verify's touch stage holds the bar (TOUCH-PLAN.md §7).
import { chromium, devices } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';
import { GL } from '../tests/browser/lib.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'tmp/touch-audit') + '/';
import { mkdirSync, writeFileSync } from 'node:fs'; mkdirSync(OUT, { recursive: true });
const srv = await serve(ROOT), browser = await chromium.launch({ args: GL });
const wait = ms => new Promise(r => setTimeout(r, ms)), report = [];
const PHONES = [['pixel7', devices['Pixel 7']], ['se', devices['iPhone SE']]];
try {
  for (const [pname, D] of PHONES) for (const up of [true, false]) {
    if (pname === 'se' && !up) continue;
    const vp = up ? D.viewport : { width: D.viewport.height, height: D.viewport.width }, tag = `${pname}-${up ? 'up' : 'side'}`;
    const ctx = await browser.newContext({ ...D, viewport: vp, screen: vp, deviceScaleFactor: 1 }), tab = await ctx.newPage(), errors = [];
    tab.on('pageerror', e => errors.push(e.message));
    await tab.goto(srv.url + '/drover/index.html');
    await tab.waitForFunction(() => globalThis.__drover && __drover.game.sceneName === 'title', null, { timeout: 120000 }); await wait(1200);
    const cdp = await ctx.newCDPSession(tab), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
    const tap = async (x, y, id = 9) => { await touch('touchStart', [[x, y, id]]); await wait(70); await touch('touchEnd', [[x, y, id]]); };
    // measurements: every visible interactive thing and HUD box, overlaps between HUD boxes and buttons, thumb sizes, the camera's view
    const measure = name => tab.evaluate(n => {
      const R = e => { const q = e.getBoundingClientRect(); return { x0: Math.round(q.left), y0: Math.round(q.top), x1: Math.round(q.right), y1: Math.round(q.bottom) }; };
      const vis = e => { const q = e.getBoundingClientRect(); const s = getComputedStyle(e); return q.width > 0 && q.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .05 && !e.closest('[hidden]'); };
      const boxes = {};
      for (const [k, sel] of Object.entries({ objective: '.dd-hud:not([hidden]) .dd-tl', money: '.dd-hud:not([hidden]) .dd-tr', radar: '.dd-hud:not([hidden]) .dd-bl', prompts: '.dd-hud:not([hidden]) .dd-prompts', say: '.dd-hud:not([hidden]) .dd-say', panel: '.dd-panel', wheel: '.dd-wheel', touchbox: '[data-sys=touch]', menu: '[aria-label=Menu]', focus: '.dd-focustag' })) { const e = document.querySelector(sel); if (e && vis(e) && (e.childElementCount || e.textContent.trim() || k === 'touchbox' || k === 'menu')) boxes[k] = R(e); }
      const btns = [...document.querySelectorAll('[data-sys=touch] button, .dd-prompt, .dd-panel-row, .dd-panel-foot .act, .dd-wedge, [aria-label=Menu], .dd-menu button')].filter(vis).map(e => ({ k: e.dataset.act || e.className.split(' ')[0] || e.tagName, t: e.textContent.trim().slice(0, 18), ...R(e) }));
      const small = btns.filter(b => b.x1 - b.x0 < 44 || b.y1 - b.y0 < 44).map(b => `${b.k} "${b.t}" ${b.x1 - b.x0}x${b.y1 - b.y0}`);
      const ov = (a, b) => a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.y0 < b.y1 - 1 && a.y1 > b.y0 + 1;
      const overlaps = []; const ks = Object.keys(boxes).filter(k => !['panel', 'wheel', 'focus'].includes(k));
      for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) if (ov(boxes[ks[i]], boxes[ks[j]])) overlaps.push(ks[i] + '×' + ks[j]);
      const tb = btns.filter(b => b.k && document.querySelector('[data-sys=touch] button[data-act="' + b.k + '"]'));
      for (const b of tb) for (const k of ['objective', 'money', 'radar', 'prompts', 'say']) if (boxes[k] && ov(b, boxes[k])) overlaps.push(b.k + '×' + k);
      const W = innerWidth, H = innerHeight, cam = __drover.game && globalThis.My3D2dge ? null : null;
      const w = (__drover.story.world || (__drover.stage && __drover.stage.world)); const pose = w && w.camera && w.camera.fixed;
      const vfov = pose && pose.fov ? pose.fov : null, hfov = vfov ? Math.round(2 * Math.atan(Math.tan(vfov * Math.PI / 360) * W / H) * 180 / Math.PI) : null;
      const leftHalf = tb.filter(b => b.x0 < W / 2).map(b => b.k);
      const tops = tb.length ? Math.min(...tb.map(b => b.y0)) : null;
      return { state: n, scene: __drover.game.sceneName, W, H, vfov, hfov, buttons: tb.map(b => b.t || b.k).join(' '), nButtons: tb.length, buttonsTop: tops, buttonsInLeftHalf: leftHalf, prompts: btns.filter(b => b.k === 'dd-prompt').map(b => b.t), small: small.slice(0, 8), overlaps: [...new Set(overlaps)], boxes };
    }, name);
    const shot = async name => { await tab.screenshot({ path: OUT + `${tag}-${name}.png` }); const m = await measure(name); m.phone = tag; report.push(m); };
    await shot('title');
    { const q = await tab.evaluate(() => { const r = document.querySelector('.dd-menu button').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await tap(q[0], q[1]); }
    await tab.waitForFunction(() => __drover.game.sceneName === 'story', null, { timeout: 60000 }); await wait(4000);
    await shot('start');
    // beside a person, not aiming: what a touch player is offered
    await tab.evaluate(() => { const S = __drover.story, r = S.players[0].rider, q = S.camp.folk.find(f => /hattie/i.test(f.name || '')) || S.camp.folk[0]; r.place(q.x - 2.2 * 16, q.y, 0); S.players[0].cam.orbit = 0; S.players[0].cam.base = 0; S.players[0].cam.yaw = 0; });
    await wait(1500); await shot('near-person');
    // AIM toggled at that person (focus): the verbs
    { const a = await tab.evaluate(() => { const b = document.querySelector('[data-sys=touch] button[data-act=aim]'); const q = b && b.getBoundingClientRect(); return q ? [q.x + q.width / 2, q.y + q.height / 2] : null; }); if (a) { await tap(a[0], a[1]); await wait(900); await shot('focus-person'); await tap(a[0], a[1]); await wait(500); } }
    // something said and a note at once
    await tab.evaluate(() => { const p = __drover.story.players[0]; p.say = { name: 'npc.hattie', line: 'talk.bump', t: 6 }; p.note = 'note.whistle_far'; p.noteT = 6; });
    await wait(600); await shot('say-note');
    // the satchel, the map, the journal
    await tab.evaluate(() => { __drover.story.trade.openSatchel(__drover.story.players[0]); }); await wait(800); await shot('satchel');
    await tab.evaluate(() => { const S = __drover.story; if (S.trade.panel) S.trade.panel.close(); }); await wait(300);
    await tab.evaluate(() => { __drover.story.want = 'map'; }); await wait(900); await shot('map');
    await tab.evaluate(() => { const S = __drover.story; if (S.mapPanel) S.mapPanel.close(); S.want = 'journal'; }); await wait(900); await shot('journal');
    await tab.evaluate(() => { const S = __drover.story; if (S.journal) S.journal.close(); }); await wait(300);
    // the wheel
    { const w = await tab.evaluate(() => { const b = document.querySelector('[data-sys=touch] button[data-act=wheel]'); const q = b && b.getBoundingClientRect(); return q ? [q.x + q.width / 2, q.y + q.height / 2] : null; }); if (w) { await tap(w[0], w[1]); await wait(700); await shot('wheel'); await tap(w[0], w[1]); await wait(500); } }
    // in the saddle, a waypoint far off, riding
    await tab.evaluate(() => { const S = __drover.story, p = S.players[0], r = p.rider; r.horse.place(r.x + 1.4 * 16, r.y, r.yaw); r.mount(S.world); p.waypoint = [r.x + 400 * 16, r.y - 300 * 16]; });
    await wait(1500);
    { const sx = vp.width * .2, sy = vp.height * .7; await touch('touchStart', [[sx, sy, 1]]); for (let k = 1; k <= 6; k++) { await touch('touchMove', [[sx, sy - k * 10, 1]]); await wait(30); }
      const sp = await tab.evaluate(() => { const b = document.querySelector('[data-sys=touch] button[data-act=sprint]'); const q = b && b.getBoundingClientRect(); return q ? [q.x + q.width / 2, q.y + q.height / 2] : null; });
      for (let k = 0; k < 3 && sp; k++) { await touch('touchStart', [[sx, sy - 60, 1], [sp[0], sp[1], 3]]); await wait(70); await touch('touchEnd', [[sp[0], sp[1], 3]]); await wait(500); }
      await wait(1500); await shot('riding'); await touch('touchEnd', [[sx, sy - 60, 1]]); }
    // aiming from the saddle at range
    await tab.evaluate(() => { const S = __drover.story, r = S.players[0].rider; r.dismount(S.world); }); await wait(1200);
    { const a = await tab.evaluate(() => { const b = document.querySelector('[data-sys=touch] button[data-act=aim]'); const q = b && b.getBoundingClientRect(); return q ? [q.x + q.width / 2, q.y + q.height / 2] : null; }); if (a) { await tab.evaluate(() => { __drover.story.players[0].cam.orbit += Math.PI; }); await wait(400); await tap(a[0], a[1]); await wait(900); await shot('aiming'); await tap(a[0], a[1]); await wait(400); } }
    // the rounds: a Mail Run and a quick draw
    await tab.evaluate(() => __drover.game.go('stage', { mode: 'mail', session: false })); await tab.waitForFunction(() => __drover.stage.phase === 'play', null, { timeout: 30000 }).catch(() => {}); await wait(800); await shot('mail');
    await tab.evaluate(() => __drover.game.go('stage', { mode: 'moment', session: false, moment: 'quick-draw', region: 'showdown' })); await tab.waitForFunction(() => __drover.stage.phase === 'play', null, { timeout: 30000 }).catch(() => {}); await wait(800); await shot('quickdraw');
    report.push({ phone: tag, errors: errors.slice(0, 3) });
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); writeFileSync(OUT + 'report.json', JSON.stringify(report, null, 1)); }
