// story: the story bot (tests/browser/storybot.mjs) plays the chapter from New Game through the game's own controls,
// on the packaged Story edition, twice in two fresh pages side by side. Each run is saved at the choice and both
// endings are taken from that save. PASS when both runs reach both endings with no page error and the game's state at
// each ending hashes the same in both runs (D3: the state hash repeats).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { session, open, scene } from '../../tests/browser/lib.mjs';
import { SETUP } from '../../tests/browser/systems.mjs';
import { STORY } from '../../tests/browser/storybot.mjs';

async function playOnce(browser, url) {
  const p = await open(browser, url, { width: 960, height: 540 });
  await scene(p.tab, 'title'); await p.tab.evaluate(SETUP);
  await p.tab.evaluate(() => { const { g, adv } = __T; g.go('story', {}, { fade: 0 }); adv(.5); });
  await p.tab.evaluate(`window.__story = (${STORY.toString()})()`);
  const missions = [];
  for (const id of ['m1', 'm2', 'm3', 'm4', 'm5']) missions.push({ id, ...(await p.tab.evaluate(id => __story.run(id), id)) });
  await p.tab.evaluate(() => __T.g.saves.save(1));
  const endings = [];
  for (const k of ['A', 'B']) { try { endings.push(await p.tab.evaluate(k => __story.ending(k), k)); } catch (e) { endings.push({ k, ended: false, err: String(e.message || e).slice(0, 200) }); } }
  const errors = p.errors.slice(); await p.close();
  return { missions, endings, errors };
}

export default async ({ ROOT }) => {
  const story = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')).find(e => e.edition === 'story');
  const runs = await session(path.join(ROOT, 'package'), async ({ browser, url }) => Promise.all([0, 1].map(() => playOnce(browser, `${url}/games/${story.folder}/index.html`))));
  const echo = [], out = [];
  runs.forEach((R, i) => {
    const last = R.missions[R.missions.length - 1];
    echo.push(`run ${i + 1}: ${R.missions.map(m => `${m.id} → ${m.at} (day ${m.day} ${m.time})`).join('; ')}; played ${last.played} s; retries ${last.stats.retries}; page errors ${R.errors.length}`);
    for (const e of R.endings) echo.push(`   ending ${e.k}: ended ${e.ended} (${e.kind}; the largest share ${e.largest}; ${e.paid}${e.heads ? ', ' + e.heads + ' horses sold' : ''}); the closing panel ${e.panel}; chapter over ${e.over}; state hash ${e.hash}`);
    out.push({ i, ok: R.errors.length === 0 && R.endings.length === 2 && R.endings.every(e => e.ended && e.over && e.panel) && R.endings[0].kind === 'A' && R.endings[1].kind === 'B' });
  });
  const same = runs[0].endings.every((e, k) => e.hash === runs[1].endings[k].hash);
  echo.push(`the state hash repeats: ${same} (A ${runs[0].endings[0].hash} / ${runs[1].endings[0].hash}, B ${runs[0].endings[1].hash} / ${runs[1].endings[1].hash})`);
  mkdirSync(path.join(ROOT, 'evidence/g6'), { recursive: true }); writeFileSync(path.join(ROOT, 'evidence/g6/storybot.txt'), echo.join('\n') + '\n' + runs.map((R, i) => `\nrun ${i + 1} log:\n` + R.missions.map(m => `== ${m.id}\n` + m.log.map(l => '   ' + l).join('\n')).join('\n')).join('\n') + '\n');
  const ok = out.every(o => o.ok) && same;
  for (const [i, R] of runs.entries()) for (const m of R.missions) echo.push(`   run ${i + 1} ${m.id}: ${m.at} (day ${m.day} ${m.time}, ${m.played} s) ${m.err && m.err.length ? 'ERR ' + m.err.join(' | ').slice(0, 300) : ''} ${m.log.filter(l => /try|SHORT|failed|take, att|drive, att|not the objective/.test(l)).slice(0, 6).join(' ; ')}`);
  return { status: ok ? 'PASS' : 'FAIL', detail: `the story bot, twice: both endings reached in both runs ${out.every(o => o.ok)}; the state hash repeats ${same}`, echo };
};
