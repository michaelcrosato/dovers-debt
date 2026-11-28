// perf: plan §7.4's budgets, measured in the browser on this machine (no GPU: SwiftShader):
//   update ≤ 3 ms a step in the busiest scene; ≤ 300 draw calls and ≤ 500k triangles in the heaviest view; no new
//   render pipeline after boot; solo boot to the title ≤ 10 s; a soak (10 minutes; quick: 1) with flat memory and no error.
// Writes evidence/perf.json.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { session, open, scene } from '../../tests/browser/lib.mjs';
const BUDGET = { stepMs: 3, calls: 300, tris: 500000, bootS: 10 };
/** scenes to measure: [label, go(), keys held] — the busiest the game has */
const SCENES = [
  ['story: riding', `__drover.game.go('story', {})`, ['KeyW', 'ShiftLeft']],
  ['posse: bots', `__drover.game.go('stage', { mode: 'posse', session: false })`, ['KeyW']],
  ['showdown: bots', `__drover.game.go('stage', { mode: 'showdown', session: false })`, ['KeyW']],
  ['mail: bots', `__drover.game.go('stage', { mode: 'mail', session: false })`, ['KeyW', 'ShiftLeft']]
];
export default async ({ ROOT, quick }) => {
  const story = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')).find(e => e.edition === 'story');
  const out = { budget: BUDGET, scenes: [], soak: null }, echo = []; let ok = true;
  await session(path.join(ROOT, 'package'), async ({ browser, url }) => {
    const t0 = Date.now(), p = await open(browser, `${url}/games/${story.folder}/index.html`, { width: 1280, height: 720 });
    await scene(p.tab, 'title'); out.bootS = +((Date.now() - t0) / 1000).toFixed(1);
    await p.tab.waitForTimeout(1500);
    const pipes = () => p.tab.evaluate(() => { const R = My3D2dge.World3D.renderer; return R && R._pipelines ? R._pipelines.caches.size : -1; });
    out.pipelinesAtTitle = await pipes();
    for (const [label, go, keys] of SCENES) {
      await p.tab.evaluate(go); await p.tab.waitForFunction(() => __drover.game.sceneName !== 'title', null, { timeout: 30000 }); await p.tab.waitForTimeout(3500);
      for (const k of keys) await p.tab.keyboard.down(k);
      await p.tab.waitForTimeout(4000);
      // frames drawn by the page's own loop: the heaviest view's draw calls and triangles
      const views = await p.tab.evaluate(async () => { const w = My3D2dge.World3D.worlds[0], seen = { calls: 0, tris: 0 }; for (let i = 0; i < 20; i++) { await new Promise(r => requestAnimationFrame(r)); for (const W of My3D2dge.World3D.worlds) { seen.calls = Math.max(seen.calls, W.stats.calls); seen.tris = Math.max(seen.tris, W.stats.tris); } } void w; return seen; });
      // the update's cost: 2 s of fixed steps at once (240 steps), timed
      const ms = await p.tab.evaluate(() => { const g = __drover.game, t = performance.now(); g.advance(2); return (performance.now() - t) / 240; });
      for (const k of keys) await p.tab.keyboard.up(k);
      out.scenes.push({ label, stepMs: +ms.toFixed(2), calls: views.calls, tris: views.tris });
    }
    out.pipelinesAfter = await pipes();
    out.errors = p.errors.slice(0, 5);
    // the soak: the story ridden in circles on the page's own loop; memory each 30 s (Chrome's performance.memory)
    await p.tab.evaluate(() => __drover.game.go('story', {})); await scene(p.tab, 'story'); await p.tab.waitForTimeout(2000);
    const mins = quick ? 1 : 10, mem = [];
    await p.tab.keyboard.down('KeyW'); await p.tab.keyboard.down('KeyD');
    for (let s = 0; s <= mins * 60; s += 30) {
      mem.push(await p.tab.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576 * 10) / 10 : -1)));
      if (s < mins * 60) await p.tab.waitForTimeout(30000);
      if (s % 120 === 90) { await p.tab.keyboard.press('ShiftLeft'); }
    }
    await p.tab.keyboard.up('KeyW'); await p.tab.keyboard.up('KeyD');
    const base = mem[Math.min(2, mem.length - 1)], peak = Math.max(...mem.slice(2)), last = mem[mem.length - 1];
    out.soak = { minutes: mins, heapMB: mem, growth: +(last - base).toFixed(1), errors: p.errors.length };
    out.errorsAfterSoak = p.errors.slice(0, 5);
    await p.close();
    void peak;
  });
  const worst = { stepMs: Math.max(...out.scenes.map(s => s.stepMs)), calls: Math.max(...out.scenes.map(s => s.calls)), tris: Math.max(...out.scenes.map(s => s.tris)) };
  out.worst = worst;
  const flat = out.soak && out.soak.growth < Math.max(8, out.soak.heapMB[2] * .15);
  const pass = worst.stepMs <= BUDGET.stepMs && worst.calls <= BUDGET.calls && worst.tris <= BUDGET.tris && out.bootS <= BUDGET.bootS && out.pipelinesAfter === out.pipelinesAtTitle && flat && !out.errorsAfterSoak.length;
  if (!pass) ok = false;
  mkdirSync(path.join(ROOT, 'evidence'), { recursive: true });
  writeFileSync(path.join(ROOT, 'evidence/perf.json'), JSON.stringify(out, null, 2) + '\n');
  for (const s of out.scenes) echo.push(`${s.label}: update ${s.stepMs} ms/step, ${s.calls} draw calls, ${s.tris} triangles`);
  echo.push(`boot to title ${out.bootS} s; pipelines at title ${out.pipelinesAtTitle}, after every scene ${out.pipelinesAfter}; soak ${out.soak.minutes} min heap ${out.soak.heapMB[0]}→${out.soak.heapMB.at(-1)} MB (growth ${out.soak.growth} MB after the first minute), errors ${out.errorsAfterSoak.length}`);
  return { status: ok ? 'PASS' : 'FAIL', detail: `update ${worst.stepMs} ms/step (≤3), ${worst.calls} draw calls (≤300), ${worst.tris} triangles (≤500k), ${out.pipelinesAfter - out.pipelinesAtTitle} pipelines after boot, boot ${out.bootS} s (≤10), soak ${out.soak.minutes} min ${flat ? 'flat' : 'GROWING'}`, echo };
};
