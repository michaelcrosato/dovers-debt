// The story bot (G6, D3): plays the chapter from the title's New Game to its end through the game's own controls —
// walking and riding (auto-ride to the objective's waypoint), focus and every verb, Sign, Hush, shooting, tying,
// lifting, the gate, the choice — and reaches both endings: the chapter is played once to the choice, saved there, and
// each ending is taken from that save. Long rides that auto-ride does not finish (a rock, a fence) are finished on foot
// by the stick; a body stuck against something is nudged 2 m aside, counted. Played twice in fresh pages: the state
// at each ending must hash the same both times (the game is deterministic in its fixed steps).
// Run: node tests/browser/storybot.mjs   (writes evidence/g6/storybot.txt)
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { session, open, scene } from './lib.mjs';
import { SETUP } from './systems.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** the bot, in the page: returns { ok, log, hashes, stats } */
export const STORY = () => {
  const { g, S, I, M, T, door, spot, focus, unfocus, aimAt } = __T;
  let P = S.players[0], r = P.rider;
  const log = [], stats = { nudges: 0, rides: 0, shots: 0, kills: 0, retries: 0, hush: 0, steps: 0 };
  let played = 0;
  const tick = () => { if (g.paused) g.resume(); g.advance(1 / 60, { draw: (++stats.steps % 30) === 0 }); played += 1 / 60; P = S.players[0]; r = P.rider; };
  const wait = s => { for (let t = 0; t < s; t += 1 / 60) tick(); };
  const at = () => [r.x / M, r.y / M], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const look = (x, y) => { P.cam.yaw = Math.atan2(y - r.y, x - r.x); P.cam.base = P.cam.yaw; P.cam.orbit = 0; };
  const obj = () => S.chapter.C.objective(), step = () => { const o = obj(); return o ? o.mission + '.' + o.id : 'over'; };
  const until = (f, s = 30) => { for (let t = 0; t < s && !f(); t += 1 / 60) tick(); return f(); };
  const walkTo = (m, n, within = 1.4, max = 60) => { let t = 0, last = at(), still = 0;
    while (dist(at(), [m, n]) > within && t < max) { look(m * M, n * M); I.hold('mvUp'); I.hold('sprint', dist(at(), [m, n]) > 8); tick(); t += 1 / 60;
      if (t % 1 < 1 / 60) { if (dist(at(), last) < .3) still++; else still = 0; last = at(); if (still > 3) { stats.nudges++; r.place(r.x + Math.cos(P.cam.yaw + 1.2) * 2 * M, r.y + Math.sin(P.cam.yaw + 1.2) * 2 * M); still = 0; } } }
    I.hold('mvUp', false); I.hold('sprint', false); wait(.2); return dist(at(), [m, n]) <= within + .5; };
  const mount = () => { if (r.riding) return true; const h = r.horse; if (!h) return false; if (r.crouch) { I.tap('crouch'); wait(.3); } if (r.drawn || r.ads) { I.hold('aim', false); wait(.3); }
    for (let k = 0; k < 3 && Math.hypot(h.x - r.x, h.y - r.y) > 8 * M; k++) { if (Math.hypot(h.x - r.x, h.y - r.y) > 150 * M) walkTo(h.x / M, h.y / M, 120, 60); I.tap('whistle'); if (!until(() => Math.hypot(h.x - r.x, h.y - r.y) < 5 * M, 15)) walkTo(h.x / M, h.y / M, 4, 40); }   // (whistled; if she can't come, go to her)
    const mountText = T('prompt.mount', { name: h.name }).split(' ')[0];
    for (let k = 0; k < 4 && !r.riding; k++) { const side = h.yaw - Math.PI / 2 + (k % 2 ? Math.PI : 0); walkTo(h.x / M + Math.cos(side) * 1.2, h.y / M + Math.sin(side) * 1.2, .8, 15); wait(.1);
      const top = P.ctl.prompts[0]; if (top && (top.text.startsWith(mountText) || (r.carry && top.text.startsWith(T('prompt.stow', { name: h.name }).split(' ')[0])))) { I.tap('use'); wait(1.3); } else wait(.3); }   // (the press only when mounting, or putting what she carries on the horse, is what it would do)
    return r.riding; };
  const dismount = () => { if (!r.riding) return; until(() => Math.abs(r.horse.speed) < 5, 6); const pr = P.ctl.prompts.map(x => x.text).join('/'); I.tap('use'); wait(1.2); if (r.riding) log.push(`dismount failed: speed ${Math.abs(r.horse.speed).toFixed(0)}, cine ${P.cineOn}, auto ${P.auto}, prompts ${pr}, panels ${!!S.trade.panel}/${!!S.camp.panel}/${!!S.mapPanel}/${!!S.journal}`); };
  /** a pack hunting her (wolves hunt riders at night north of the creek; they lunge at the horse, which spooks to a walk
   *  and can throw her): the reins let go, the gun on the nearest through the camera, fired, until they are down or have
   *  run, as a player would; then back in the saddle */
  const wolvesOn = (R = 40) => S.wild.animals.filter(a => a.kind === 'wolf' && a.alive && a.state === 'attack' && Math.hypot(a.x - r.x, a.y - r.y) < R * M).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y));
  const fightWolves = () => { I.hold('mvUp', false); I.hold('sprint', false); let k = 0;
    for (; k < 40 && r.alive; k++) { const q = wolvesOn()[0]; if (!q) break; aimOn(() => [q.x, q.y, q.z + 10], q, .3); I.tap('fire'); stats.shots++; wait(.3); }
    I.hold('aim', false); wait(.2); log.push(`    wolves on her: ${k} shots; ${S.wild.animals.filter(a => a.kind === 'wolf' && a.alive && a.state === 'attack').length} still hunting; Jo hp ${r.hp.toFixed(0)}, riding ${r.riding}`); };
  const rideTo = (m, n, within = 20, max = 300, stop = null, stick = false) => { if (dist(at(), [m, n]) < 150 && !r.riding) return walkTo(m, n, within, 90); stats.rides++; if (!mount()) { log.push('mount failed: horse ' + (Math.hypot(r.horse.x - r.x, r.horse.y - r.y) / M).toFixed(0) + ' m, prompts ' + P.ctl.prompts.map(x => x.text).join('/')); return walkTo(m, n, within, max); } P.waypoint = [m * M, n * M]; if (!P.cineOn && !stick) I.tap('camera'); tick(); let t = 0, last = at(), still = 0;   /* (stick: ridden by the stick across country, no auto-ride along the roads) */
    while (dist(at(), [m, n]) > within && t < max && !(stop && stop())) { if (!P.auto) { look(m * M, n * M); I.hold('mvUp'); I.hold('sprint', true); } tick(); t += 1 / 60;
      if (t % .5 < 1 / 60 && r.alive && wolvesOn(30).length) { fightWolves(); if (!r.riding && r.alive) mount(); P.waypoint = [m * M, n * M]; if (!P.cineOn && !stick && r.riding) I.tap('camera'); tick(); }
      if (t % 2 < 1 / 60) { if (dist(at(), last) < 1) still++; else still = 0; last = at(); if (still > 2) { stats.nudges++; r.place(r.x + Math.cos(r.yaw + 1.2) * 3 * M, r.y + Math.sin(r.yaw + 1.2) * 3 * M, r.yaw); still = 0; } } }
    I.hold('mvUp', false); I.hold('sprint', false); if (P.cineOn) I.tap('camera'); wait(.3); log.push(`rode to ${m | 0},${n | 0} in ${t.toFixed(0)} s${dist(at(), [m, n]) > within ? ' SHORT at ' + at().map(Math.round) + ' riding ' + r.riding + ' (horse speed ' + (r.horse ? Math.abs(r.horse.speed).toFixed(0) + ', fright ' + (r.horse.fright || 0).toFixed(1) : '-') + '; nudges ' + stats.nudges + '; waypoint ' + (P.waypoint ? P.waypoint.map(v => Math.round(v / M)) : '-') + '; Jo hp ' + r.hp.toFixed(0) + ')' : ''}`); return dist(at(), [m, n]) <= within; };
  /** the view onto point q (the reticle sits 0.04 rad below the camera's pitch), aim held, for s seconds; true when
   *  the game's own aim trace is on who */
  const aimOn = (q, who, s = .5) => { I.hold('aim'); let on = false; for (let t = 0; t < s; t += 1 / 60) { const c = P.cam.pose || { x: r.x, y: r.y, z: r.z + 24 }, Q = typeof q === 'function' ? q() : q;
      P.cam.yaw = Math.atan2(Q[1] - c.y, Q[0] - c.x); P.cam.pitch = Math.atan2(Q[2] - c.z, Math.hypot(Q[0] - c.x, Q[1] - c.y)) + .04; P.cam.orbit = P.cam.yaw - P.cam.base; tick(); on = !!(P.aimHit && P.aimHit.who === who); }
    return on; };
  const greet = q => { walkTo(q.x / M - 2.4, q.y / M, 1, 30); focus(q); I.tap('use'); wait(.3); unfocus(); wait(Math.max(.5, (P.say ? P.say.t : 0))); };
  const outfit = id => S.camp.folk.find(f => f.outfit === id) || (id === 'hattie' && S.chapter.hattie);
  /** shoot q down through the controls: the camera onto its chest, aim held, fire; until it is down, tied or given up */
  const fight = (q, max = 14) => { for (let k = 0; k < max && q.alive && !q.tied && !q.surrendered; k++) { aimOn(() => [q.x, q.y, q.z + (q.riding ? 34 : q.crouch ? 12 : 19)], q, .45); I.tap('fire'); stats.shots++; wait(.4); }
    I.hold('aim', false); wait(.2); if (!q.alive) stats.kills++; };
  const hash = () => { const d = S.save().data; delete d.seen; const s = JSON.stringify(d); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
  const guard = (name, f) => { const s0 = step(), t0 = played; if (!obj() || obj().id !== name) { log.push(`${name}: not the objective now (${s0})`); return; } f(); if (window.__hashLog) { window.__hashLog.push(name + ' ' + hash() + ' ' + at().map(Math.round) + ' ' + S.clock.hhmm); if (window.__dumpAt === name) { const d = S.save().data; delete d.seen; window.__dump = JSON.stringify(d); } } log.push(`${name}: ${s0} → ${step()} (${(played - t0).toFixed(0)} s, day ${S.clock.day} ${S.clock.hhmm})`); };

  const M1 = () => {
    guard('wake', () => { walkTo(r.x / M + 3, r.y / M); });
    guard('greet', () => { for (const id of ['hattie', 'sid', 'calder']) greet(outfit(id)); });
    guard('tend', () => { const h = r.horse; walkTo(h.x / M - 2, h.y / M, 1, 30); focus(h); I.tap('verb'); wait(2.4); I.tap('reload'); wait(2.2); unfocus(); });
    guard('ledger', () => { const w = spot('wagon', 2.2); walkTo(w[0] / M, w[1] / M, .8); I.tap('use'); wait(.4); if (S.camp.panel) { I.tap('cancel'); wait(.3); } wait(8); });
    guard('corral', () => { const wp = P.waypoint; walkTo(wp[0] / M, wp[1] / M, 6); wait(3); });
    guard('track', () => { I.hold('sign'); const wp = P.waypoint; rideTo(wp[0] / M, wp[1] / M, 12); I.hold('sign', false); wait(4); });
    guard('calder', () => { const c = outfit('calder'); rideTo(c.x / M, c.y / M, 8); dismount(); greet(c); wait(6); });
  };
  const M2 = () => {
    guard('ride', () => { mount(); const wp = P.waypoint; let t = 0; P.waypoint = wp; I.tap('camera'); while (!S.chapter.C.flags.stranger_met && t < 200) { tick(); t += 1 / 60; } if (P.cineOn) I.tap('camera'); });
    guard('stranger', () => { const C = S.enc.cur; if (C && C.who.man) { dismount(); greet(C.who.man); } until(() => S.chapter.C.flags.stranger_done, 10); });
    guard('draw', () => { const wp = [960, 1094]; rideTo(...wp, 40); until(() => S.chapter.cast.draw, 20); const G = S.chapter.cast.draw || []; dismount(); for (const q of G) fight(q.r); until(() => S.chapter.C.flags.ambush_done, 10); });
    guard('town', () => { rideTo(1205, 1046, 25); });
    guard('marshal', () => { dismount(); const d = door('marshal'); walkTo(d[0], d[1] + 2, 1.2); wait(16); });
  };
  const M3 = () => {
    guard('sid', () => { rideTo(...spot('wagon', 4).map(v => v / M), 10); dismount(); const sid = outfit('sid'), f0 = focus(sid), who = P.ctl.focusP, pr = P.ctl.prompts.map(x => x.text).join('/'); unfocus(); greet(sid); log.push(`  at Sid: focus ${f0 ? 'Sid' : who ? (who.name || who.outfit || who.kind || '?') : 'none'}; Jo ${at().map(Math.round)}, Sid ${[sid.x / M, sid.y / M].map(Math.round)}, Juniper ${r.horse ? [r.horse.x / M, r.horse.y / M].map(Math.round) : '-'}; prompts ${pr}; asked ${!!S.chapter.C.flags.meat_asked}`); wait(12); });
    guard('kill', () => { P.arms.equip('repeater'); const dd = x => Math.hypot(x.x - r.x, x.y - r.y);
      let held = false;
      for (let tries = 0; tries < 6 && !S.chapter.C.flags.clean_kill; tries++) { const a = S.wild.animals.filter(x => x.alive && x.kind === 'pronghorn').sort((x, y) => dd(x) - dd(y))[0]; if (!a) { rideTo(r.x / M + 60, r.y / M - 120, 20); wait(5); continue; }
        const d0 = dd(a) / M; if (dd(a) > 160 * M || held) { mount(); rideTo(a.x / M, a.y / M, held ? 100 : 130, 300, null, true); }   // (across the grass to the herd, as a hunter rides, not along the roads; a rider puts them up at 70 m: off the horse well before)
        log.push(`  stalk: start ${d0.toFixed(0)} m, after the ride ${(dd(a) / M).toFixed(0)} m ${a.state}, riding ${r.riding}`); dismount(); let t = 0; if (a.state === 'flee') { until(() => a.state !== 'flee', 12); }   // (a herd put up settles again: wait for it)
        log.push(`  stalk: upright to ${(dd(a) / M).toFixed(0)} m ${a.state}, riding ${r.riding}; Jo ${at().map(Math.round)}, it ${[a.x / M, a.y / M].map(Math.round)}`); if (!r.crouch) I.tap('crouch'); wait(.3); t = 0; let gain = [at(), 0]; held = false; while (a.alive && dd(a) > 41 * M && t < 200) { look(a.x, a.y); I.hold('mvUp'); tick(); t += 1 / 60; if (t - gain[1] >= 4) { if (dist(at(), gain[0]) < 1.5) { held = true; break; } gain = [at(), t]; } } I.hold('mvUp', false);   /* (held by a bank or a wall: ride round to it next time) */ log.push(`  stalk: crouched to ${(dd(a) / M).toFixed(0)} m${held ? ' (held)' : ''}; Jo ${at().map(Math.round)} z ${(r.z / M).toFixed(1)}, it ${[a.x / M, a.y / M].map(Math.round)}`);   // (then crouched to 41 m: a crouched hunter puts them up at 38.5 m; the heart, 0.22 m round, is near certain there and a coin toss at 50)
        const chest = () => { const sh = a.hitShapes().find(x => x.zone === 'chest'); return sh ? [(sh.a[0] + sh.b[0]) / 2, (sh.a[1] + sh.b[1]) / 2, (sh.a[2] + sh.b[2]) / 2] : [a.x, a.y, a.z + 10]; };
        // (a clean kill is a shot to the heart: the bot holds its aim until the reticle is on the chest a moment, as the
        //  grazing animal turns broadside, not on the hindquarters in front of it, with the rifle's own line clear; failing
        //  that it creeps round it on the arc, crouched, and waits again)
        const onChest = () => !!(P.aimHit && P.aimHit.who === a && P.aimHit.zone === 'chest');
        // (the rifle's own line, from the gun, not the eye above it: clear to the heart and 0.12 m round it, the shot's
        //  spread, with no crest of the ground or anything else in the way short of it)
        const clearShot = () => { const g = P.gunOrigin(), C = chest(), v = [C[0] - g[0], C[1] - g[1], C[2] - g[2]], L0 = Math.hypot(...v), d = v.map(x => x / L0), h = S.combat.trace(g, d, L0 + 2 * M, r);
          if (!h || h.who !== a || h.zone !== 'chest') { why.line++; return false; }   /* (the rifle's line meets the heart first: not the haunch in front of it, not a crest) */
          if (Math.abs(Math.sin(Math.atan2(d[1], d[0]) - a.yaw)) < .64) { why.angle++; return false; }   /* (near broadside, within 50°: quartering away, the haunch hides all but a sliver of the heart) */
          const fw = [Math.cos(a.yaw), Math.sin(a.yaw)]; for (const [ox, oz] of [[.08, 0], [-.08, 0], [0, .08], [0, -.08]]) { const T = [C[0] + fw[0] * ox * M, C[1] + fw[1] * ox * M, C[2] + oz * M], u = [T[0] - g[0], T[1] - g[1], T[2] - g[2]], l = Math.hypot(...u), h2 = S.combat.trace(g, u.map(x => x / l), l + 2 * M, r); if (!h2 || h2.who !== a || h2.zone !== 'chest') { why.edge++; return false; } }   /* (and the heart a hand's breadth round its centre, the spread's reach) */
          for (const oz of [.12, -.12]) { const T = [C[0], C[1], C[2] + oz * M], u = [T[0] - g[0], T[1] - g[1], T[2] - g[2]], l = Math.hypot(...u), w = S.world.ray(g[0], g[1], g[2], u[0] / l, u[1] / l, u[2] / l, l, { level: true }); if (w && w.dist < l - .5 * M) { why.crest++; return false; } } return true; };
        const aimTrue = () => { const c = P.cam.pose; if (!c) { aimOn(chest, a, 1 / 60); return; } const Q = chest(), wy = Math.atan2(Q[1] - c.y, Q[0] - c.x), wp = Math.atan2(Q[2] - c.z, Math.hypot(Q[0] - c.x, Q[1] - c.y));
          P.cam.yaw += Math.atan2(Math.sin(wy - c.yaw), Math.cos(wy - c.yaw)); P.cam.pitch += wp - c.pitch; P.cam.orbit = P.cam.yaw - P.cam.base; tick(); };   /* (the view's own axis, the reticle, brought onto the heart by what it is off by: closed, not reckoned) */
        // (one shot a try, and only a true one: crouched within 46 m, still, the reticle on the heart for half a second
        //  and the rifle's own line meeting it; else creep in again or round it on the arc and wait for it to turn; a
        //  shot from the hip or from too far only wounds or warns them)
        let waited = 0, moved = 0; const spreads = []; let fired = false; const why = { off: 0, moving: 0, line: 0, angle: 0, edge: 0, crest: 0 };
        for (let k = 0; k < 5 && !fired && a.alive && a.state !== 'flee'; k++) {
          if (dd(a) > 46 * M) { if (!r.crouch) I.tap('crouch'); let t2 = 0; while (a.alive && a.state !== 'flee' && dd(a) > 41 * M && t2 < 60) { look(a.x, a.y); I.hold('mvUp'); tick(); t2 += 1 / 60; } I.hold('mvUp', false); wait(.3); }
          I.hold('aim'); let steady = 0;
          for (let t = 0; t < 10 && steady < .5 && a.alive && a.state !== 'flee' && dd(a) < 47 * M; t += 1 / 60) { aimTrue(); steady = !onChest() ? (why.off++, 0) : Math.abs(r.speed) >= 2 ? (why.moving++, 0) : clearShot() ? steady + 1 / 60 : 0; waited += 1 / 60; }
          if (steady >= .5) {
            const sk = P.arms.spreadK(), f0 = S.combat.fire, i0 = S.combat.impact; let res = 'no shot';
            S.combat.fire = (...q) => { const hs = f0.apply(S.combat, q); if (q[0] === r) { res = hs.length ? hs.map(h => (h.who === a ? 'it' : h.who.kind || 'another') + ':' + h.zone).join(',') : 'miss';
              const C = chest(), o = q[2], d = q[3], v = [C[0] - o[0], C[1] - o[1], C[2] - o[2]], tt = v[0] * d[0] + v[1] * d[1] + v[2] * d[2], off = Math.hypot(v[0] - d[0] * tt, v[1] - d[1] * tt, v[2] - d[2] * tt), ap = P.aimHit && P.aimHit.p, aoff = ap ? Math.hypot(ap[0] - C[0], ap[1] - C[1], ap[2] - C[2]) : -1;
              res += ` (spread ×${q[4] && q[4].spreadK != null ? q[4].spreadK.toFixed(2) : '?'} at the shot, its line ${(off / M).toFixed(2)} m off the heart's centre at ${(tt / M).toFixed(0)} m)`; } return hs; };
            let imp = ''; S.combat.impact = (p, gr) => { imp = ` into ${gr ? 'the ground' : 'something'} at ${(Math.hypot(p[0] - r.x, p[1] - r.y) / M).toFixed(1)} m`; return i0.call(S.combat, p, gr); };
            I.tap('fire'); stats.shots++; wait(1.1); S.combat.fire = f0; S.combat.impact = i0; spreads.push(sk.toFixed(2) + ' ' + res.replace(/^miss/, 'miss' + imp));
            fired = true; break; }
          I.hold('aim', false); if (!a.alive || a.state === 'flee') break; moved++;
          if (!r.crouch) I.tap('crouch'); const bear = Math.atan2(r.y - a.y, r.x - a.x), ad = (x, y) => Math.atan2(Math.sin(x - y), Math.cos(x - y)), b1 = a.yaw + Math.PI / 2, b2 = a.yaw - Math.PI / 2, to = Math.abs(ad(bear, b1)) < Math.abs(ad(bear, b2)) ? b1 : b2, side = bear + Math.max(-.7, Math.min(.7, ad(to, bear))), dd0 = Math.min(44, Math.max(40, dd(a) / M));   /* (round toward its nearer broadside) */ walkTo(a.x / M + Math.cos(side) * dd0, a.y / M + Math.sin(side) * dd0, 1, 25); wait(.2);   /* (crouched, round it on the arc: standing would put them up at 70 m) */
        }
        I.hold('aim', false);
        log.push(`  shot: ${spreads.map(x => x.replace(/^[\d.]+ /, '')).join('; ')}; waited ${waited.toFixed(1)} s for its heart under the reticle${moved ? ', moved ' + moved + ' time(s)' : ''} (steps held: ${Object.entries(why).filter(e => e[1]).map(e => e[0] + ' ' + e[1]).join(', ') || 'none'}); weapon condition ${(P.arms.cond[P.arms.cur] ?? 1).toFixed(2)}`);
        I.hold('aim', false); if (r.crouch) I.tap('crouch'); wait(.3); if (!a.alive) stats.kills++;
        log.push(`hunt try ${tries}: ${a.kind} ${a.alive ? 'alive ' + a.state : 'down ' + a.worst} at ${(dd(a) / M).toFixed(0)} m; Jo hp ${r.hp.toFixed(0)} alive ${r.alive}; horse ${(Math.hypot(r.horse.x - r.x, r.horse.y - r.y) / M).toFixed(0)} m ${r.horse.ai}; retries ${S.retries || 0}; wolves ${S.wild.animals.filter(x => x.kind === 'wolf' && x.alive).length}`); }
    });
    guard('skin', () => { const a = S.wild.animals.filter(x => !x.alive && x.byJo && !x.skinned).sort((x, y) => Math.hypot(x.x - r.x, x.y - r.y) - Math.hypot(y.x - r.x, y.y - r.y))[0]; if (!a) return; walkTo(a.x / M - 1.2, a.y / M, .5, 60); I.hold('use'); until(() => a.skinned, 4); I.hold('use', false); wait(.4); });
    guard('bring', () => { const sid = outfit('sid'); rideTo(sid.x / M, sid.y / M + 4, 10); dismount(); walkTo(sid.x / M, sid.y / M + 2, 1, 200); const pr = P.ctl.prompts.map(x => x.text).join('/'); I.tap('use'); wait(6); log.push('  at Sid: ' + pr); });
  };
  const sleepToDawn = () => { const b = spot('bed', 1.6); rideTo(b[0] / M, b[1] / M, 8); dismount(); walkTo(b[0] / M, b[1] / M, .8, 60); I.tap('use'); wait(.4); if (S.camp.panel) { I.tap('confirm'); wait(1); } log.push('slept: day ' + S.clock.day + ' ' + S.clock.hhmm); };
  /** Hush (rank 3): aim, slow the world, mark up to four with the fire key, let go: the marked shots go off */
  const hushVolley = list => { const t0 = list[0]; aimOn(() => [t0.r.x, t0.r.y, t0.r.z + 19], t0.r, .4); I.tap('hush'); wait(.1); stats.hush++;
    for (const q of list) { aimOn(() => [q.r.x, q.r.y, q.r.z + (q.r.crouch ? 12 : 19)], q.r, .3); I.tap('fire'); wait(.05); }
    I.tap('hush'); wait(2.2); I.hold('aim', false); wait(.2); };
  const M4 = () => {
    guard('sentinel', () => { rideTo(766, 560, 20, 300, () => step() !== 'm4.sentinel'); wait(14); });   /* (auto-ride follows the objective: once Hattie is met it would carry Jo on to the Notch) */
    guard('take', () => { const F = S.chapter.C.flags;
      for (let attempt = 0; attempt < 6 && !F.notch_taken; attempt++) {
        if (step() === 'm4.sentinel') { log.push('  back to the Sentinel (the checkpoint)'); rideTo(766, 560, 20, 300, () => step() !== 'm4.sentinel'); wait(14); }   /* (a death returns to the checkpoint, before Hattie: meet her again) */
        if (r.hp < 60) { if (S.satchel.count('health_tonic')) { I.tap('satchel'); wait(.3); if (S.trade.panel) { const rows = S.trade.panel.o.cols[0].rows, i = rows.findIndex(x => x.label.startsWith(T('item.health_tonic'))); for (let k2 = 0; k2 < i; k2++) { I.tap('down'); tick(); } I.tap('confirm'); wait(.3); I.tap('cancel'); wait(.3); } } until(() => r.hp >= 60, 90); }   /* (into the Notch whole: a tonic, or rest) */
        rideTo(1572, 494, 25); until(() => S.chapter.cast.notch, 20); const N = S.chapter.cast.notch; if (!N) { log.push('no Notch spawned'); continue; }
        dismount(); P.arms.equip('repeater'); const r0 = S.retries || 0;
        for (let round = 0; round < 40 && !F.notch_taken && (S.retries || 0) === r0 && r.alive; round++) {
          const able = N.G.filter(q => q.r.alive && !q.r.tied && q.state !== 'surrender' && q.state !== 'flee').sort((a2, b2) => Math.hypot(a2.r.x - r.x, a2.r.y - r.y) - Math.hypot(b2.r.x - r.x, b2.r.y - r.y));
          if (!able.length) break; const q = able[0], d = Math.hypot(q.r.x - r.x, q.r.y - r.y) / M;
          if (r.hp < 40) { const ax = r.x - (q.r.x - r.x) / (d * M) * 70 * M, ay = r.y - (q.r.y - r.y) / (d * M) * 70 * M; log.push(`    falling back at hp ${r.hp.toFixed(0)}`); walkTo(ax / M, ay / M, 4, 30); until(() => r.hp >= 85 || !r.alive, 120); continue; }   /* (hurt: back out of their range and heal, as a player would) */
          if (d > 60) { const k = (d - 50) / d; walkTo(r.x / M + (q.r.x - r.x) / M * k, r.y / M + (q.r.y - r.y) / M * k, 3, 25); }   /* (in to the repeater's range, 50 m, no closer) */
          { const inRange = able.filter(x => Math.hypot(x.r.x - r.x, x.r.y - r.y) < 65 * M).slice(0, 4); if (r.reserves.ring.nerve > 35 && inRange.length) hushVolley(inRange); else fight(q.r, 5); }   /* (Hush on those within the repeater's reach) */
          if (r.hp < 45 && S.satchel.count('health_tonic')) { I.tap('satchel'); wait(.3); if (S.trade.panel) { const rows = S.trade.panel.o.cols[0].rows, i = rows.findIndex(x => x.label.startsWith(T('item.health_tonic'))); for (let k2 = 0; k2 < i; k2++) { I.tap('down'); tick(); } I.tap('confirm'); wait(.3); I.tap('cancel'); wait(.3); } }
        }
        log.push(`  take, attempt ${attempt}: taken ${!!F.notch_taken}, defenders able ${N.G.filter(q => q.r.alive && !q.r.tied && q.state !== 'surrender' && q.state !== 'flee').length}, Jo hp ${r.hp.toFixed(0)}, retries ${S.retries || 0}`);
        if ((S.retries || 0) !== r0) { stats.retries++; wait(4); }
      }
    });
    guard('gate', () => { walkTo(...gatePt(), 1.2, 90); wait(.2); const pr = P.ctl.prompts.map(x => x.text).join('/'); I.tap('use'); wait(1); log.push('  at the gate: ' + pr); });
    guard('tom', () => { const t = S.chapter.cast.notch.tom.r, tie = T('prompt.tie'), loot = T('prompt.loot'); until(() => t.surrendered || S.chapter.cast.notch.tom.state === 'surrender', 10); let pr = '';
      for (let k = 0; k < 8 && !t.tied; k++) { const a = Math.PI + k * Math.PI / 4; walkTo(t.x / M + Math.cos(a) * 1.4, t.y / M + Math.sin(a) * 1.4, .6, k ? 20 : 90); wait(.1); pr = P.ctl.prompts.map(x => x.text).join('/'); const top = P.ctl.prompts[0] && P.ctl.prompts[0].text;
        if (top && top.startsWith(tie.split(' ')[0])) { I.hold('use'); wait(2.2); I.hold('use', false); wait(1); } else if (top && top.startsWith(loot.split(' ')[0])) { I.hold('use'); wait(.8); I.hold('use', false); wait(.3); } }   /* (from a side where tying him is what the key does; a body in the way is searched first, as a player would) */
      log.push('  at Tom: ' + pr + ' -> tied ' + !!t.tied); });
    guard('load', () => { const t = S.chapter.cast.notch.tom.r, h = r.horse, stowText = T('prompt.stow', { name: h.name }); let pr = '', pr2 = '';
      for (let k = 0; k < 8 && r.carry !== t && h.load !== t; k++) { const a = k * Math.PI / 4; walkTo(t.x / M + Math.cos(a) * 1.1, t.y / M + Math.sin(a) * 1.1, .4, 20); wait(.1); pr = P.ctl.prompts.map(x => x.text).join('/'); if (P.ctl.prompts[0] && P.ctl.prompts[0].text === T('prompt.carry')) { I.tap('use'); wait(.6); } else if (P.ctl.prompts[0] && P.ctl.prompts[0].text === T('prompt.loot')) { I.hold('use'); wait(.8); I.hold('use', false); wait(.3); } }   /* (from the side where lifting him is what the key does; a body in the way is searched first, as a player would) */
      if (r.carry === t) { I.tap('whistle'); until(() => Math.hypot(h.x - r.x, h.y - r.y) < 4 * M, 30);
        for (let k = 0; k < 6 && r.carry === t; k++) { const side = h.yaw + Math.PI / 2 * (k % 2 ? 1 : -1); walkTo(h.x / M + Math.cos(side) * 1.4, h.y / M + Math.sin(side) * 1.4, .6, 30); wait(.1); pr2 = P.ctl.prompts.map(x => x.text).join('/'); if (P.ctl.prompts[0] && P.ctl.prompts[0].text === stowText) { I.tap('use'); wait(1.6); } } }   /* (onto Juniper from a side where that is what the key does) */
      log.push('  Tom: ' + pr + ' then ' + pr2 + ' -> carried ' + (r.carry === t) + ', on Juniper ' + (h.load === t)); });
  };
  const gatePt = () => { const g0 = S.chapter.gate(); return [g0[0], g0[1]]; };
  const M5 = () => { const F = S.chapter.C.flags, home = () => spot('fire', 16).map(v => v / M);
    for (let attempt = 0; attempt < 4 && !((F.home_count || 0) >= 8); attempt++) { const r0 = S.retries || 0;
      guard('drive', () => { mount(); rideTo(936, 832, 45, 400); });
      guard('ford', () => { rideTo(...home(), 25, 500); until(() => F.ford_held, 20); });
      guard('home', () => { until(() => (F.home_count || 0) >= 8 || (S.retries || 0) !== r0, 120); wait(2); });
      log.push(`  drive, attempt ${attempt}: horses home ${F.home_count || 0}, ford held ${!!F.ford_held}, retries ${S.retries || 0}, Tom on Juniper ${!!(r.horse && S.chapter.cast.notch && r.horse.load === S.chapter.cast.notch.tom.r)}`);
      if ((S.retries || 0) !== r0) { stats.retries++; wait(4); }
    }
    until(() => S.chapter.cast.end, 10); wait(Math.min(30, S.chapter.q.length * 6 + 4));   // (Calder, Strand and the marshal have their say)
  };
  const choose = k => { if (!S.chapter.cast.end) { log.push('  no finale to choose at: ' + step()); return null; } const B = S.chapter.cast.end.beck; dismount(); walkTo(B.x / M - 2, B.y / M, 1.2, 60); wait(.2); const pr = P.ctl.prompts.map(x => x.text).join('/'); if (k === 'A') I.tap('use'); else { I.hold('use'); wait(1.5); I.hold('use', false); } wait(1.5); log.push('  at the marshal: ' + pr); return S.chapter.ended; };

  const MS = { m1: M1, m2: M2, m3: () => { M3(); if (S.clock.hour >= 15 || S.clock.hour < 5) sleepToDawn(); else log.push('no sleep: day ' + S.clock.day + ' ' + S.clock.hhmm + ', the day still young'); }, m4: M4, m5: M5 };   /* (to bed when the day is spent, not at noon: the third sundown is the deadline) */
  return {
    /** one mission's errands, then where the chapter stands */
    run(id) { const err = []; try { MS[id](); } catch (x) { err.push(id + ': ' + String(x && x.stack || x).slice(0, 500)); } return { at: step(), err, log: log.splice(0), stats: { ...stats }, played: +played.toFixed(0), day: S.clock.day, time: S.clock.hhmm, tin: S.ledger.inTin, purse: S.purse }; },
    toChoice() { const err = []; for (const [n, f] of [['m1', M1], ['m2', M2], ['m3', M3], ['m4', M4], ['m5', M5]]) { try { f(); } catch (x) { err.push(n + ': ' + String(x && x.stack || x).slice(0, 400)); break; } }
      g.saves.save(1); return { at: step(), err, log: log.splice(0), stats: { ...stats }, played };
    },
    ending(k) { g.saves.load(1); wait(1); const E0 = choose(k); return { k, ended: !!E0, kind: E0 && E0.kind, largest: E0 && E0.largest, paid: E0 && E0.paid, heads: E0 && E0.heads, panel: !!S.chapter.panel, over: S.chapter.C.over, hash: hash(), log: log.splice(0) }; }
  };
};

