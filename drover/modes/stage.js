// The stage: one scene that plays a mode's round, alone against bots (from the title) or in an AI Hub session.
// It keeps the list of riders (local, bots, remote, ghosts), steps the simulation, runs the mode's rules, the camera
// and the HUD, and does the session's part: the countdown on the hub's clock, progress and sends on wall-clock timers,
// result() / finish() once, and the end. A mode is an object (modes/<id>.js) with: setup(st), step(st, dt),
// hostStep(st, dt) (shared world, the host), score(st, rider), progress(st), outcome(st), draw(st, pen), hud(st).
import { streamSolids } from '../world/dress.js';
import { E, W3, M, T, clamp, SESSION, dollars, angDiff, rngOf } from '../core.js';
import { hub } from '../net/hub.js';
import { Rider } from '../play/rider.js';
import { ChaseCam, CineCam } from '../play/camera.js';
import { drawRider, drawHorse } from '../actors/draw.js';
import { moveOf } from '../input.js';
import { surface, stageTouch, touchLook } from '../ui/touch.js';
import { packMe, unpackMe, packSnapshot, unpackSnapshot, packGhost, unpackGhost } from '../sim/codec.js';
import { Hud } from '../ui/hud.js';
import { Foley } from '../audio/foley.js';

const COLORS = ['#e8443a', '#3b82f6', '#22c55e', '#f5b700'];
export function makeStage(game, ctx) {
  const hoofDust = (p, speed) => game.particles.dust(p[0], p[1], p[2] + .5, speed > 150 ? 2 : 1, { speed: 10, size: 3.4, color: '#bfa982' });
  const st = { game, ctx, world: null, built: null, mode: null, riders: [], me: null, cams: [], hud: null, phase: 'idle', t: 0, seq: 0,
    session: false, shared: false, host: false, server: false, ended: false, roundMs: 0, gameMs: -3000, solo: true, claims: [], ackd: new Set(), hits: [] };
  /** the round's clock in ms: in a session the hub's (the wall clock, never game time: a slow machine's game clock
   *  lags); alone against bots, game time (it pauses with the game), from -3000 (the countdown) */
  st.clock = () => st.session ? hub.time() : st.gameMs;
  st.local = () => st.riders.filter(r => r.kind === 'local');
  st.byId = id => st.riders.find(r => r.id === id);

  function enter(data) {
    st.foley = st.foley || new Foley(game); st.sfx = (name, at) => st.foley.play(name, at && at.x, at && at.y, name.startsWith('gun') ? 320 : 60);   // (the modes' shots and takes heard by distance)
    const { world, bounds } = ctx.stage(data.region || data.mode);   // the world built for this mode's region (a moment's own: main.js)
    st.world = world; st.bounds = bounds; st.mode = ctx.modes[data.mode]; st.modeId = data.mode; st.momentId = data.moment || null;
    st.session = !!data.session; st.shared = st.mode.kind === 'shared-world'; st.phase = 'countdown'; st.ended = false; st.t = 0; st.seq = 0;
    st.demo = !st.session && !!data.demo; st.demoT = 0; st.leaving = false;   // (the attract mode's round: every rider a bot, the cinematic camera, no end of its own)
    st.riders.forEach(r => r.remove(world)); st.riders = []; st.claims = []; st.ackd.clear(); st.hits = []; st.results = null;
    st.roundMs = st.mode.minutes * 60000;
    // what must match across copies comes from AIHub.rng in a session (the same label, the same numbers); E.rng outside
    st.rng = label => st.session ? hub.rng(label) : rngOf(label, data.seed || 1);
    st.rnd = st.rng('world');
    st.send = m => { if (st.session) hub.send(m, { reliable: true }); };
    if (st.session) {
      st.host = hub.isHost; st.server = hub.server;
      const ids = hub.info.players.map(p => p.id);
      for (const p of hub.info.players) {
        const mine = p.id === hub.me && !hub.server;
        const kind = mine ? 'local' : st.mode.kind === 'ghost' ? 'ghost' : st.mode.kind === 'parallel' || st.mode.kind === 'moments' ? null : 'remote';   // (parallel and moments: each copy its own player)
        if (!kind) continue;
        const s = st.mode.spawnAt(st, ids.indexOf(p.id), ids.length);
        st.riders.push(new Rider({ id: p.id, slot: ids.indexOf(p.id), name: p.name, color: p.color || COLORS[ids.indexOf(p.id) % 4], kind, x: s[0], y: s[1], yaw: s[2], look: 'jo' }));
      }
    } else {
      st.host = true; st.server = false;
      const n = data.bots ?? st.mode.bots ?? 3;
      for (let i = 0; i <= n; i++) {
        const s = st.mode.spawnAt(st, i, n + 1);
        const bot = i > 0 || st.demo;
        st.riders.push(new Rider({ id: i, slot: i, name: bot ? T('mode.bot.name', { n: st.demo ? i + 1 : i }) : T('mode.you'), color: COLORS[i % 4], kind: bot ? 'bot' : 'local', x: s[0], y: s[1], yaw: s[2], look: i ? 'hand' : 'jo' }));
      }
    }
    for (const r of st.riders) r.spawn(world);
    st.me = st.riders.find(r => r.kind === 'local') || null;
    st.cams = st.me ? [new ChaseCam({ yaw: st.me.yaw })] : [];
    st.view = st.demo ? st.riders[0] : null; st.viewT = 0; st.hidT = 0; st.cuts = 0; st.chaseT = 0; st.chase = null; if (st.demo) { st.cine = st.cine || new CineCam(); st.cine.start(st.view); }   // (a demo watches one rider at a time)
    world.camera.set('fixed');
    st.mode.setup(st);
    st.hud = st.hud || new Hud(game);
    st.hud.place(null); st.hud.show(true);   // (the whole screen: unplaced, the HUD's box was 0 × 0 and every word in it clipped away)
    st.gameMs = st.demo ? 0 : -3000;   // (a demo starts riding at once)
    stageTouch(st);
    if (st.session) wireSession();
  }

  function wireSession() {
    hub.on('message', (m, from) => onMessage(m, from));
    hub.on('leave', e => { const r = st.byId(e.id); if (r && r.kind !== 'local') { r.alive = false; r.left = true; r.remove(st.world); } if (st.mode.onLeave) st.mode.onLeave(st, e.id); });
    hub.on('time-up', () => report(true));
    hub.on('end', () => { st.ended = true; st.phase = 'ended'; game.input.clear(); game.audio.music(null); game.audio.mute(true); });
    // the round's reports and sends run on the wall clock (never on frames): progress once a second, the network at 10 Hz
    if (st.mode.kind === 'parallel' || st.mode.kind === 'ghost') hub.every(1000, () => { if (st.clock() >= 0 && st.me) { const p = st.mode.progress(st); hub.progress(p.score, p.label); } });
    if (st.mode.kind === 'ghost') hub.every(100, () => { if (st.me && st.clock() > -2000) hub.send(packGhost(st.me, st.mode.area(st, st.me)), { reliable: false }); });
    if (st.shared) hub.every(100, () => netTick());
    hub.every(250, () => { if (!st.ended && !hub.reported && st.clock() >= st.roundMs) report(false); });
  }
  /** shared world: the host sends the snapshot, a client its rider (and its unacknowledged hit claims) */
  function netTick() {
    if (st.ended || st.clock() < -2500) return;
    if (st.host) {
      const ents = st.mode.entities ? st.mode.entities(st) : [];
      const { msg } = packSnapshot({ seq: ++st.seq, ms: st.clock(), riders: st.riders.filter(r => !r.left), ents, scores: Object.entries(st.mode.scores(st)).map(([id, n]) => [+id, n]), acks: [...st.ackd].slice(-16), focus: st.riders, offset: st.seq * 7, extra: st.mode.extra ? st.mode.extra(st) : null }, 1050);
      hub.send(msg, { reliable: false });
    } else if (st.me) hub.send(packMe(st.me, st.claims), { reliable: false, to: hub.info.host });
  }
  function onMessage(m, from) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'g') { const r = st.byId(from); if (r) { const g = unpackGhost(m); r.ghostArea = g.area; r.heard(g); } return; }
    if (m.t === 'm' && st.host) {   // a client's rider: it owns it; its hit claims are confirmed here
      const u = unpackMe(m), r = st.byId(from); if (!r) return; r.heard(u.rider); r.hp = u.rider.hp;
      for (const c of u.claims) if (!st.ackd.has(c[0])) { st.ackd.add(c[0]); st.mode.claim && st.mode.claim(st, from, c); }
      return;
    }
    if (m.t === 's' && !st.host) {
      const s = unpackSnapshot(m);
      if (s.seq <= (st.lastSeq || 0)) return; st.lastSeq = s.seq;
      for (const rr of s.riders) { const r = st.byId(rr.id); if (!r) continue; if (r.kind === 'local') { r.hp = rr.hp; r.alive = rr.alive; } else r.heard(rr); }
      if (s.acks.length) st.claims = st.claims.filter(c => !s.acks.includes(c[0]));
      st.netScores = Object.fromEntries(s.scores); st.mode.heard && st.mode.heard(st, s);
      return;
    }
    if (st.mode.onReliable) st.mode.onReliable(st, m, from);
  }
  /** the round's report, once: parallel and ghost by result(); the host of a shared world by finish() */
  function report(timeUp) {
    if (st.reported) return; st.reported = true;
    const o = st.mode.outcome(st, timeUp);
    if (st.session) { if (st.mode.kind === 'shared-world') hub.finish(o); else hub.result(o); }
    st.results = o; st.phase = st.session ? 'reported' : 'results';
  }
  st.report = report;

  function update(dt) {
    const world = st.world; if (!world) return;
    stageTouch(st); st.touchL = surface(game).L;
    if (!st.session && st.phase !== 'results') st.gameMs += dt * 1000;
    const ms = st.clock();
    if (st.phase === 'countdown' && ms >= 0) st.phase = 'play';
    const live = st.phase === 'play' && !st.ended;
    // local players: the stick turned by their camera; bots: their mode's AI
    for (const r of st.riders) {
      if (r.kind === 'local') {
        const cam = st.cams[0], I = game.input, mouse = [0, 0]; world.camera.takeMouse(mouse); touchLook(I, mouse);   // (a finger on the right half of a touch screen turns the camera)
        cam.look(mouse, I.padAim, dt);
        const mv = live ? cam.ground(moveOf(I)) : [0, 0];
        r.step(dt, { move: mv, sprint: live && I.down('sprint'), spur: live && I.pressed('sprint'), jump: live && I.pressed('jump') }, st.bounds);
        if (live && I.pressed('fire') && st.mode.fire) { if (I.assist && st.mode.targets) aimHelp(st, r); st.mode.fire(st, r); }
        if (live && I.pressed('use')) st.mode.use && st.mode.use(st, r);
      } else if (r.kind === 'bot') r.step(dt, live ? st.mode.bot(st, r, dt) : { move: [0, 0] }, st.bounds);
      else r.interpolate();
    }
    if (live) { st.t += dt; st.mode.step(st, dt); if (st.host && st.mode.hostStep) st.mode.hostStep(st, dt); }
    streamSolids(world, st.riders ? st.riders.filter(r => r.kind === 'local' || r.kind === 'bot') : []);   // (the trunks round the riders: from the game's own positions)
    world.step(dt);
    for (const r of st.riders) r.sync();
    if (st.cams[0] && st.me) { world.camera.fixed = st.cams[0].follow(st.me, world, dt, { aspect: (game.W || 16) / (game.H || 9) }); world.camera.target = st.me; }   // (the sun's shadows and the fog are centred on the camera's target)
    else if (st.demo) {   // the attract mode: the cinematic camera's shots on one rider, the next every 13 s (or when it falls)
      st.demoT += dt; st.viewT += dt;
      if (st.viewT >= 13 || !st.view || st.view.alive === false || st.view.left) { const live = st.riders.filter(r => r.alive !== false && !r.left), k = live.indexOf(st.view); st.view = live[(k + 1) % live.length] || st.riders[0]; st.viewT = 0; st.cine.start(st.view); st.chase = null; st.chaseT = 0; }
      // (a shot that loses the rider behind a building for 0.4 s cuts to the next; after two cuts running, 5 s of the
      //  gameplay camera riding behind: in town the set shots are often walled off)
      const v = st.view, chase = st.chase || (st.chase = new ChaseCam({ yaw: v.yaw }));
      const behind = chase.follow(v, world, dt); let pose = st.cine.follow(v, world, dt);
      if (st.chaseT > 0) { st.chaseT -= dt; pose = behind; }
      else if (!world.clear(pose.x, pose.y, pose.z, v.x, v.y, v.z + 1.6 * M)) { st.hidT = (st.hidT || 0) + dt; if (st.hidT >= .4) { st.hidT = 0; if (++st.cuts > 2) { st.cuts = 0; st.chaseT = 5; pose = behind; } else st.cine.t = 7; } }
      else { st.hidT = 0; if (st.cine.t > 3) st.cuts = 0; }
      world.camera.fixed = pose; world.camera.target = v;
    }
    else if (!st.me) world.camera.fixed = overview(st, dt);   // a server host: no rider of its own, a slow overview
    if (!st.session && !st.demo && st.phase === 'play' && ms >= st.roundMs) report(false);
    if (!st.session && !st.demo && st.phase === 'results' && game.input.pressed('confirm')) ctx.toTitle();
  }
  /** the touch assists' aim help in a round (TOUCH-PLAN.md §4.5): the rider turns onto the nearest live target within 35°
   *  and 60 m before the shot; the shot's own cone and range are the mode's. Nothing in a round shoots by itself */
  function aimHelp(st, r) {
    let best = null, bd = 60 * M;
    for (const o of st.mode.targets(st, r) || []) { const d = Math.hypot(o.x - r.x, o.y - r.y), a = Math.abs(E.angDiff(r.yaw, Math.atan2(o.y - r.y, o.x - r.x))); if (d < bd && a < .61) { bd = d; best = o; } }
    if (best) { const a = Math.atan2(best.y - r.y, best.x - r.x); r.yaw = a; if (r.horse && r.riding) r.horse.yaw = a; }
  }
  function overview(st, dt) {
    const b = st.bounds, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, a = (st.ovA = (st.ovA || 0) + dt * .05), d = (b[2] - b[0]) * .45;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, z = st.world.ground(x, y) + 90 * M;
    return { x, y, z, yaw: Math.atan2(cy - y, cx - x), pitch: -.42, roll: 0, fov: 60, near: 2 };
  }
  function onDraw(w) {
    if (!st.world || w !== st.world) return;
    const pen = w.pen;
    for (const r of st.riders) {
      if (r.left || (r.kind === 'ghost' && (!st.me || r.ghostArea !== st.mode.area(st, st.me)))) continue;
      drawRider(pen, w, r, w.time, { ghost: r.kind === 'ghost', coat: r.kind === 'ghost' ? 'ghost' : undefined, dust: hoofDust });
    }
    st.mode.draw && st.mode.draw(st, pen);
    if (st.foley) st.foley.stage(st, w);   // (hooves, the countdown, the start, a post, the bell)
  }
  function draw(r) {
    if (!st.world) return;
    st.world.draw(r);
    st.hud.render(st);
  }
  // (on the way out the round's riders leave the world: the basin is the Story's too, and their bodies would stand in it)
  function exit() { if (st.hud) st.hud.show(false); if (st.world) for (const r of st.riders) r.remove(st.world); st.riders = []; st.me = null; st.view = null; st.cams = []; }
  return { st, onDraw, scene: { pausable: !SESSION, enter, update, draw, exit } };
}
