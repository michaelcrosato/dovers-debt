// touch: the game on phones, by touch (TOUCH-PLAN.md §7). Four phones (320 x 568, 375 x 667, 390 x 844, 412 x 915), each
// upright and on its side, real touches through CDP. In every state the layout's invariants (I1-I7); the flows F1-F14,
// each with its outcome; and touch is an add-on (A2: the desktop HUD's places as the baseline recorded before the touch
// work, no touch layer without touch; A3: with the keys the prompts come back, in the keys' words).
//   (verify)                          on package/, every phone both ways (--quick: 390 x 844 both ways)
//   node build/stages/touch.mjs [--phones 390x844,412x915] [--root dev]   alone, for working on it (dev: the dev page)
//   node build/stages/touch.mjs --baseline   records evidence/touch/desktop-baseline.json (the desktop HUD's places)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { session, scene } from '../../tests/browser/lib.mjs';

const PHONES = [[320, 568], [375, 667], [390, 844], [412, 915]];
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
const CORE = ['fire', 'aim', 'jump', 'sprint', 'wheel'];

/* ---- in the page: the layout's measurements ---- */
function measure() {
  const W = innerWidth, H = innerHeight, up = H > W, g = __drover.game, left = g.settings.hand === 'left';
  const vis = e => { if (!e || !e.isConnected) return false; const q = e.getBoundingClientRect(); if (q.width < 1 || q.height < 1) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { if (n.hidden) return false; const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
  const R = e => { const q = e.getBoundingClientRect(); return { x0: Math.round(q.left), y0: Math.round(q.top), x1: Math.round(q.right), y1: Math.round(q.bottom) }; };
  const V = e => { const r = shown(e); return r ? { x0: Math.round(r.x0), y0: Math.round(r.y0), x1: Math.round(r.x1), y1: Math.round(r.y1) } : R(e); };   // (what of it shows: overlaps and the screen's edges)
  const nm = e => (e.dataset.act || e.dataset.slot || String(e.className || e.tagName).split(' ')[0]) + (e.textContent.trim() ? ' "' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 18) + '"' : '');
  const SEL = '#dd-touch [data-act], #dd-touch .dd-pill, [data-sys=touch] button, .dd-hud.touch .dd-prompt, .dd-panel-row, .dd-panel-foot .act, .dd-wedge, [aria-label=Menu], .dd-tap, .dd-menu button, .dd-results .act';
  const modal = !!document.querySelector('.dd-panel') || vis(document.querySelector('.dd-wheel'));   // (a panel and the wheel are modal: the HUD under them is neither seen nor tapped)
  // (what a scroll box shows of an element: its rect cut to every box it scrolls in; nothing shown, not counted)
  const shown = e => { const q = e.getBoundingClientRect(); let r = { x0: q.left, y0: q.top, x1: q.right, y1: q.bottom }; for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const st = getComputedStyle(n); if (/(auto|scroll|hidden)/.test(st.overflowY + st.overflowX)) { const b = n.getBoundingClientRect(); r = { x0: Math.max(r.x0, b.left), y0: Math.max(r.y0, b.top), x1: Math.min(r.x1, b.right), y1: Math.min(r.y1, b.bottom) }; } } return r.x1 - r.x0 >= 1 && r.y1 - r.y0 >= 1 ? r : null; };
  const all = [...document.querySelectorAll(SEL)].filter(vis).filter(e => !(modal && e.closest('.dd-hud') && !e.closest('.dd-wheel'))).filter(e => shown(e)), inter = all.filter(e => !all.some(o => o !== e && o.contains(e)));
  const hud = modal ? [] : ['.dd-tl', '.dd-tr', '.dd-bl', '.dd-say', '.dd-tnote'].map(s => [...document.querySelectorAll('.dd-hud:not([hidden]) ' + s)]).flat().filter(e => vis(e) && e.textContent.trim() !== '' || (e && e.classList.contains('dd-bl') && vis(e)));
  const ov = (a, b) => a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.y0 < b.y1 - 1 && a.y1 > b.y0 + 1;
  const play = !document.querySelector('.dd-panel') && !(document.querySelector('.dd-wheel') && vis(document.querySelector('.dd-wheel'))) && !document.querySelector('.dd-results') && !(g.shell && g.shell._stack && g.shell._stack.length) && ['story', 'stage'].includes(g.sceneName);
  const S = up ? .5 * H : .45 * H, zone = r => (left ? r.x1 > W / 2 + 1 : r.x0 < W / 2 - 1) && r.y1 > S + 1;   // (the stick's zone: its half, below the middle upright and the upper 45% on its side, where a resting thumb sits)
  const small = [], overlaps = [], outside = [], inZone = [];
  for (const e of inter) { const r = R(e), v = V(e); if (r.x1 - r.x0 < 44 || r.y1 - r.y0 < 44) small.push(`${nm(e)} ${r.x1 - r.x0}x${r.y1 - r.y0}`); if (v.x0 < -1 || v.y0 < -1 || v.x1 > W + 1 || v.y1 > H + 1) outside.push(nm(e)); if (play && zone(v)) inZone.push(nm(e)); }
  for (let i = 0; i < inter.length; i++) for (let j = i + 1; j < inter.length; j++) if (ov(V(inter[i]), V(inter[j]))) overlaps.push(nm(inter[i]) + ' x ' + nm(inter[j]));
  for (const e of inter) for (const h of hud) if (!h.contains(e) && !e.contains(h) && ov(V(e), R(h))) overlaps.push(nm(e) + ' x ' + String(h.className).split(' ')[0]);
  for (let i = 0; i < hud.length; i++) for (let j = i + 1; j < hud.length; j++) if (!hud[i].contains(hud[j]) && !hud[j].contains(hud[i]) && ov(R(hud[i]), R(hud[j]))) overlaps.push(String(hud[i].className).split(' ')[0] + ' x ' + String(hud[j].className).split(' ')[0]);
  for (const h of hud) { const r = R(h); if (r.x0 < -1 || r.y0 < -1 || r.x1 > W + 1 || r.y1 > H + 1) outside.push(String(h.className).split(' ')[0]); }
  for (const h of hud) if (play && /dd-say|dd-tnote/.test(h.className) && getComputedStyle(h).pointerEvents !== 'none' && zone(R(h))) inZone.push(String(h.className).split(' ')[0]);   // (words a flick takes away take a touch: not where the stick's thumb rests)
  // I7: the objective whole (not cut short by its line limit) and in view, in play
  const ob = document.querySelector('.dd-hud:not([hidden]) .dd-tl .obj'), objective = !play || !ob || !ob.textContent.trim() ? 'n/a' : !vis(ob) ? 'hidden' : ob.scrollHeight > ob.clientHeight + 1 ? 'cut short' : 'whole';
  const core = {}; for (const a of ['fire', 'aim', 'jump', 'sprint', 'wheel']) { const e = document.querySelector(`#dd-touch [data-act=${a}]`) || document.querySelector(`[data-sys=touch] button[data-act=${a}]`); if (e && vis(e)) core[a] = R(e); }
  const w = g.sceneName === 'stage' ? __drover.stage.world : __drover.story.world, pose = w && w.camera && w.camera.fixed;
  const hfov = pose && pose.fov ? Math.round(2 * Math.atan(Math.tan(pose.fov * Math.PI / 360) * W / H) * 180 / Math.PI) : null, vfov = pose && pose.fov ? Math.round(pose.fov) : null;
  return { vfov, W, H, up, play, small, overlaps: [...new Set(overlaps)], outside, inZone, objective, core, hfov, n: inter.length, acts: inter.map(nm) };
}

