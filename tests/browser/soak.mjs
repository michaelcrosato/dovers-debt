// The soak (G4): twenty minutes of the Story's game time played by a bot through the real controls, frames drawn as it
// goes (one in four steps), and nothing may go wrong: no page error, every position finite, the lists that grow in play
// (prints, tracers, bodies, the townsfolk out) bounded, the script heap not climbing. The bot rides between places on
// auto-ride (the cinematic camera with a waypoint), shops and greets in Tallow Springs, hunts and skins on the grass,
// gives to the tin, eats and sleeps at the camp, robs a stranger and surrenders, saves and loads.
// Run: node tests/browser/soak.mjs [minutes] [out]  (writes evidence/g4/soak.txt, or out)
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { session, open, scene } from './lib.mjs';
import { SETUP } from './systems.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MINUTES = +(process.argv[2] || 20);

/** the bot, defined in the page: a list of errands done one after another, round and round, by the controls */
export const BOT = (order, trace) => {
  const { g, S, I, M, adv, T, door, spot, focus, unfocus, drawGun, atDoor } = __T;
  let P = S.players[0], r = P.rider, frame = 0;
  const log = [], stats = { draws: 0, drawMs: 0, errands: {}, nudges: 0, maxPrints: 0, maxTracers: 0, maxActors: 0, maxOut: 0, kills: 0, skins: 0, buys: 0, greets: 0, gave: 0, slept: 0, saves: 0, loads: 0, robbed: 0, surrendered: 0, rides: 0 };
  /** one step of 1/60 s: a frame drawn every fourth */
  let played = 0;
  const tick = () => { frame++; played += 1 / 60; if (g.paused) { stats.paused = (stats.paused || 0) + 1; log.push('paused at ' + played.toFixed(1) + ' (' + (g.pauseReason || '') + ')'); g.resume(); } const draw = frame % 4 === 0; const t0 = draw ? performance.now() : 0; g.advance(1 / 60, { draw }); if (draw) { stats.draws++; stats.drawMs += performance.now() - t0; }
    P = S.players[0]; r = P.rider; stats.maxPrints = Math.max(stats.maxPrints, S.wild.prints.length); stats.maxTracers = Math.max(stats.maxTracers, S.combat.tracers.length); stats.maxActors = Math.max(stats.maxActors, (S.world.actors || []).length); stats.maxOut = Math.max(stats.maxOut, S.town.out.length); };
  const wait = s => { for (let t = 0; t < s; t += 1 / 60) tick(); };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const at = () => [r.x / M, r.y / M];
  const look = (x, y) => { P.cam.yaw = Math.atan2(y - r.y, x - r.x); P.cam.base = P.cam.yaw; P.cam.orbit = 0; };
  /** walk (on foot) to (m, n) metres by the stick, the camera turned that way; a nudge if stuck */
  const walkTo = (m, n, within = 1.6, max = 40) => { let t = 0, last = at(), still = 0; while (dist(at(), [m, n]) > within && t < max) { look(m * M, n * M); I.hold('mvUp'); I.hold('sprint', dist(at(), [m, n]) > 6); tick(); t += 1 / 60;
      if (t % 1 < 1 / 60) { if (dist(at(), last) < .3) still++; else still = 0; last = at(); if (still > 3) { stats.nudges++; r.place(r.x + Math.cos(P.cam.yaw + 1.2) * 2 * M, r.y + Math.sin(P.cam.yaw + 1.2) * 2 * M); still = 0; } } }
    I.hold('mvUp', false); I.hold('sprint', false); wait(.3); return dist(at(), [m, n]) <= within + .5; };
  /** into the saddle: whistle her over if she is far, then mount */
  const mount = () => { if (r.riding) return true; const h = r.horse; if (!h) return false; if (Math.hypot(h.x - r.x, h.y - r.y) > 150 * M) walkTo(h.x / M, h.y / M, 140, 150);   // (a whistle carries 160 m)
    if (Math.hypot(h.x - r.x, h.y - r.y) > 8 * M) { I.tap('whistle'); let k = 0; while (Math.hypot(h.x - r.x, h.y - r.y) > 5 * M && k++ < 60 * 30) tick(); }
    walkTo(h.x / M - Math.cos(h.yaw - Math.PI / 2) * 1.2, h.y / M - Math.sin(h.yaw - Math.PI / 2) * 1.2, 1.4, 15); const pr = P.ctl.prompts.map(x => x.text).join('/'); I.tap('use'); wait(1.3); if (!r.riding) log.push(`mount failed: horse ${(Math.hypot(h.x - r.x, h.y - r.y) / M).toFixed(1)} m, ai ${h.ai}, prompts ${pr}, panels ${!!S.trade.panel}/${!!S.camp.panel}, leading ${!!r.leading}, carry ${!!r.carry}`); return r.riding; };
  const dismount = () => { if (!r.riding) return; let k = 0; while (r.horse.speed > 5 && k++ < 300) tick(); I.tap('use'); wait(1); };
  /** ride to a place: the waypoint, the cinematic camera (auto-ride); the stick if auto-ride gives out short of it */
  const rideTo = (m, n, within = 25) => { stats.rides++; if (!mount()) { walkTo(m, n, within, 120); return; } P.waypoint = [m * M, n * M]; if (!P.cineOn) I.tap('camera'); tick(); let t = 0;
    let lastAt = at(), steps = 0; const every = trace ? 60 : 600;
    while (dist(at(), [m, n]) > within && t < 200) { if (!P.auto) { look(m * M, n * M); I.hold('mvUp'); I.hold('sprint', true); } tick(); t += 1 / 60;
      if (++steps % every === 0) { const h = r.horse, row = `${t.toFixed(0)}s ${at().map(Math.round)} sp ${Math.round(h.speed)} gait ${h.gait} auto ${P.auto} cine ${P.cineOn} riding ${r.riding} h.ai ${h.ai} down ${h.downT > 0} fright ${(h.fright || 0).toFixed(1)} balk ${!!h.balked} yaw ${h.yaw.toFixed(2)}`; if (trace) log.push(row); else if (dist(at(), lastAt) < 3) log.push('stalled: ' + row); lastAt = at(); } }
    const end = at(); I.hold('mvUp', false); I.hold('sprint', false); if (P.cineOn) I.tap('camera'); P.waypoint = null; wait(.4); log.push(`rode to ${m | 0},${n | 0}: ${t.toFixed(0)} s, ended ${end.map(Math.round)}${dist(end, [m, n]) > within ? ' SHORT' : ''}`); };
  const ERRANDS = {
    town() {
      rideTo(1215, 1046); dismount();
      const ds = door('store'); const ok = walkTo(ds[0], ds[1] + 1.6, .6); const pr = P.ctl.prompts.map(x => x.text).join('/'); I.tap('use'); wait(.3); log.push(`store door ${ok} at ${at().map(Math.round)} prompts ${pr} panel ${!!S.trade.panel}`);
      if (S.trade.panel) { const rows = S.trade.panel.o.cols[0].rows, i = rows.findIndex(x => x.label === T('item.beans')); for (let k = 0; k < i; k++) { I.tap('down'); tick(); } const b = S.satchel.count('beans'); I.tap('confirm'); wait(.2); if (S.satchel.count('beans') > b) stats.buys++; I.tap('cancel'); wait(.2); }
      const q = S.town.near(r.x, r.y, 30 * M); if (q) { focus(q.r); I.tap('use'); wait(.2); unfocus(); stats.greets++; }
      walkTo(r.x / M + 6, r.y / M); mount();
    },
    hunt() {
      rideTo(860, 1380, 30); const dd = x => Math.hypot(x.x - r.x, x.y - r.y);
      const pick = () => S.wild.animals.filter(x => x.alive && x.kind !== 'wolf').sort((x, y) => (x.kind === 'pronghorn' ? 0 : 1) - (y.kind === 'pronghorn' ? 0 : 1) || dd(x) - dd(y))[0];
      let a = pick(); if (!a) { wait(6); a = pick(); } if (!a) return;
      if (dd(a) > 90 * M) rideTo(a.x / M, a.y / M, 80);
      dismount(); P.arms.equip('repeater'); I.tap('crouch'); wait(.3);
      let t = 0; while (a.alive && dd(a) > 45 * M && t < 60) { look(a.x, a.y); I.hold('mvUp'); tick(); t += 1 / 60; } I.hold('mvUp', false);
      // aim at the chest, tracking it, then fire; up to six shots
      const chest = () => { const sh = a.hitShapes().find(x => x.zone === 'chest'); return sh ? [(sh.a[0] + sh.b[0]) / 2, (sh.a[1] + sh.b[1]) / 2, (sh.a[2] + sh.b[2]) / 2] : [a.x, a.y, a.z + 10]; };
      for (let shot = 0; shot < 6 && a.alive && dd(a) < 110 * M; shot++) {
        look(a.x, a.y); I.hold('aim'); for (let k = 0; k < 24; k++) { const c = P.cam.pose || { x: r.x, y: r.y, z: r.z + 24 }, q = chest(); P.cam.yaw = Math.atan2(q[1] - c.y, q[0] - c.x); P.cam.pitch = Math.atan2(q[2] - c.z, Math.hypot(q[0] - c.x, q[1] - c.y)) + .04;   // (the reticle sits 0.04 rad under the camera's pitch)
                   P.cam.orbit = P.cam.yaw - P.cam.base; tick(); }
        const d0 = dd(a), hp0 = a.hp, st0 = a.state; I.tap('fire'); wait(.75); if (trace) log.push(`shot ${shot}: ${(d0 / M).toFixed(0)} m, ${st0}, hp ${hp0} → ${a.hp}, drawn ${r.drawn} ads ${r.ads} crouch ${r.crouch}`);
      }
      I.hold('aim', false); if (r.crouch) I.tap('crouch'); wait(.3);
      log.push(`hunt ${a.kind} ${a.alive ? 'got away' : 'down, ' + a.grade + '★'} at ${(dd(a) / M).toFixed(0)} m`);
      if (!a.alive) { stats.kills++; walkTo(a.x / M - 1.2, a.y / M, .5, 60); I.hold('use'); let k = 0; while (!a.skinned && k++ < 150) tick(); I.hold('use', false); wait(.4); if (a.skinned) stats.skins++; }
      P.arms.equip('revolver');
    },
    camp() {
      rideTo(...spot('wagon', 3).map(v => v / M), 12); dismount(); const w = spot('wagon', 2.2); walkTo(w[0] / M, w[1] / M, .8); I.tap('use'); wait(.3);
      if (S.camp.panel) { const tin = S.ledger.inTin; I.tap('confirm'); wait(.2); if (S.ledger.inTin > tin) stats.gave++; I.tap('cancel'); wait(.2); }
      const f = spot('fire', 2.4); walkTo(f[0] / M, f[1] / M, .8); I.tap('use'); wait(.5);
      if (S.clock.hour > 17 || S.clock.hour < 5) { const b = spot('bed', 1.6); walkTo(b[0] / M, b[1] / M, .8); I.tap('use'); wait(.3); if (S.camp.panel) { I.tap('confirm'); wait(.3); stats.slept++; } }
    },
    law() {
      rideTo(1215, 1046); dismount(); const t0 = S.town.near(r.x, r.y, 40 * M); if (!t0) return; P.arms.equip('revolver'); __T.nearTo(t0.r); drawGun(); focus(t0.r); I.tap('reload'); wait(.2); unfocus(); stats.robbed++;
      let k = 0; while (!S.law.lawNear && k++ < 60 * 40) tick(); if (S.law.lawNear) { I.hold('use'); wait(1); I.hold('use', false); wait(.4); if (!S.law.L.wanted.town) stats.surrendered++; }
    },
    saveLoad() { if (g.saves.save(0)) stats.saves++; wait(.5); if (g.saves.load(0)) stats.loads++; wait(1); }
  };
  const ORDER = order || ['camp', 'town', 'hunt', 'camp', 'saveLoad', 'town', 'hunt', 'law', 'camp'];
  let next = 0;
  return {
    /** play on for s seconds of game time (the errand under way finishes first) */
    run(s) { const until = played + s, errs = []; log.length = 0; while (played < until) { const e = ORDER[next++ % ORDER.length]; const t0 = played; try { ERRANDS[e](); } catch (x) { errs.push(e + ': ' + String(x && x.stack || x).slice(0, 300)); } stats.errands[e] = (stats.errands[e] || 0) + 1; log.push(e + ' ' + (played - t0).toFixed(0) + 's ' + g.sceneName + ' ' + S.clock.hhmm); if (played - t0 < 1) wait(1); }
      const bad = [r.x, r.y, r.z, r.horse.x, r.horse.y].some(v => !Number.isFinite(v)) || S.wild.animals.some(a => !Number.isFinite(a.x + a.y)) || S.town.folk.some(t => !Number.isFinite(t.r.x + t.r.y));
      return { t: played, log: log.slice(), clock: S.clock.hhmm, day: S.clock.day, errs, bad, heap: performance.memory ? performance.memory.usedJSHeapSize : 0, stats: JSON.parse(JSON.stringify(stats)), at: at().map(Math.round), purse: S.purse, tin: S.ledger.inTin }; }
  };
};

