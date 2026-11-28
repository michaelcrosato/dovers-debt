#!/usr/bin/env node
// probe.mjs: how a page boots and runs as N copies side by side, as the hub's harness lays them out.
//   node build/probe.mjs <page[#hash]> [--copies 4] [--scene play] [--seconds 6] [--viewport 1280x860]
//        [--query "aihub=..."] [--gl swiftshader|default] [--json]
// For each copy: seconds from load until the game runs a play scene (any scene but title/boot unless --scene names
// one), its fps, and game-seconds per real second over --seconds of play. Reads My3D2dge.current in each frame.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = name => { const i = args.indexOf('--' + name); if (i < 0) return false; args.splice(i, 1); return true; };
const copies = +opt('copies', 1), scene = opt('scene', null), seconds = +opt('seconds', 6), [vw, vh] = opt('viewport', '1280x860').split('x').map(Number);
const query = opt('query', ''), gl = opt('gl', 'swiftshader'), asJson = flag('json'), timeoutS = +opt('timeout', 120);
const page = args[0];
if (!page) { console.error('usage: node build/probe.mjs <page[#hash]> [--copies N] [--scene name] [--seconds s]'); process.exit(2); }

const host = (n) => {
  const cols = n <= 1 ? 1 : 2, rows = Math.ceil(n / cols);
  const [file, hash = ''] = page.split('#');
  const src = '/' + file.replace(/^\//, '') + (query ? '?' + query : '') + (hash ? '#' + hash : '');
  return `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#111}
  #g{display:grid;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr);height:100%;gap:2px}
  iframe{border:0;width:100%;height:100%}</style><div id="g">${Array.from({ length: n }, (_, i) => `<iframe id="f${i}" src="${src}"></iframe>`).join('')}</div>`;
};

const srv = await serve(ROOT, { routes: { '/__probe.html': () => ['text/html; charset=utf-8', host(copies)] } });
const glArgs = gl === 'swiftshader' ? ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] : [];
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', ...glArgs] });
const out = { page, copies, viewport: `${vw}x${vh}`, gl, browser: browser.version(), frames: [] };
try {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh } });
  const tab = await ctx.newPage();
  const errors = [];
  tab.on('pageerror', e => errors.push(e.message));
  const t0 = Date.now();
  await tab.goto(srv.url + '/__probe.html');
  const isPlay = scene ? `g.sceneName === ${JSON.stringify(scene)}` : `g.sceneName && !/^(title|boot)$/.test(g.sceneName)`;
  const playAt = new Array(copies).fill(null);
  // poll each frame until it plays
  while (playAt.some(v => v === null) && Date.now() - t0 < timeoutS * 1000) {
    const states = await tab.evaluate(new Function('n', `const r = []; for (let i = 0; i < n; i++) { try { const w = document.getElementById('f' + i).contentWindow, g = w.My3D2dge && w.My3D2dge.current; r.push(!!(g && g._booted !== false && ${isPlay} && g.time > 0)); } catch (e) { r.push(false); } } return r;`), copies);
    states.forEach((s, i) => { if (s && playAt[i] === null) playAt[i] = (Date.now() - t0) / 1000; });
    await new Promise(r => setTimeout(r, 100));
  }
  const sample = () => tab.evaluate(n => { const r = []; for (let i = 0; i < n; i++) { try { const g = document.getElementById('f' + i).contentWindow.My3D2dge.current; r.push({ time: g.time, fps: g.fps, frames: g.stats && g.stats.frames, scene: g.sceneName }); } catch (e) { r.push(null); } } return r; }, copies);
  const a = await sample(), w0 = Date.now(), fpsSum = new Array(copies).fill(0); let k = 0;
  while (Date.now() - w0 < seconds * 1000) { await new Promise(r => setTimeout(r, 500)); const s = await sample(); s.forEach((v, i) => { if (v) fpsSum[i] += v.fps || 0; }); k++; }
  const b = await sample(), wall = (Date.now() - w0) / 1000;
  for (let i = 0; i < copies; i++) out.frames.push({ copy: i, playS: playAt[i], fps: k ? +(fpsSum[i] / k).toFixed(1) : null, clock: a[i] && b[i] ? +((b[i].time - a[i].time) / wall).toFixed(3) : null, scene: b[i] && b[i].scene });
  out.errors = errors;
  await ctx.close();
} finally { await browser.close(); await srv.close(); }

if (asJson) console.log(JSON.stringify(out, null, 2));
else {
  console.log(`probe ${out.page}  copies ${copies}  ${out.viewport}  gl ${gl}  chromium ${out.browser}`);
  for (const f of out.frames) console.log(`  copy ${f.copy}: play ${f.playS === null ? 'NEVER' : f.playS.toFixed(1) + ' s'}  fps ${f.fps}  clock ${f.clock}  scene ${f.scene}`);
  if (out.errors.length) console.log('  errors: ' + out.errors.slice(0, 3).join(' | '));
}