// the run: the chapter from New Game, mission by mission (node tests/browser/storybot.mjs m1,m2 [--save N] [--from N]):
// for debugging a later mission, --save N keeps a save after the last mission run and --from N starts from it (the
// browser's profile and the server's port are kept between runs so the game's saves are)
if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), opt = n => { const i = args.indexOf('--' + n); return i < 0 ? null : args.splice(i, 2)[1]; };
  const saveTo = opt('save'), from = opt('from'), only = args[0] || 'm1,m2,m3,m4,m5';
  const { chromium } = await import('playwright'); const { serve } = await import('../../build/serve.mjs'); const { GL } = await import('./lib.mjs');
  const srv = await serve(ROOT, { port: +(opt('port') || 8766) }), ctx = await chromium.launchPersistentContext(path.join(ROOT, 'tmp/storybot-profile'), { args: GL, viewport: { width: 960, height: 540 } });
  const tab = ctx.pages()[0] || await ctx.newPage(), errors = []; tab.on('pageerror', e => errors.push(e.message));
  await tab.goto(`${srv.url}/drover/index.html`); await scene(tab, 'title'); await tab.evaluate(SETUP);
  if (from) console.log('loaded slot ' + from + ': ' + await tab.evaluate(k => { const { g, S, adv } = __T; const ok = g.saves.load(+k); for (let i = 0; i < 100 && !(S.players[0] && g.sceneName === 'story'); i++) adv(.1); adv(.5); return ok + ', ' + g.sceneName + ', objective ' + (S.chapter && S.chapter.objective()); }, from));
  else await tab.evaluate(() => { const { g, adv } = __T; g.go('story', {}, { fade: 0 }); adv(.5); });
  await tab.evaluate(`window.__story = (${STORY.toString()})()`);
  for (const id of only.split(',')) {
    const r = await tab.evaluate(id => __story.run(id), id);
    console.log('== ' + id + ' -> ' + r.at + '  (day ' + r.day + ' ' + r.time + ', ' + r.played + ' s played, tin ' + r.tin + ' purse ' + r.purse + ')');
    for (const l of r.log) console.log('   ' + l);
    if (r.err.length) console.log('   ERR ' + r.err.join(' | '));
    console.log('   stats ' + JSON.stringify(r.stats));
  }
  if (saveTo) { await tab.evaluate(k => __T.g.saves.save(+k), saveTo); console.log('saved to slot ' + saveTo); }
  if (only.includes('m5')) { await tab.evaluate(() => __T.g.saves.save(1)); for (const k of ['A', 'B']) { const e = await tab.evaluate(k => __story.ending(k), k); console.log('== ending ' + k + ': ' + JSON.stringify(e)); } }
  console.log('page errors', errors.slice(0, 4));
  await ctx.close(); await srv.close();
}