export async function soak(minutes = MINUTES, chunk = 30) {
  return session(ROOT, async ({ browser, url }) => {
    const p = await open(browser, `${url}/drover/index.html`, { width: 960, height: 540 });
    await scene(p.tab, 'title'); await p.tab.evaluate(SETUP);
    await p.tab.evaluate(() => { const { g, S, adv } = __T; g.go('story', {}, { fade: 0 }); adv(.5); S.clock.t = 6.5 * 50; });
    await p.tab.evaluate(`window.__soak = (${BOT.toString()})()`);
    const rows = [], t0 = Date.now(); let last = null;
    while (!last || last.t < minutes * 60) {   // (until the game time played reaches the minutes asked: each chunk ends its errand)
      last = await p.tab.evaluate(c => __soak.run(c), chunk);
      const row = `${String(Math.round(last.t)).padStart(5)} s  day ${last.day} ${last.clock}  at ${last.at}  purse $${last.purse.toFixed(2)} tin $${last.tin.toFixed(2)}  heap ${(last.heap / 1e6).toFixed(1)} MB  [${last.log.join('; ')}]${last.errs.length ? '  ERR ' + last.errs.join(' | ') : ''}${last.bad ? '  NON-FINITE' : ''}`;
      rows.push({ ...last, row }); console.log(row);
    }
    const s = last.stats, heaps = rows.map(r => r.heap), errs = rows.flatMap(r => r.errs), pageErr = p.errors.slice();
    const heapGrow = heaps.length > 4 ? (heaps[heaps.length - 1] - heaps[2]) / 1e6 : 0;
    const checks = [
      [`game time played: ${(last.t / 60).toFixed(1)} min (wall ${((Date.now() - t0) / 60000).toFixed(1)} min), ${s.draws} frames drawn (mean ${(s.drawMs / s.draws).toFixed(1)} ms in software GL)`, last.t >= minutes * 60],
      [`page errors: ${pageErr.length}${pageErr.length ? ' — ' + pageErr.slice(0, 3).join(' | ') : ''}`, pageErr.length === 0],
      [`errand exceptions: ${errs.length}${errs.length ? ' — ' + errs.slice(0, 2).join(' | ') : ''}`, errs.length === 0],
      [`positions finite throughout: ${!rows.some(r => r.bad)}`, !rows.some(r => r.bad)],
      [`bounded: prints ≤ ${s.maxPrints}, tracers ≤ ${s.maxTracers}, world actors ≤ ${s.maxActors}, townsfolk out ≤ ${s.maxOut}`, s.maxPrints <= 900 && s.maxTracers < 80 && s.maxActors < 160 && s.maxOut <= 17],
      [`script heap after warm-up ${(heaps[2] / 1e6).toFixed(1)} MB → ${(heaps[heaps.length - 1] / 1e6).toFixed(1)} MB (${heapGrow >= 0 ? '+' : ''}${heapGrow.toFixed(1)} MB)`, heapGrow < 40],
      [`it played: errands ${JSON.stringify(s.errands)}; rides ${s.rides}, buys ${s.buys}, greets ${s.greets}, kills ${s.kills}, skins ${s.skins}, gifts to the tin ${s.gave}, sleeps ${s.slept}, robberies ${s.robbed}, surrenders ${s.surrendered}, saves ${s.saves}, loads ${s.loads}; nudges when stuck ${s.nudges}`, s.rides > 10 && s.buys > 0 && s.kills > 0 && s.gave > 0 && s.loads > 0]
    ];
    await p.close();
    return { rows, checks, pass: checks.every(c => c[1]) };
  });
}
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const res = await soak();
  const out = res.rows.map(r => r.row).concat(['', ...res.checks.map(([d, ok]) => `${ok ? '✓' : '✗'} ${d}`), '', res.pass ? 'SOAK: PASS' : 'SOAK: FAIL']).join('\n');
  console.log(out.split('\n').slice(-10).join('\n'));
  const dest = process.argv[3] || 'evidence/g4/soak.txt'; mkdirSync(path.dirname(path.join(ROOT, dest)), { recursive: true }); writeFileSync(path.join(ROOT, dest), out + '\n');   // (a later soak keeps G4's: node tests/browser/soak.mjs 20 evidence/p8/soak.txt)
  process.exit(res.pass ? 0 : 1);
}