/* ---- the desktop HUD's places (A2): anchored edges, so text that grows (the clock) moves nothing it shouldn't ---- */
function places() {
  const R = sel => { const e = document.querySelector(sel); if (!e || e.closest('[hidden]')) return null; const q = e.getBoundingClientRect(); return q.width ? { x0: Math.round(q.left), y0: Math.round(q.top), x1: Math.round(q.right), y1: Math.round(q.bottom) } : null; };
  const a = { tl: R('.dd-hud:not([hidden]) .dd-tl'), tr: R('.dd-hud:not([hidden]) .dd-tr'), bl: R('.dd-hud:not([hidden]) .dd-bl'), prompts: R('.dd-hud:not([hidden]) .dd-prompts'), panel: R('.dd-panel'), menu: R('.dd-menu') };
  return { tl: a.tl && [a.tl.x0, a.tl.y0], tr: a.tr && [a.tr.x1, a.tr.y0], bl: a.bl && [a.bl.x0, a.bl.y1], prompts: a.prompts && [Math.round((a.prompts.x0 + a.prompts.x1) / 2), a.prompts.y1], panel: a.panel && [Math.round((a.panel.x0 + a.panel.x1) / 2), Math.round((a.panel.y0 + a.panel.y1) / 2)], menu: a.menu && [a.menu.x0, a.menu.y0],
    touchLayer: !!document.querySelector('#dd-touch:not([hidden])') && getComputedStyle(document.querySelector('#dd-touch')).display !== 'none', touchClass: document.body.classList.contains('dd-touch'), prompt: (document.querySelector('.dd-hud:not([hidden]) .dd-prompt kbd') || {}).textContent || null };
}

async function desktop(browser, page) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }), tab = await ctx.newPage(), errors = [];
  tab.on('pageerror', e => errors.push(e.message));
  await tab.goto(page); await scene(tab, 'title'); await tab.waitForTimeout(1200);
  const out = { title: await tab.evaluate(places) };
  await tab.keyboard.press('Enter'); await scene(tab, 'story'); await tab.waitForTimeout(3000);
  out.start = await tab.evaluate(places);
  await tab.evaluate(() => { const r = __drover.story.players[0].rider; r.horse.place(r.x + 1.4 * 16, r.y, r.yaw); }); await tab.waitForTimeout(1200);
  out.horse = await tab.evaluate(places);
  await tab.keyboard.press('KeyI'); await tab.waitForTimeout(900);
  out.satchel = await tab.evaluate(places);
  await ctx.close();
  return { out, errors };
}

