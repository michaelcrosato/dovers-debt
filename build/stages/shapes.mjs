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
    // (a phone by touch: the touch stage, build/stages/touch.mjs)
  });
  return { status: ok ? 'PASS' : 'FAIL', detail: `${SHAPES.map(s => s.join('x')).join(', ')}: picture to every edge, the journal whole at each, couch co-op two views at each, ${ok ? 0 : 'some'} console errors`, echo };
};
