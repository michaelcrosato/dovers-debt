#!/usr/bin/env node
// session-probe.mjs: how fast an edition says hello and becomes ready in the hub's own harness, N copies on the
// hub-check's network (150 ± 50 ms, 5% loss): seconds from the round's start to each hello and each ready, and the
// ready time after the last hello (the hub's 20 s window). Uses hubkit/ai-hub (served from its root, as hub-check does).
//   node build/session-probe.mjs <path under hubkit/ai-hub> [--players 4] [--scenario standard] [--browser-args "..."]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HUB = path.join(ROOT, 'hubkit', 'ai-hub');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a.splice(i, 2)[1]; };
const players = +opt('players', 4), scenario = opt('scenario', 'standard'), extra = (opt('browser-args', '') || '').split(/\s+/).filter(Boolean);
const game = a[0];
const srv = await serve(HUB);
const browser = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', ...extra] });
try {
  const tab = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
  const q = new URLSearchParams({ game: '/' + game.replace(/^\//, ''), players, latency: 150, jitter: 50, loss: 5, auto: 1, scenario, play: 8000 });
  await tab.goto(`${srv.url}/lib/hub/harness.html?${q}`);
  await tab.waitForSelector('body[data-complete="true"]', { timeout: 300000 });
  const rep = await tab.evaluate(() => window.__hubCheck);
  const lines = rep.log.map(l => typeof l === 'string' ? l : l.text || JSON.stringify(l));
  const at = re => lines.filter(l => re.test(l)).map(l => parseFloat(l));
  const t0 = at(/round \d+:/)[0] || 0, hello = at(/→ hub: hello/).map(t => t - t0), ready = at(/→ hub: ready/).map(t => t - t0);
  const firstHello = {}, firstReady = {};
  for (const l of lines) { const m = /^\s*([\d.]+)\s+(\S+) → hub: (hello|ready)/.exec(l); if (m) { const k = m[2], t = +m[1] - t0; (m[3] === 'hello' ? firstHello : firstReady)[k] ??= t; } }
  const lastHello = Math.max(...Object.values(firstHello)), lastReady = Math.max(...Object.values(firstReady));
  console.log(`${game}  ${players} copies  ${scenario}  pass=${rep.pass}`);
  console.log(`  hello (s): ${Object.entries(firstHello).map(([k, t]) => k + ' ' + t.toFixed(1)).join(', ')}`);
  console.log(`  ready (s): ${Object.entries(firstReady).map(([k, t]) => k + ' ' + t.toFixed(1)).join(', ')}`);
  console.log(`  last hello ${lastHello.toFixed(1)} s; last ready ${lastReady.toFixed(1)} s; ready after last hello ${(lastReady - lastHello).toFixed(1)} s (limit 20)`);
  for (const c of rep.checks.filter(c => !c.pass)) console.log('  ✗ ' + c.name + ' — ' + c.detail);
  void hello; void ready;
} finally { await browser.close(); await srv.close(); }