async function stage({ ROOT, quick, phones: only, dev }) {
  const echo = [], fails = [], eds = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')), story = eds.find(e => e.edition === 'story');
  const out = path.join(ROOT, 'evidence/touch'); mkdirSync(out, { recursive: true });
  const baseFile = path.join(out, 'desktop-baseline.json'), base = existsSync(baseFile) ? JSON.parse(readFileSync(baseFile, 'utf8')) : null;
  const phones = only || (quick ? [[390, 844]] : PHONES);
  const root = dev ? ROOT : path.join(ROOT, 'package'), rel = dev ? '/drover/index.html' : `/games/${story.folder}/index.html`;
  await session(root, async ({ browser, url }) => {
    // A2: the desktop HUD where it was, no touch layer, the keys' prompts
    { const { out: d, errors } = await desktop(browser, url + rel); const bad = [];
      for (const [k, v] of Object.entries(d)) { if (v.touchLayer || v.touchClass) bad.push(`${k}: a touch layer on the desktop`); if (base && base[k]) for (const f of ['tl', 'tr', 'bl', 'prompts', 'panel', 'menu']) if (JSON.stringify(base[k][f]) !== JSON.stringify(v[f])) bad.push(`${k} ${f}: ${JSON.stringify(base[k][f])} -> ${JSON.stringify(v[f])}`); }
      if (d.horse.prompt !== 'E') bad.push(`the keys' prompt reads ${JSON.stringify(d.horse.prompt)}, not "E"`);
      if (!base) bad.push('no desktop baseline (node build/stages/touch.mjs --baseline on the build before the touch work)');
      if (errors.length) bad.push('errors: ' + errors.slice(0, 2).join(' | '));
      if (bad.length) fails.push('A2 ' + bad.join('; ')); echo.push(`desktop 1280x720: ${bad.length ? 'FAIL ' + bad.join('; ') : 'the HUD where the baseline has it (title, play, beside Juniper, the satchel), no touch layer, the keys\' prompt "E"'}`); }
    for (const [pw, ph] of phones) for (const upright of [true, false]) {
      const vp = upright ? { width: pw, height: ph } : { width: ph, height: pw }, tag = `${vp.width}x${vp.height}`, bad = [], seen = {};
      const ctx = await browser.newContext({ viewport: vp, screen: vp, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: UA }), tab = await ctx.newPage(), errors = [];
      tab.on('pageerror', e => errors.push('pageerror: ' + e.message)); tab.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
      const cdp = await ctx.newCDPSession(tab), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x: Math.round(x), y: Math.round(y), id })) });
      const wait = ms => tab.waitForTimeout(ms), ev = (f, a) => tab.evaluate(f, a);
      const gwait = async s => { const t0 = await ev(() => __drover.game.time); await tab.waitForFunction(t => __drover.game.time >= t, t0 + s, { timeout: 30000 }).catch(() => {}); };   // (game seconds: this browser draws slowly, and its game time runs behind the clock)
      const bare = async (q, place, tries = 4) => { for (let k = 0; k < tries; k++) { const t = await q(); if (t && t[0] > 4 && t[1] > 4 && t[0] < vp.width - 4 && t[1] < vp.height - 4 && await ev(p => { const e = document.elementFromPoint(p[0], p[1]); return !!e && e.tagName === 'CANVAS'; }, t)) return t; await place(k); await wait(500); } return null; };   // (a point on the picture itself, not under a button, a pill or the HUD)
      const tap = async (x, y, id = 9, hold = 70) => { await touch('touchStart', [[x, y, id]]); await wait(hold); await touch('touchEnd', [[x, y, id]]); };
      // (a flick sent at once: in this software-drawn browser each awaited touch event waits for a frame, and a flick spread
      //  over them would read as a slow drag: the engine's flick is under 0.35 s, as a thumb's is on a phone)
      const flick = async (x, y, dx, dy, id = 8) => { await Promise.all([touch('touchStart', [[x, y, id]]), touch('touchMove', [[x + dx / 2, y + dy / 2, id]]), touch('touchMove', [[x + dx, y + dy, id]]), touch('touchEnd', [[x + dx, y + dy, id]])]); };
      const at = sel => ev(s => { const vis = e => { const q = e.getBoundingClientRect(); if (!q.width) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { if (n.hidden) return false; const st = getComputedStyle(n); if (st.display === 'none' || st.visibility === 'hidden' || +st.opacity < .05) return false; } return true; }; const e = [...document.querySelectorAll(s)].find(vis); if (!e) return null; const q = e.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, sel);
      const tapSel = async (sel, hold) => { const p = await at(sel); if (p) await tap(p[0], p[1], 9, hold); return !!p; };
      const pill = text => at(`#dd-touch .dd-pill[data-text*="${text}"]`);
      const P = () => ev(() => { const S = __drover.story, p = S.players[0], r = p && p.rider; return p ? { x: r.x, y: r.y, yaw: r.yaw, orbit: p.cam.orbit, riding: r.riding, gait: r.riding ? r.horse.gait : null, shots: p.arms.shots, cur: p.arms.cur, mag: p.arms.mag[p.arms.cur], ads: r.ads, wheel: p.wheel.isOpen, aimOn: !!p.ctl.aimOn, hush: p.hush.on, paints: p.hush.paints.length, say: p.say && p.say.line, noteT: p.noteT || 0, note: p.note, ui: !!(S.trade.panel || S.camp.panel || S.mapPanel || S.journal) } : null; });
      const look = async (state) => { const m = await ev(measure); seen[state] = m;
        if (m.small.length) bad.push(`I1 ${state}: under 44 px: ${m.small.slice(0, 4).join('; ')}`);
        if (m.overlaps.length || m.outside.length) bad.push(`I2 ${state}: ${m.overlaps.slice(0, 4).join('; ')}${m.outside.length ? ' outside: ' + m.outside.slice(0, 3).join('; ') : ''}`);
        if (m.inZone.length) bad.push(`I3 ${state}: in the stick's zone: ${m.inZone.slice(0, 4).join('; ')}`);
        if (m.objective === 'hidden' || m.objective === 'cut short') bad.push(`I7 ${state}: the objective ${m.objective}`);
        return m; };
      const stick = async (dx, dy, ms, id = 1, x0 = vp.width * .2, y0 = vp.height * .78) => { await touch('touchStart', [[x0, y0, id]]); for (let k = 1; k <= 6; k++) { await touch('touchMove', [[x0 + dx * k / 6, y0 + dy * k / 6, id]]); await wait(25); } await wait(ms); return async () => touch('touchEnd', [[x0 + dx, y0 + dy, id]]); };
      let fx = upright ? vp.width * .75 : vp.width * .7, fy = upright ? vp.height * .3 : vp.height * .35;   // (a place on the look side clear of the buttons and the HUD: lookAt finds one)
      const lookAt = async () => { const c = await ev(([W, H]) => [[.7, .35], [.75, .45], [.85, .3], [.62, .42], [.8, .55], [.7, .22]].map(([a, b]) => [W * a, H * b]).find(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && e.tagName === 'CANVAS'; }) || null, [vp.width, vp.height]); if (c) { fx = c[0]; fy = c[1]; } };
      const ok = (cond, what) => { if (!cond) bad.push(what); return !!cond; };
      try {
        await tab.goto(url + rel); await scene(tab, 'title'); await wait(1200);
        await look('title');
        // F1: the Story by a tap
        { const p = await at('.dd-menu button'); if (p) await tap(p[0], p[1]); await tab.waitForFunction(() => __drover.game.sceneName === 'story', null, { timeout: 60000 }).catch(() => {}); await wait(3500); ok(await ev(() => __drover.game.sceneName) === 'story', 'F1 a tap on the Story did not start it'); }
        const m0 = await look('start'); ok(m0.hfov !== null && (upright ? m0.hfov >= 45 : m0.vfov === 62), `I5 the view on foot is ${m0.hfov}° across (${m0.vfov}° up and down; on its side as before: 62°)`);
        // F2: the stick walks, the right side looks, a drag from FIRE turns the view and fires
        await lookAt(); { const a = await P(), end = await stick(0, -60, 1400); await end(); const b = await P(); const walked = Math.hypot(b.x - a.x, b.y - a.y) / 16;
          await touch('touchStart', [[fx, fy, 2]]); for (let k = 1; k <= 6; k++) { await touch('touchMove', [[fx + k * 15, fy, 2]]); await wait(30); } await touch('touchEnd', [[fx + 90, fy, 2]]); await wait(200);
          const c = await P(); const turned = Math.abs(c.orbit - b.orbit);
          const f = await at('#dd-touch [data-act=fire]'); let dragTurn = 0, dragShots = 0;
          if (f) { const c0 = await P(); await touch('touchStart', [[f[0], f[1], 3]]); for (let k = 1; k <= 6; k++) { await touch('touchMove', [[f[0] - k * 14, f[1] - k * 4, 3]]); await wait(40); } await wait(300); await touch('touchEnd', [[f[0] - 84, f[1] - 24, 3]]); await wait(300); const c1 = await P(); dragTurn = Math.abs(c1.orbit - c0.orbit); dragShots = c1.shots - c0.shots; }
          ok(walked >= 2 && turned >= .3 && dragTurn >= .1 && dragShots >= 1, `F2 the stick walked ${walked.toFixed(1)} m, the look turned ${turned.toFixed(2)} rad, a drag from FIRE turned ${dragTurn.toFixed(2)} rad and fired ${dragShots}`);
          seen.F2 = `walked ${walked.toFixed(1)} m, looked ${turned.toFixed(2)} rad, FIRE drag ${dragTurn.toFixed(2)} rad`; }
        await ev(() => { const p = __drover.story.players[0]; p.arms.equip('revolver'); p.rider.drawn = false; p.arms.idle = 9; }); await wait(400);
        // F3: beside Hattie a Greet pill, no AIM; a tap greets her
        { await ev(() => { const S = __drover.story, p = S.players[0], r = p.rider, q = S.camp.folk.find(f => /hattie/i.test(f.name || '')) || S.camp.folk[0]; r.place(q.x - 2.2 * 16, q.y, 0); p.cam.base = p.cam.yaw = 0; p.cam.orbit = 0; p.say = null; });
          await wait(1200); const m = await look('beside a person'); const g = await pill('Greet');
          if (ok(g, `F3 no Greet pill beside Hattie (pills: ${m.acts.filter(a => /pill|use/.test(a)).join(', ') || 'none'})`)) { await tap(g[0], g[1]); await wait(900); const s = await P(); ok(s.say && /^talk\./.test(s.say), `F3 a tap on Greet: ${s.say || 'no answer'}`); } }
        // tap to target: a tap on Sid on the screen offers his verbs
        { const q = await ev(() => { const S = __drover.story, p = S.players[0], r = p.rider, w = S.world, sid = S.camp.folk.find(f => /sid/i.test(f.name || '')); if (!sid) return null; r.place(sid.x - 7 * 16, sid.y + 2 * 16, 0); p.cam.base = p.cam.yaw = Math.atan2(sid.y - r.y, sid.x - r.x); p.cam.orbit = 0; return true; });
          await wait(900); const t = await bare(() => ev(() => { const S = __drover.story, w = S.world, sid = S.camp.folk.find(f => /sid/i.test(f.name || '')), a = w.project(sid.x, sid.y, (sid.z || 0) + 26), k = innerWidth / __drover.game.W; return a ? [a[0] * k, a[1] * k] : null; }), k => ev(k => { const S = __drover.story, p = S.players[0], r = p.rider; r.place(r.x - 3 * 16, r.y + (k % 2 ? 2 : -2) * 16, r.yaw); }, k));
          if (ok(q && t, 'tap to target: Sid not on the screen')) { await tap(t[0], t[1]); await wait(700); await look('a tapped person'); ok(await pill('Sid'), 'tap to target: a tap on Sid offered no pill with his name'); } }
        // F4, F5: Juniper: a tap on her, Care, Brush; the Mount pill; a canter at the stick's rim; SPUR gallops
        { await ev(() => { const S = __drover.story, p = S.players[0], r = p.rider; r.place(r.x, r.y - 20 * 16, 0); r.horse.place(r.x + 4 * 16, r.y, Math.PI); p.cam.base = p.cam.yaw = 0; p.cam.orbit = 0; p.note = null; p.noteT = 0; });
          await wait(1000); const t = await bare(() => ev(() => { const S = __drover.story, h = S.players[0].rider.horse, a = S.world.project(h.x, h.y, (h.z || 0) + 22), k = innerWidth / __drover.game.W; return a ? [a[0] * k, a[1] * k] : null; }), k => ev(k => { const S = __drover.story, r = S.players[0].rider; r.horse.place(r.x + (5 + k * 2) * 16, r.y + (k % 2 ? -1.5 : 1.5) * 16, Math.PI); }, k));
          if (t) await tap(t[0], t[1]); await wait(700); await look('Juniper\'s care');
          const b = await pill('Brush'); if (ok(b, 'F4 a tap on Juniper offered no Brush pill')) { await tap(b[0], b[1]); await wait(800); const s = await P(); ok(/care_brush|bond_up|care_wait/.test(s.note || ''), `F4 Brush: ${s.note}`); }
          await ev(() => { const S = __drover.story, r = S.players[0].rider; r.horse.place(r.x + 1.6 * 16, r.y, 0); S.players[0].ctl.tapTarget = null; }); await wait(900); await look('beside Juniper');
          const mp = await pill('Mount'); if (ok(mp, 'F5 no Mount pill beside Juniper')) { await tap(mp[0], mp[1]); await wait(2200); }
          const s0 = await P(); if (ok(s0.riding, 'F5 the Mount pill did not mount her')) {
            await look('the saddle');
            const end = await stick(0, -70, 3000); const s1 = await P(); const sp = await at('#dd-touch [data-act=sprint]'); if (sp) { await touch('touchStart', [[vp.width * .2, vp.height * .78 - 70, 1], [sp[0], sp[1], 4]]); await wait(70); await touch('touchEnd', [[sp[0], sp[1], 4]]); } await wait(2500); const s2 = await P(), want = await ev(() => __drover.story.players[0].rider.horse.want); await end();
            ok(s1.gait >= 3 && (s2.gait >= 4 || want >= 4), `F5 at the rim: gait ${s1.gait} (a canter is 3), after SPUR gait ${s2.gait}, asked ${want} (a gallop is 4)`); seen.F5 = `rim gait ${s1.gait}, SPUR ${s2.gait}`; }
          await ev(() => { const S = __drover.story, r = S.players[0].rider; if (r.riding) r.dismount(S.world); }); await wait(1200); }
        // F6: AIM by a tap; auto-fire at a hostile in combat; none with the assists off; none at a townsperson
        { const setup = () => ev(() => { const S = __drover.story, p = S.players[0], r = p.rider; r.hurt = () => {}; r.reserves.ring.nerve = 100; for (const g of S.gunmen) if (g.test) { g.r.alive = false; g.r.remove && g.r.remove(S.world); } S.gunmen = S.gunmen.filter(g => !g.test);
            r.place(r.x, r.y + 30 * 16, 0); const [g] = S.spawnGang(1, [r.x + 13 * 16, r.y], { state: 'combat', spread: 0 }); g.r.place(r.x + 13 * 16, r.y, Math.PI); g.post = true; g.test = true; g.r.hp = 1e4; g.wake('seen', r);
            p.cam.base = p.cam.yaw = 0; p.cam.orbit = 0; p.cam.pitch = 0; p.arms.equip('revolver'); p.arms.mag.revolver = 6; p.arms.ammo[p.arms.W.ammo] = 60; return true; });
          await setup(); await wait(600);
          const a = await at('#dd-touch [data-act=aim]'); if (ok(a, 'F6 no AIM button')) { await tap(a[0], a[1]); await wait(1800); const s = await P(); await look('aiming'); ok(s.aimOn && s.ads, `F6 a tap on AIM: ${s.aimOn ? 'on' : 'off'}, ${s.ads ? 'aiming' : 'not aiming'}`);
            const lit = await ev(() => { const b = document.querySelector('#dd-touch [data-act=aim]'); return !!b && b.classList.contains('lit'); }); ok(lit, 'F6 AIM is not lit while on');
            const onLine = d => ev(dd => { const S = __drover.story, p = S.players[0], q = p.cam.pose; return [q.x + Math.cos(q.yaw) * dd * 16, q.y + Math.sin(q.yaw) * dd * 16]; }, d);   // (on the reticle's line: the camera stands over her shoulder)
            { const at2 = await onLine(14); await ev(a2 => { const g = __drover.story.gunmen.find(g => g.test); g.r.place(a2[0], a2[1], Math.PI); }, at2); await wait(500); }
            const hp0 = await ev(() => __drover.story.gunmen.find(g => g.test).r.hp), s0 = await P(); await wait(2200); const s1 = await P(), hp1 = await ev(() => __drover.story.gunmen.find(g => g.test).r.hp);
            ok(s1.shots - s0.shots >= 1 && hp1 < hp0, `F6 auto-fire at a gunman in combat: ${s1.shots - s0.shots} shots, his health ${hp0} -> ${hp1}`);
            await ev(() => __drover.game.settings.set('assists', false)); await gwait(1); const s2 = await P(); await gwait(1.5); const s3 = await P(); ok(s3.shots === s2.shots, `F6 with Touch assists off it fired ${s3.shots - s2.shots}`); await ev(() => __drover.game.settings.set('assists', true));
            await ev(() => { const S = __drover.story, p = S.players[0], r = p.rider, g = S.gunmen.find(g => g.test); g.r.place(r.x + 200 * 16, r.y + 200 * 16, 0); S.testTownie = S.town.out[0]; });
            { const at3 = await onLine(10); await ev(a3 => { __drover.story.testTownie.r.place(a3[0], a3[1], Math.PI); }, at3); await wait(300); }
            await gwait(1); const s4 = await P(); await gwait(1.5); const s5 = await P(); ok(s5.shots === s4.shots, `F6 with a townsperson under the reticle it fired ${s5.shots - s4.shots}`);
            await tap(a[0], a[1]); await wait(500); } }
        // F9: Hush: two taps paint two foes, HUSH again fires at both
        { await ev(() => { const S = __drover.story, p = S.players[0], r = p.rider; for (const g of S.gunmen) if (g.test) g.r.place(r.x + 300 * 16, r.y, 0); if (S.testTownie) S.testTownie.r.place(r.x - 60 * 16, r.y - 60 * 16, 0); const G = S.spawnGang(2, [r.x + 12 * 16, r.y], { state: 'combat', spread: 0 }); G.forEach((g, i) => { g.r.place(r.x + 14 * 16, r.y + (i ? -2.2 : 2.2) * 16, Math.PI); g.post = true; g.test = true; g.hush = true; g.r.hp = 100; g.wake('seen', r); }); p.cam.base = p.cam.yaw = 0; p.cam.orbit = 0; p.cam.pitch = 0; r.reserves.ring.nerve = 100; p.arms.mag.revolver = 6; });
          const a = await at('#dd-touch [data-act=aim]'); if (a) await tap(a[0], a[1]); await wait(1200); await ev(() => __drover.game.settings.set('assists', false));
          const hb = await at('#dd-touch [data-act=hush]'); if (ok(hb, 'F9 no HUSH while aiming')) { await tap(hb[0], hb[1]); await wait(500); const on = await P(); await look('Hush');
            const pts = await ev(() => { const S = __drover.story, k = innerWidth / __drover.game.W; return S.gunmen.filter(g => g.hush).map(g => { const q = S.world.project(g.r.x, g.r.y, (g.r.z || 0) + 22); return q ? [q[0] * k, q[1] * k] : null; }); });
            for (const q of pts) if (q) { const bareQ = await ev(p => { const e = document.elementFromPoint(p[0], p[1]); return !!e && e.tagName === 'CANVAS'; }, q); if (!bareQ) bad.push(`F9 a foe under a control at ${q.map(Math.round)}`); await tap(q[0], q[1]); await wait(250); }
            const painted = await P(); await tap(hb[0], hb[1]); await wait(2500);
            const hit = await ev(() => __drover.story.gunmen.filter(g => g.hush).map(g => g.r.alive === false || g.r.hp < 100));
            ok(on.hush && painted.paints >= 2 && hit.every(Boolean), `F9 Hush ${on.hush ? 'on' : 'off'}, ${painted.paints} painted, both hit: ${hit}`); }
          await ev(() => __drover.game.settings.set('assists', true)); const a2 = await P(); if (a2.aimOn && a) { await tap(a[0], a[1]); await wait(400); }
          await ev(() => { const S = __drover.story; for (const g of S.gunmen) if (g.test) g.r.place(g.r.x + 500 * 16, g.r.y, 0); }); }
        // F7: an empty gun reloads by itself
        { await ev(() => { const p = __drover.story.players[0]; p.arms.equip('revolver'); p.arms.mag.revolver = 0; p.arms.ammo[p.arms.W.ammo] = 30; p.arms.reloading = null; }); await wait(3500); const s = await P(); ok(s.mag > 0, `F7 the empty revolver holds ${s.mag} after 3.5 s`); }
        // F8: in a fistfight the punch lands by itself
        { const r0 = await ev(() => { const S = __drover.story, p = S.players[0], r = p.rider, T0 = S.testTownie || S.town.out[0]; p.ctl.aimOn = false; p.arms.equip('revolver'); p.arms.reloading = null; r.drawn = false; p.arms.idle = 9; T0.inside = false; T0.r.place(r.x + 1.3 * 16, r.y, Math.PI); r.yaw = 0; T0.fight = 14; T0.r.hp = 100; return T0.r.hp; });
          await wait(3500); const r1 = await ev(() => { const S = __drover.story, p = S.players[0], r = p.rider, T0 = S.testTownie || S.town.out[0]; const o = { hp: T0.r.hp, d: +(Math.hypot(T0.r.x - r.x, T0.r.y - r.y) / 16).toFixed(1), drawn: r.drawn, aim: p.ctl.aimOn, rl: !!p.arms.reloading, fight: +(T0.fight || 0).toFixed(1), out: S.town.out.includes(T0) }; T0.fight = 0; return o; }); ok(r1.hp < r0, `F8 the townsman's health ${r0} -> ${r1.hp} in a fistfight (${JSON.stringify(r1)})`); }
        // F10: WEAPON opens the wheel, WEAPON stays put, a flick takes a weapon, WEAPON closes it
        { const w0 = await at('#dd-touch [data-act=wheel]'), c0 = (await ev(measure)).core;
          if (ok(w0, 'F10 no WEAPON')) { await tap(w0[0], w0[1]); await wait(700); const m = await look('the wheel'); const s = await P(); ok(s.wheel, 'F10 WEAPON did not open the wheel'); ok(JSON.stringify(m.core.wheel) === JSON.stringify(c0.wheel), `I4 WEAPON moved as the wheel opened: ${JSON.stringify(c0.wheel)} -> ${JSON.stringify(m.core.wheel)}`);
            const wc = await at('.dd-wheel'); const before = s.cur; if (wc) await flick(wc[0], wc[1], 90, 0); await wait(700); const s2 = await P(); ok(!s2.wheel && s2.cur !== before, `F10 a flick to the right: ${s2.wheel ? 'still open' : 'closed'}, ${before} -> ${s2.cur}`);
            await tap(w0[0], w0[1]); await wait(600); await tap(w0[0], w0[1]); await wait(600); const s3 = await P(); ok(!s3.wheel, 'F10 WEAPON again did not close the wheel'); } }
        // F11: the satchel and the journal from the pause menu, the map from the radar; each closed by a flick
        { const menu = async name => { await tapSel('[aria-label=Menu]'); await wait(700); const ok2 = await ev(n => { const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === n); if (!b) return false; b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); window.__b = [q.x + q.width / 2, q.y + q.height / 2]; return true; }, name); if (ok2) { const b = await ev(() => window.__b); await tap(b[0], b[1]); await wait(900); } return ok2; };
          for (const [name, key] of [['Satchel', 'satchel'], ['Journal', 'journal']]) { const opened = await menu(name); const s = await P(); if (ok(opened && s.ui, `F11 the menu's ${name} did not open it`)) { await look(key); const pc = await at('.dd-panel'); if (pc) await flick(pc[0], pc[1], -120, 0); await wait(700); ok(!(await P()).ui, `F11 a flick did not close the ${key}`); } }
          const rd = await tapSel('#dd-touch .dd-tap[data-tap=map], .dd-hud .dd-tap[data-tap=map]'); await wait(900); const s = await P(); if (ok(rd && s.ui, 'F11 a tap on the radar did not open the map')) { await look('map'); const pc = await at('.dd-panel'); if (pc) await flick(pc[0], pc[1], 120, 0); await wait(700); ok(!(await P()).ui, 'F11 a flick did not close the map'); } }
        // F12: a subtitle and a note go at a flick
        { await ev(() => { const p = __drover.story.players[0]; p.say = { name: 'npc.hattie', line: 'talk.bump', t: 8 }; p.note = 'note.whistle_far'; p.noteT = 8; }); await wait(600); await look('a subtitle and a note');
          const sy = await at('.dd-hud:not([hidden]) .dd-say'); if (sy) await flick(sy[0], sy[1], 110, 0); await wait(400); const nt = await at('.dd-hud:not([hidden]) .dd-tnote'); if (nt) await flick(nt[0], nt[1], 110, 0); await wait(400);
          const s = await P(); ok(!s.say && s.noteT <= 0, `F12 after the flicks: ${s.say ? 'the subtitle stays' : 'no subtitle'}, ${s.noteT > 0 ? 'the note stays' : 'no note'}`); }
        // A3: a key pressed: the touch layer goes, the prompts come back in the keys' words
        { await ev(() => { const r = __drover.story.players[0].rider; r.horse.place(r.x + 1.4 * 16, r.y, r.yaw); }); await wait(600); await tab.keyboard.press('KeyW'); await wait(900);
          const k = await ev(() => ({ layer: !!document.querySelector('#dd-touch') && getComputedStyle(document.querySelector('#dd-touch')).display !== 'none', prompt: (document.querySelector('.dd-hud:not([hidden]) .dd-prompt kbd') || {}).textContent || null })); ok(!k.layer && k.prompt === 'E', `A3 after a key: the touch layer ${k.layer ? 'stays' : 'gone'}, the prompt reads ${JSON.stringify(k.prompt)}`);
          const t = await at('#dd-touch, canvas'); await tap(vp.width * .8, vp.height * .2); await wait(500); }
        // F14: the left hand mirrors; Hidden leaves the stick and the look
        { await ev(() => __drover.game.settings.set('hand', 'left')); await wait(700); const m = await look('the left hand'); const f = m.core.fire, l = m.core.aim; ok(f && f.x1 < vp.width / 2 && (!l || l.x1 < vp.width / 2 + 60), `F14 left hand: FIRE at ${JSON.stringify(f)}`);
          const a = await P(); const end = await stick(0, -60, 1000, 1, vp.width * .8, vp.height * .78); await end(); const b = await P(); ok(Math.hypot(b.x - a.x, b.y - a.y) / 16 >= 1.5, 'F14 left hand: the stick on the right did not walk');
          await ev(() => __drover.game.settings.set('hand', 'right')); await ev(() => __drover.game.settings.set('touch', 'off')); await wait(600);
          const hid = await ev(() => { const e = document.querySelector('#dd-touch'); return !e || getComputedStyle(e).display === 'none' || e.hidden; }); await lookAt(); const c = await P(); const end2 = await stick(0, -60, 1000); await end2(); const d = await P();
          await touch('touchStart', [[fx, fy, 2]]); for (let k = 1; k <= 6; k++) { await touch('touchMove', [[fx + k * 15, fy, 2]]); await wait(30); } await touch('touchEnd', [[fx + 90, fy, 2]]); await wait(200); const e2 = await P();
          ok(hid && Math.hypot(d.x - c.x, d.y - c.y) / 16 >= 1.5 && Math.abs(e2.orbit - d.orbit) >= .3, `F14 Hidden: the layer ${hid ? 'gone' : 'shown'}, walked ${(Math.hypot(d.x - c.x, d.y - c.y) / 16).toFixed(1)} m, looked ${Math.abs(e2.orbit - d.orbit).toFixed(2)} rad`); await ev(() => __drover.game.settings.set('touch', 'auto')); await wait(500); }
        // F13: the rounds: a Mail Run by stick, rim, SPUR and JUMP; a quick draw won by FIRE (its aim help); the results flicked away
        { await ev(() => __drover.game.go('stage', { mode: 'mail', session: false })); await tab.waitForFunction(() => __drover.stage.modeId === 'mail' && __drover.stage.phase === 'play', null, { timeout: 40000 }).catch(() => {}); await wait(300); await look('a Mail Run');
          const r0 = await ev(() => [__drover.stage.me.x, __drover.stage.me.y]), sp = await at('#dd-touch [data-act=sprint]'), jp = await at('#dd-touch [data-act=jump]'); const end = await stick(0, -70, 300);
          for (let k = 0; k < 2 && sp; k++) { await touch('touchStart', [[vp.width * .2, vp.height * .78 - 70, 1], [sp[0], sp[1], 4]]); await wait(70); await touch('touchEnd', [[sp[0], sp[1], 4]]); await wait(500); }
          await tab.waitForFunction(() => Math.abs(__drover.stage.me.speed || 0) > 70, null, { timeout: 6000 }).catch(() => {});   // (the horse at speed: she jumps only moving)
          await ev(() => { window.__jumped = false; const poll = () => { const h = __drover.stage.me && __drover.stage.me.horse; if (h && (h.air || h.vz > 0)) window.__jumped = true; else if (!window.__jumpEnd) requestAnimationFrame(poll); }; window.__jumpEnd = false; requestAnimationFrame(poll); });   // (watched every frame: a jump is soon over)
          let jumped = false; for (let k = 0; k < 3 && jp && !jumped; k++) { await touch('touchStart', [[vp.width * .2, vp.height * .78 - 70, 1], [jp[0], jp[1], 5]]); await wait(70); await touch('touchEnd', [[jp[0], jp[1], 5]]); await wait(1200); jumped = await ev(() => window.__jumped); } await ev(() => { window.__jumpEnd = true; });
          await gwait(3); await tab.waitForFunction(r0 => Math.hypot(__drover.stage.me.x - r0[0], __drover.stage.me.y - r0[1]) / 16 >= 20, r0, { timeout: 15000 }).catch(() => {});   // (game seconds, then on till 20 m if this slow browser's game time fell behind)
          await end(); const r1 = await ev(() => [__drover.stage.me.x, __drover.stage.me.y]); const rode = Math.hypot(r1[0] - r0[0], r1[1] - r0[1]) / 16;
          ok(rode >= 20 && jumped, `F13 a Mail Run by touch rode ${rode.toFixed(1)} m, ${jumped ? 'jumped' : 'did not jump'}`); seen.F13 = `Mail Run ${rode.toFixed(0)} m`;
          await ev(() => __drover.game.go('stage', { mode: 'moment', session: false, moment: 'quick-draw', region: 'showdown' })); await tab.waitForFunction(() => __drover.stage.modeId === 'moment' && __drover.stage.phase === 'play', null, { timeout: 40000 }).catch(() => {}); await wait(200); await look('a quick draw');
          await ev(() => { const st = __drover.stage, me = st.me, g = st.riders.find(r => r !== me && r.alive); if (g) { const a = Math.atan2(g.y - me.y, g.x - me.x) + .4; me.yaw = a; if (me.horse) me.horse.yaw = a; } });   // (turned 23° off him: the aim help's to find)
          const f = await at('#dd-touch [data-act=fire]'); for (let k = 0; k < 8 && f; k++) { await tap(f[0], f[1]); await wait(500); if (await ev(() => __drover.stage.won === true || __drover.stage.phase === 'results')) break; }
          const won = await ev(() => __drover.stage.won); ok(won === true, `F13 the quick draw by FIRE: ${won === true ? 'won' : 'not won (' + won + ')'}`);
          await tab.waitForFunction(() => !!document.querySelector('.dd-results'), null, { timeout: 15000 }).catch(() => {}); await wait(700); await look('the results');
          const rc = await at('.dd-results .dd-card'); if (rc) await flick(rc[0], rc[1], 130, 0); await tab.waitForFunction(() => __drover.game.sceneName === 'title', null, { timeout: 10000 }).catch(() => {}); ok(await ev(() => __drover.game.sceneName) === 'title', 'F13 a flick on the results card did not go back to the title'); }
        // I4: FIRE, AIM, JUMP, RUN and WEAPON in one place in every play state
        { const play = Object.entries(seen).filter(([, m]) => m && m.play && m.core).map(([k, m]) => [k, m]); const first = {};
          for (const [k, m] of play) for (const [a, r] of Object.entries(m.core)) { if (!first[a]) first[a] = [k, r]; else if (JSON.stringify(first[a][1]) !== JSON.stringify(r) && !(k === 'the left hand')) bad.push(`I4 ${a} moved: ${first[a][0]} ${JSON.stringify(first[a][1])} -> ${k} ${JSON.stringify(r)}`); } }
      } catch (e) { bad.push('the run stopped: ' + String(e.message).split('\n')[0]); }
      if (errors.length) bad.push('I6 ' + errors.slice(0, 2).join(' | '));
      await tab.screenshot({ path: path.join(out, `phone-${tag}.png`) }).catch(() => {});
      const hf = seen.start && seen.start.hfov;
      echo.push(`${tag}${upright ? ' upright' : ' on its side'}: ${bad.length ? 'FAIL ' + [...new Set(bad)].slice(0, 12).join(' | ') : `PASS (I1-I7 in ${Object.keys(seen).filter(k => seen[k] && seen[k].W).length} states; the view ${hf}° across; ${[seen.F2, seen.F5, seen.F13].filter(Boolean).join('; ')})`}`);
      if (bad.length) fails.push(tag);
      await ctx.close();
    }
  });
  return { status: fails.length ? 'FAIL' : 'PASS', detail: `${phones.length * 2} phone cases (${phones.map(p => p.join('x')).join(', ')}, upright and on its side), real touches: ${fails.length ? fails.length + ' failing' : 'I1-I7 in every state, F1-F14, A2 and A3'}`, echo };
}
export default stage;

// alone: node build/stages/touch.mjs [--phones 390x844] [--root dev] | --baseline
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), argv = process.argv.slice(2), arg = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
  if (argv.includes('--baseline')) {
    const dev = arg('--root') === 'dev', eds = JSON.parse(readFileSync(path.join(ROOT, 'build/editions.json'), 'utf8')), story = eds.find(e => e.edition === 'story');
    await session(dev ? ROOT : path.join(ROOT, 'package'), async ({ browser, url }) => {
      const { out, errors } = await desktop(browser, url + (dev ? '/drover/index.html' : `/games/${story.folder}/index.html`));
      mkdirSync(path.join(ROOT, 'evidence/touch'), { recursive: true });
      writeFileSync(path.join(ROOT, 'evidence/touch/desktop-baseline.json'), JSON.stringify(out, null, 1) + '\n'); console.log(JSON.stringify(out), errors);
    });
  } else {
    const phones = arg('--phones') ? arg('--phones').split(',').map(s => s.split('x').map(Number)) : null;
    const r = await stage({ ROOT, quick: argv.includes('--quick'), phones, dev: arg('--root') === 'dev' });
    console.log(r.status, r.detail); for (const l of r.echo) console.log('  ' + l);
  }
}
