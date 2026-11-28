// smoke.mjs: open a page, wait for a scene, run a script of steps, report errors and screenshots.
//   node tests/browser/smoke.mjs <page> [--wait title] [--steps "press:Enter wait:3000 shot:a"] [--out dir] [--size 1280x720]
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from '../../build/serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
const waitScene = opt('wait', 'title'), steps = opt('steps', ''), out = path.join(ROOT, opt('out', 'check-output/smoke')), [W, H] = opt('size', '1280x720').split('x').map(Number);
const page = a[0] || 'drover/index.html';
mkdirSync(out, { recursive: true });
const srv = await serve(ROOT);
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const errors = [], logs = [];
try {
  const tab = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  tab.on('pageerror', e => errors.push('pageerror: ' + e.message));
  tab.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') (m.type() === 'error' ? errors : logs).push(m.type() + ': ' + m.text()); });
  const t0 = Date.now();
  await tab.goto(srv.url + '/' + page);
  await tab.waitForFunction(s => globalThis.__drover && __drover.game.sceneName === s, waitScene, { timeout: 120000 }).catch(() => errors.push('never reached scene ' + waitScene));
  console.log(`scene ${waitScene} after ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  for (const s of steps.split(/\s+/).filter(Boolean)) {
    const [k, v, w] = s.split(':');
    if (k === 'wait') await tab.waitForTimeout(+v);
    else if (k === 'press') await tab.keyboard.press(v);
    else if (k === 'down') await tab.keyboard.down(v);
    else if (k === 'up') await tab.keyboard.up(v);
    else if (k === 'scene') await tab.waitForFunction(s => __drover.game.sceneName === s, v, { timeout: 60000 }).catch(() => errors.push('never reached scene ' + v));
    else if (k === 'shot') await tab.screenshot({ path: path.join(out, v + '.png') });
    else if (k === 'eval') console.log(v, JSON.stringify(await tab.evaluate(v2 => eval(v2), decodeURIComponent(v))));
  }
  const snap = await tab.evaluate(() => __drover.game.debug.snapshot()).catch(e => String(e));
  console.log('snapshot', JSON.stringify(snap).slice(0, 400));
} finally { await browser.close(); await srv.close(); }
for (const l of logs.slice(0, 8)) console.log('  ' + l.slice(0, 300));
if (errors.length) { console.log('ERRORS:'); for (const e of errors.slice(0, 12)) console.log('  ' + e.slice(0, 400)); process.exit(1); }
console.log('no errors');
