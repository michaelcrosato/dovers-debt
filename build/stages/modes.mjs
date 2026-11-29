// modes: each mode played alone to its end by the game's own bots (fast-forwarded in exact fixed steps with
// game.advance: the same game, faster than real time), and couch co-op: a second (fake) gamepad joins with Start, both
// viewports draw for 60 s, then the pad is unplugged and the second player leaves cleanly.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { session, open, scene } from '../../tests/browser/lib.mjs';
const FAKEPAD = readFileSync(new URL('../../tests/browser/fakepad.js', import.meta.url), 'utf8');
export default async ({ ROOT, quick }) => {
  const echo = []; let ok = true;
  const story = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')).find(e => e.edition === 'story');
  await session(path.join(ROOT, 'package'), async ({ browser, url }) => {
    for (const mode of quick ? ['mail'] : ['bounty', 'mail', 'posse', 'showdown']) {
      const p = await open(browser, `${url}/games/${story.folder}/index.html`, { width: 960, height: 540 });
      await scene(p.tab, 'title');
      const t0 = Date.now();
      const r = await p.tab.evaluate(async mode => {
        const g = __drover.game, st = __drover.stage; g.go('stage', { mode, session: false }); g.advance(.5);
        let s = 0; while (st.phase !== 'results' && s < 600) { g.advance(5); s += 5; await new Promise(r => setTimeout(r, 0)); }
        const sc = st.mode.scores(st);
        return { phase: st.phase, secs: s, outcome: st.results, scores: sc, done: st.done || null, home: st.home, lost: st.lost };
      }, mode);
      const pass = r.phase === 'results' && !p.errors.length && (mode !== 'mail' || Object.values(r.done).filter(v => v !== null).length >= 3);
      if (!pass) ok = false;
      echo.push(`${mode}: ${r.phase} after ${r.secs} s of game time (${((Date.now() - t0) / 1000).toFixed(0)} s real); ${mode === 'mail' ? 'each rider\'s finish (s into the round; the idle local rider 0 does not ride): ' : ''}${JSON.stringify(mode === 'mail' ? Object.fromEntries(Object.entries(r.done).map(([k, v]) => [k, v === null ? null : Math.round(v / 100) / 10])) : mode === 'posse' ? { home: r.home, lost: r.lost, won: r.outcome && r.outcome.won } : r.scores)}${p.errors.length ? ' ERR ' + p.errors[0] : ''}`);
      await p.close();
    }
    // couch co-op with a fake second gamepad
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(FAKEPAD);
    const tab = await ctx.newPage(), errors = []; tab.on('pageerror', e => errors.push(e.message)); tab.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await tab.goto(`${url}/games/${story.folder}/index.html`); await scene(tab, 'title');
    await tab.evaluate(() => __drover.game.go('story', { couch: true })); await scene(tab, 'story'); await tab.waitForTimeout(1500);
    await tab.evaluate(() => window.__pad(1, { buttons: { 9: 1 } })); await tab.waitForTimeout(600); await tab.waitForFunction(() => __drover.story.riders.length > 1, null, { timeout: 15000 }).catch(() => {}); await tab.evaluate(() => window.__pad(1, {})); await tab.waitForTimeout(1500);   /* (Start held until a frame has read it: software rendering can be slower than a short press) */
    const joined = await tab.evaluate(() => ({ riders: __drover.story.riders.length, viewports: (__drover.game.viewports || []).length, cams: __drover.story.world.cameras.length }));
    await tab.evaluate(() => window.__pad(1, { axes: [0, -1, 0, 0], buttons: { 0: 1 } }));
    const f0 = await tab.evaluate(() => __drover.game.frames || 0), from = await tab.evaluate(() => { const r = __drover.story.riders[1]; return r ? [r.x, r.y] : null; });
    await tab.waitForTimeout(quick ? 15000 : 60000);
    const moved = await tab.evaluate(from => { const r = __drover.story.riders[1]; return r && from ? Math.round(Math.hypot(r.x - from[0], r.y - from[1]) / 16) : -1; }, from);   // (metres the second pad's rider went: a speed read at one instant is 0 if she has run into a wall by then)
    await tab.evaluate(() => window.__pad(1, { unplug: true })); await tab.waitForTimeout(12000);
    const left = await tab.evaluate(() => ({ riders: __drover.story.riders.length, viewports: (__drover.game.viewports || []).length }));
    await tab.screenshot({ path: path.join(ROOT, 'evidence', 'couch-after.png') });
    const good = joined.riders === 2 && joined.viewports === 2 && moved >= 3 && left.riders === 1 && left.viewports <= 1 && !errors.length;
    if (!good) ok = false;
    echo.push(`couch: joined ${JSON.stringify(joined)}; the second pad's rider went ${moved} m; after unplug ${JSON.stringify(left)}${errors.length ? ' ERR ' + errors[0] : ''}`);
    await ctx.close();
    // the attract mode: 15 s untouched at the title, a demo round the bots play (no rider of the player's) under the
    // cinematic camera with the mode's name and how to play; a key: back to the title, the menu untouched; the next idle
    // the next mode, the rider in view; 45 s and it ends by itself; a round's riders leave the world
    {
      const p = await open(browser, `${url}/games/${story.folder}/index.html`, { width: 1280, height: 720 }); await scene(p.tab, 'title');
      const run = s => p.tab.evaluate(s => { const g = __drover.game, st = __drover.stage; g.stop(); let seen = 0, n = 0;
        for (let k = 0, N = Math.round(s * 60); k < N; k++) { g.advance(1 / 60, { draw: k % 10 === 0 }); const w = st.world, c = w && w.camera.fixed, v = st.view; if (g.sceneName === 'stage' && st.demo && c && v) { n++; if (w.clear(c.x, c.y, c.z, v.x, v.y, v.z + 1.6 * 16)) seen++; } }
        return n ? seen / n : null; }, s);
      const look = () => p.tab.evaluate(() => { const g = __drover.game, st = __drover.stage, w = __drover.ctx.basin().world, d = document.querySelector('.dd-hud:not([hidden]) .dd-demo'), b = d && d.getBoundingClientRect();
        return { scene: g.sceneName, demo: g.sceneName === 'stage' && !!st.demo, mode: st.modeId, kinds: (st.riders || []).map(r => r.kind), view: st.view ? st.view.id : null, onView: !!st.view && w.camera.target === st.view, banner: d && !d.hidden && b.width > 0 && b.top > 0 && b.bottom < innerHeight ? d.innerText.replace(/\s*\n+\s*/g, ' / ') : null, actors: w.actors.length, pos: (st.riders || []).map(r => [r.x / 16, r.y / 16]), menu: [...document.querySelectorAll('.dd-menu button')].findIndex(b => b.classList.contains('on')) }; });
      const t0 = await look(); await run(14); const t14 = await look(); await run(1.6); const a = await look(); await run(5); const a5 = await look();
      const went = Math.max(...a.pos.map((q, i) => Math.hypot(q[0] - a5.pos[i][0], q[1] - a5.pos[i][1])));
      await p.tab.keyboard.press('KeyX'); await run(.5); const back = await look();
      await run(16); const b = await look(); const inView = await run(30); const b30 = await look(); await run(16); const end = await look();
      // (a demo chosen by a tap: its press and the choice in one instant, no step of the title between them; the title
      //  freezes while it fades out, and the press must not end the demo it chose)
      await p.tab.evaluate(() => { dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' })); document.querySelectorAll('.dd-menu button')[6].click(); }); await run(1.5); const tapped = await look();
      const good = t14.scene === 'title' && a.demo && a.kinds.length > 0 && a.kinds.every(k => k === 'bot') && a.onView && !!a.banner && went > 10 && back.scene === 'title' && back.menu === t0.menu && b.demo && b.mode !== a.mode && b30.demo && inView > .9 && end.scene === 'title' && end.actors === t0.actors && tapped.demo && !p.errors.length;
      if (!good) ok = false;
      echo.push(`attract: 14 s untouched: ${t14.scene}; 15.6 s: a demo of ${a.mode} (${a.kinds.length} rider${a.kinds.length > 1 ? 's' : ''}, ${a.kinds.every(k => k === 'bot') ? 'all bots' : 'not all bots'}, the camera on rider ${a.view}), "${a.banner}"; the riders went ${went.toFixed(0)} m in 5 s; a key (X): ${back.scene}, the menu ${back.menu === t0.menu ? 'untouched' : 'moved'}; the next idle: ${b.mode}, its rider in view ${(inView * 100).toFixed(0)}% of 30 s; at 46 s: ${end.scene} by itself; world bodies at the title ${t0.actors}, after ${end.actors}; "Watch a demo" tapped: ${tapped.demo ? 'a demo of ' + tapped.mode : 'no demo (' + tapped.scene + ')'}${p.errors.length ? ' ERR ' + p.errors[0] : ''}`);
      await p.close();
    }
    // the moments (52in1's Session Protocol v1, Moments): each outside a session, the local rider on the autopilot, cleared
    // within its seconds; the gunfights left alone, failed: each can be won by playing and lost by not
    {
      const { MOMENTS } = await import(path.join(ROOT, 'drover/sim/moments.js'));
      const p = await open(browser, `${url}/games/${story.folder}/index.html`, { width: 960, height: 540 }); await scene(p.tab, 'title');
      const runs = [...Object.keys(MOMENTS).map(id => [id, true]), ...Object.keys(MOMENTS).filter(id => MOMENTS[id].guns).map(id => [id, false])], out = [];
      for (const [id, auto] of runs) {
        const m = MOMENTS[id];
        await p.tab.evaluate(() => __drover.game.go('title', undefined, { fade: 0 })); await scene(p.tab, 'title');
        await p.tab.evaluate(([id, region]) => __drover.game.go('stage', { mode: 'moment', moment: id, region, session: false }, { fade: 0 }), [id, m.region]);
        await p.tab.waitForFunction(id => __drover.game.sceneName === 'stage' && __drover.stage.momentId === id && __drover.stage.me, id, { timeout: 60000 });
        const r = await p.tab.evaluate(([auto, secs]) => { const g = __drover.game, st = __drover.stage; if (auto) st.me.kind = 'bot'; g.stop(); let t = 0; while (st.won === null && t < secs + 4) { g.advance(.25); t += .25; } const o = st.mode.outcome(st, true); if (g.start) g.start(); return o; }, [auto, m.seconds]);
        const good = r.won === auto && r.time <= m.seconds * 1000;
        if (!good) ok = false;
        out.push(`${id} ${auto ? 'played' : 'left alone'} ${r.won ? 'cleared' : 'failed'} at ${(r.time / 1000).toFixed(1)} of ${m.seconds} s${good ? '' : ' FAIL'}`);
      }
      echo.push(`moments: ${out.join('; ')}${p.errors.length ? '; errors: ' + p.errors[0] : ''}`); if (p.errors.length) ok = false;
      await p.close();
    }
  });
  return { status: ok ? 'PASS' : 'FAIL', detail: `Bounty Board, Mail Run, Posse, Showdown bots finish alone; couch split screen runs with a fake second pad; the attract mode; five moments each cleared by playing and the gunfights lost by not${quick ? ' (quick: Mail Run)' : ''}`, echo };
};
