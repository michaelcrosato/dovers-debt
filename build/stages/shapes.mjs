// shapes: the picture reaches every edge at four window shapes (16:9, 21:9, 4:3, a phone upright), at the title and in
// play, with no console error (Catalogue v1, "The whole window"); and couch co-op at each shape, two views, one each
// (52in1's Catalogue v1, Playing together, On one device: "a split screen gives each player a view of their own at
// every window shape"), player 2 joining on a (fake) controller with Start
import { readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { session, open, scene } from '../../tests/browser/lib.mjs';
const SHAPES = [[1600, 900], [2100, 900], [1200, 900], [390, 844]];
export default async ({ ROOT, quick }) => {
  const eds = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')), echo = []; let ok = true;
  const out = path.join(ROOT, 'evidence/shapes'); mkdirSync(out, { recursive: true });
  await session(path.join(ROOT, 'package'), async ({ browser, url }) => {
    for (const e of quick ? eds.slice(0, 1) : eds) for (const [w, h] of SHAPES) {
      const p = await open(browser, `${url}/games/${e.folder}/index.html`, { width: w, height: h });
      await scene(p.tab, 'title'); await p.tab.waitForTimeout(1200);
      const cover = async () => p.tab.evaluate(() => { const W = innerWidth, H = innerHeight; return ['view', 'screen'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return Math.round(r.left) <= 0 && Math.round(r.top) <= 0 && Math.round(r.right) >= W && Math.round(r.bottom) >= H; }); });
      const t = await cover();
      const offT = await p.tab.evaluate(() => [...document.querySelectorAll('#ui *')].filter(el => el.offsetParent && el.children.length === 0 && el.textContent.trim()).filter(el => { const b = el.getBoundingClientRect(); return b.width && (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1 || b.top < -1); }).map(el => (el.className || el.tagName) + ': ' + el.textContent.trim().slice(0, 24))); if (offT.length) echo.push(`${e.edition} ${w}x${h}: the title runs off the window: ${offT.slice(0, 3).join('; ')}`);
      await p.tab.evaluate(() => __drover.game.go('story', {})); await scene(p.tab, 'story'); await p.tab.waitForTimeout(1500);
      const s = await cover();
      if (e.edition === 'story') await p.tab.screenshot({ path: path.join(out, `${w}x${h}.png`) });
      let jOk = true;   // (the story edition: a panel at every shape too, the journal, with no text cut off)
      if (e.edition === 'story') { await p.tab.keyboard.press('KeyJ'); await p.tab.waitForTimeout(1000); await p.tab.screenshot({ path: path.join(out, `${w}x${h}-journal.png`) });
        const over = await p.tab.evaluate(() => ([...document.querySelectorAll('.dd-panel')].flatMap(pn => { const P = pn.getBoundingClientRect(); return [...pn.querySelectorAll('*')].filter(el => el.children.length === 0 && el.textContent.trim()).filter(el => { const b = el.getBoundingClientRect(); return b.width && (b.right > P.right + 1 || b.left < P.left - 1); }).map(el => 'outside its panel: ' + el.textContent.trim().slice(0, 24)); })).concat([...document.querySelectorAll('#ui *')].filter(el => el.offsetParent && el.children.length === 0 && el.textContent && (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible')).map(el => el.className + ': ' + el.textContent.slice(0, 30)))), opened = await p.tab.evaluate(() => !!document.querySelector('.dd-panel'));
        jOk = opened && !over.length; if (!jOk) echo.push(`story ${w}x${h}: the journal ${opened ? 'cuts off: ' + over.slice(0, 3).join('; ') : 'did not open'}`); await p.tab.keyboard.press('KeyJ'); }
      const good = t.every(Boolean) && s.every(Boolean) && !p.errors.length && jOk && !offT.length;
      if (!good) { ok = false; echo.push(`${e.edition} ${w}x${h}: title ${t} play ${s} ${p.errors.slice(0, 2).join(' | ')}`); }
      await p.close();
    }
    const FAKEPAD = readFileSync(path.join(ROOT, 'tests/browser/fakepad.js'), 'utf8'), story0 = eds.find(x => x.edition === 'story');
    for (const [w, h] of SHAPES) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } }); await ctx.addInitScript(FAKEPAD);
      const tab = await ctx.newPage(), errors = []; tab.on('pageerror', x => errors.push(x.message)); tab.on('console', m => m.type() === 'error' && errors.push(m.text()));
      await tab.goto(`${url}/games/${story0.folder}/index.html`); await scene(tab, 'title');
      await tab.evaluate(() => __drover.game.go('story', { couch: true })); await scene(tab, 'story'); await tab.waitForTimeout(1500);
      await tab.evaluate(() => window.__pad(1, { buttons: { 9: 1 } })); await tab.waitForTimeout(600);   // (Start held until a frame has read it)
      await tab.waitForFunction(() => __drover.story.riders.length > 1, null, { timeout: 15000 }).catch(() => {});
      await tab.evaluate(() => window.__pad(1, {})); await tab.waitForTimeout(1500);
      const v = await tab.evaluate(() => { const g = __drover.game; return { riders: __drover.story.riders.length, W: g.W, H: g.H, vps: (g.viewports || []).map(p => [p.x, p.y, p.w, p.h]) }; });
      const inside = v.vps.every(([x, y, vw, vh]) => vw > 0 && vh > 0 && x >= 0 && y >= 0 && x + vw <= v.W + 1 && y + vh <= v.H + 1);
      const [a, b] = v.vps, apart = v.vps.length === 2 && (a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1]);
      const share = v.vps.map(([, , vw, vh]) => vw * vh / (v.W * v.H)), good = v.riders === 2 && v.vps.length === 2 && inside && apart && share.every(s => s > .4) && !errors.length;
      if (!good) ok = false;
      await tab.screenshot({ path: path.join(out, `${w}x${h}-couch.png`) });
      echo.push(`couch ${w}x${h}: ${v.riders} riders, ${v.vps.length} views (${v.vps.map(q => q[2] + 'x' + q[3]).join(' and ')} of ${v.W}x${v.H})${good ? '' : ' FAIL'}, ${errors.length ? 'errors: ' + errors[0] : 'no errors'}`);
      await ctx.close();
    }
    // a phone (emulated, on end and on its side, real touches through CDP) plays it (ui/touch.js): the title's entries a
    // thumb's height; a tap on the Story; its buttons on the screen, upright clear of the stick's half; {key:mvUp} says
    // STICK; the stick walks Jo, a finger on the right half turns the view; beside Juniper the prompt is a button a
    // thumb's height clear of the touch buttons, and a tap on it mounts her (SPUR in the saddle); WEAPON and a tap on a
    // weapon takes it; AIM by a tap, the view turned and FIRE meanwhile; the pause menu's Map opens the map and a tap on Close shuts it; a Mail Run by touch (SPUR and
    // JUMP, no FIRE; the stick and SPUR ride); the demo says a tap goes back, and a tap does
    const { devices } = await import('playwright'), story = eds.find(x => x.edition === 'story'), D = devices['Pixel 7'];
    for (const vp of [D.viewport, { width: D.viewport.height, height: D.viewport.width }]) {
      const ctx = await browser.newContext({ ...D, viewport: vp }), tab = await ctx.newPage(), errors = [], bad = [], up = vp.height > vp.width; tab.on('pageerror', x => errors.push(x.message));
      const cdp = await ctx.newCDPSession(tab), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
      const tap = async (x, y, id = 9) => { await touch('touchStart', [[x, y, id]]); await tab.waitForTimeout(70); await touch('touchEnd', [[x, y, id]]); };
      const btns = () => tab.evaluate(() => [...document.querySelectorAll('[data-sys=touch] button[data-act]')].filter(b => b.getBoundingClientRect().width).map(b => { const q = b.getBoundingClientRect(); return { a: b.dataset.act, t: b.textContent, x0: q.left, y0: q.top, x1: q.right, y1: q.bottom }; }));
      const mid = (q) => [(q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2], P = () => tab.evaluate(() => { const p = __drover.story.players[0], r = p.rider; return { x: r.x, y: r.y, orbit: p.cam.orbit, riding: r.riding, cur: p.arms.cur, wheel: p.wheel.isOpen, map: !!__drover.story.mapPanel }; });
      await tab.goto(`${url}/games/${story.folder}/index.html`); await scene(tab, 'title'); await tab.waitForTimeout(1200);
      const t = await tab.evaluate(() => ({ touch: __drover.game.input.touchEnabled, notice: !!document.querySelector('[data-sys=need]'), entries: [...document.querySelectorAll('.dd-menu button')].map(b => b.getBoundingClientRect()).map(q => q.height >= 44 && q.top >= 0 && q.bottom <= innerHeight + 1 && q.right <= innerWidth + 1) }));
      if (!t.touch || t.notice || !t.entries.every(Boolean)) bad.push(`title: touch ${t.touch}, the engine's notice ${t.notice}, entries a thumb's height and on the screen ${t.entries.filter(Boolean).length} of ${t.entries.length}`);
      { const q = await tab.evaluate(() => { const r = document.querySelector('.dd-menu button').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await tap(q[0], q[1]); }
      await tab.waitForFunction(() => __drover.game.sceneName === 'story', null, { timeout: 60000 }).catch(() => {}); await tab.waitForTimeout(3000);
      let B = await btns(); const words = B.map(q => q.t).join(' ');
      const onScreen = B.every(q => q.x0 >= 0 && q.y0 >= 0 && q.x1 <= vp.width + 1 && q.y1 <= vp.height + 1 && q.x1 - q.x0 >= 44), clear = !up || B.every(q => q.x0 >= vp.width / 2);
      if (!['FIRE', 'AIM', 'JUMP', 'RUN', 'WEAPON'].every(w => words.includes(w)) || !onScreen || !clear) bad.push(`buttons: ${words} (${onScreen ? 'on the screen' : 'NOT on the screen'}${clear ? '' : ', in the stick\'s half'})`);
      const stick = await tab.evaluate(() => __drover.game.input.label('mvUp')); if (stick !== 'STICK') bad.push(`{key:mvUp} by touch: ${stick}`);
      const a0 = await P(), sx = vp.width * .22, sy = vp.height * .62, lx = vp.width * .62, ly = vp.height * .3;
      await touch('touchStart', [[sx, sy, 1]]); for (let k = 1; k <= 6; k++) { await touch('touchMove', [[sx, sy - k * 10, 1]]); await tab.waitForTimeout(30); } await tab.waitForTimeout(1500);
      await touch('touchStart', [[sx, sy - 60, 1], [lx, ly, 2]]); for (let k = 1; k <= 8; k++) { await touch('touchMove', [[sx, sy - 60, 1], [lx + k * 15, ly, 2]]); await tab.waitForTimeout(30); }
      await touch('touchEnd', [[lx + 120, ly, 2]]); await touch('touchEnd', [[sx, sy - 60, 1]]); await tab.waitForTimeout(300);
      const a1 = await P(), walked = Math.hypot(a1.x - a0.x, a1.y - a0.y) / 16, turned = Math.abs(a1.orbit - a0.orbit);
      if (walked < 2 || turned < .3) bad.push(`the stick walked ${walked.toFixed(1)} m, the right half turned the view ${turned.toFixed(2)} rad`);
      // AIM by a tap (lit), the view turned meanwhile by the right half, FIRE, a tap to stop (turned away from the camp's people first: a gun's aim, not a focus)
      let aimed = '';
      { await tab.evaluate(() => { __drover.story.players[0].cam.orbit += Math.PI; }); await tab.waitForTimeout(600);
        const B2 = await btns(), am = B2.find(q => q.a === 'aim'), fr = B2.find(q => q.a === 'fire'), st = () => tab.evaluate(() => { const p = __drover.story.players[0]; return { ads: p.rider.ads, shots: p.arms.shots, orbit: p.cam.orbit, lit: document.querySelector('[data-sys=touch] button[data-act=aim]').classList.contains('on') }; });
        if (am && fr) { const s0 = await st(); await tap(...mid(am)); await tab.waitForTimeout(600); const s1 = await st();
          await touch('touchStart', [[lx, ly, 2]]); for (let k = 1; k <= 6; k++) { await touch('touchMove', [[lx + k * 12, ly, 2]]); await tab.waitForTimeout(30); } await touch('touchEnd', [[lx + 72, ly, 2]]);
          await tap(...mid(fr)); await tab.waitForTimeout(400); const s2 = await st(); await tap(...mid(am)); await tab.waitForTimeout(400); const s3 = await st();
          aimed = `a tap on AIM ${s1.ads ? 'aimed' : 'did not aim'}${s1.lit ? ' (lit)' : ''}, the view turned ${Math.abs(s2.orbit - s1.orbit).toFixed(2)} rad meanwhile, FIRE fired ${s2.shots - s0.shots}, a tap ${s3.ads ? 'did not stop it' : 'stopped it'}`;
          if (!s1.ads || !s1.lit || Math.abs(s2.orbit - s1.orbit) < .1 || s2.shots - s0.shots < 1 || s3.ads || s3.lit) bad.push(aimed);
        } else bad.push('no AIM or FIRE'); }
      await tab.evaluate(() => { const r = __drover.story.players[0].rider; r.horse.place(r.x + 1.4 * 16, r.y, r.yaw); }); await tab.waitForTimeout(1200);
      const pr = await tab.evaluate(() => { const d = document.querySelector('.dd-prompt[data-act=use]'); if (!d) return null; const q = d.getBoundingClientRect(); return { x0: q.left, y0: q.top, x1: q.right, y1: q.bottom, text: d.innerText.replace(/\s+/g, ' ') }; });
      B = await btns(); const over = pr && B.some(q => q.x0 < pr.x1 && q.x1 > pr.x0 && q.y0 < pr.y1 && q.y1 > pr.y0);
      if (!pr || pr.y1 - pr.y0 < 44 || over) bad.push(`the mount prompt: ${pr ? pr.text + (over ? ', over a touch button' : '') + ', ' + Math.round(pr.y1 - pr.y0) + ' px tall' : 'none'}`);
      if (pr) { await tap(...mid(pr)); await tab.waitForTimeout(2500); }
      const rd = await P(), spur = (await btns()).some(q => q.t === 'SPUR'); if (!rd.riding || !spur) bad.push(`a tap on the prompt: ${rd.riding ? 'mounted' : 'not mounted'}, ${spur ? 'SPUR' : 'no SPUR'}`);
      await tab.screenshot({ path: path.join(out, `phone-${up ? 'upright' : 'side'}.png`) });
      { const w = (await btns()).find(q => q.a === 'wheel'); if (w) { await tap(...mid(w)); await tab.waitForTimeout(500); }
        const at = await tab.evaluate(() => { const d = document.querySelectorAll('.dd-wedge')[1]; if (!d) return null; const q = d.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }); if (at) { await tap(at[0], at[1]); await tab.waitForTimeout(500); }
        const wv = await P(); if (!w || !at || wv.wheel || wv.cur === rd.cur) bad.push(`the wheel by touch: ${w ? 'WEAPON' : 'no WEAPON'}, ${at ? 'a weapon tapped' : 'no weapons'}, ${wv.wheel ? 'still open' : 'closed'}, ${rd.cur} to ${wv.cur}`); }
      { const m = await tab.evaluate(() => { const b = document.querySelector('[aria-label=Menu]'); const q = b && b.getBoundingClientRect(); return q ? [q.x + q.width / 2, q.y + q.height / 2] : null; }); if (m) { await tap(m[0], m[1]); await tab.waitForTimeout(800); }
        const mp = await tab.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Map'); const q = b && b.getBoundingClientRect(); return q ? [q.x + q.width / 2, q.y + q.height / 2] : null; }); if (mp) { await tap(mp[0], mp[1]); await tab.waitForTimeout(800); }
        const opened = (await P()).map, cl = await tab.evaluate(() => { const f = [...document.querySelectorAll('.dd-panel-foot .act')].pop(); const q = f && f.getBoundingClientRect(); return q && q.bottom <= innerHeight + 1 ? [q.x + q.width / 2, q.y + q.height / 2] : null; });
        if (cl) { await tap(cl[0], cl[1]); await tab.waitForTimeout(600); } const shut = !(await P()).map;
        if (!m || !mp || !opened || !cl || !shut) bad.push(`the menu's Map: ${m ? 'menu' : 'no menu button'}, ${mp ? 'Map' : 'no Map'}, ${opened ? 'opened' : 'not opened'}, ${cl ? 'Close on the screen' : 'Close off the screen'}, ${shut ? 'shut' : 'not shut'}`); }
      await tab.evaluate(() => __drover.game.go('stage', { mode: 'mail', session: false })); await scene(tab, 'stage'); await tab.waitForFunction(() => __drover.stage.phase === 'play', null, { timeout: 30000 }).catch(() => {}); await tab.waitForTimeout(300);
      { const rw = (await btns()).map(q => q.t).join(' '), r0 = await tab.evaluate(() => [__drover.stage.me.x, __drover.stage.me.y]), sp = (await btns()).find(q => q.t === 'SPUR');
        await touch('touchStart', [[sx, sy, 1]]); for (let k = 1; k <= 6; k++) { await touch('touchMove', [[sx, sy - k * 10, 1]]); await tab.waitForTimeout(30); }
        for (let k = 0; k < 3 && sp; k++) { await touch('touchStart', [[sx, sy - 60, 1], [...mid(sp), 3]]); await tab.waitForTimeout(70); await touch('touchEnd', [[...mid(sp), 3]]); await tab.waitForTimeout(400); }
        await tab.waitForTimeout(1500); await touch('touchEnd', [[sx, sy - 60, 1]]);
        const r1 = await tab.evaluate(() => [__drover.stage.me.x, __drover.stage.me.y]), rode = Math.hypot(r1[0] - r0[0], r1[1] - r0[1]) / 16;
        if (!rw.includes('SPUR') || !rw.includes('JUMP') || rw.includes('FIRE') || rode < 5) bad.push(`a Mail Run by touch: ${rw}; rode ${rode.toFixed(1)} m`); }
      await tab.evaluate(() => __drover.game.go('stage', { mode: 'posse', session: false, demo: true })); await scene(tab, 'stage'); await tab.waitForTimeout(2500);
      { const banner = await tab.evaluate(() => (document.querySelector('.dd-hud:not([hidden]) .dd-demo') || {}).innerText || ''), shown = (await btns()).length; await tap(vp.width / 2, vp.height / 2); await tab.waitForFunction(() => __drover.game.sceneName === 'title', null, { timeout: 30000 }).catch(() => {});
        const back = await tab.evaluate(() => __drover.game.sceneName); if (!/Tap to return/.test(banner) || shown || back !== 'title') bad.push(`the demo: "${banner.replace(/\s*\n+\s*/g, ' / ')}", ${shown} buttons, a tap: ${back}`); }
      if (errors.length) bad.push('errors: ' + errors.slice(0, 2).join(' | '));
      if (bad.length) ok = false;
      echo.push(`a phone ${up ? 'on end' : 'on its side'} (${vp.width}x${vp.height}), by touch: ${bad.length ? 'FAIL: ' + bad.join('; ') : `the title's entries a thumb's height; the Story's buttons ${words}; the stick walked ${walked.toFixed(1)} m and the right half turned the view ${turned.toFixed(2)} rad; ${aimed}; a tap on "${pr.text}" mounted Juniper; the wheel, the menu's Map, a Mail Run (stick and SPUR) and the demo's tap back all by touch`}`);
      await ctx.close();
    }
  });
  return { status: ok ? 'PASS' : 'FAIL', detail: `${SHAPES.map(s => s.join('x')).join(', ')}: picture to every edge, the journal whole at each, couch co-op two views at each, ${ok ? 0 : 'some'} console errors; a phone plays it by touch, held either way`, echo };
};
