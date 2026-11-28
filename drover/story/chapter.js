// The chapter (notes/design.md §4, plan §4.4): the five missions played in the Story's world. sim/missions.js holds the
// objectives as states; this file watches the world and sets the flags (a greeting given, a horse brushed, a place
// reached, a kill made, a man tied), says the lines, sets the objective and its waypoint, brings on the people each
// mission needs (Hattie riding along, the stranger, the Notch boys in the draw, the Notch's defenders and Tom Ferris,
// the remuda, Rook's riders at the ford, Strand and Marshal Beck at the end), writes the checkpoints, and plays the
// choice and the ending. Nothing here fails a mission but death (a retry), Tom lost or the deadline.
import { E, M, T } from '../core.js';
import { Rider } from '../play/rider.js';
import { Horse } from '../play/horse.js';
import { Gunman } from '../play/ai.js';
import { drawRider, drawHorse } from '../actors/draw.js';
import { LOOKS } from '../actors/human.js';
import { PLACES, NOTCH, roads, height, creekLine } from '../world/basin.js';
import { byId as BUILDING } from '../world/town.js';
import { Panel } from '../ui/panel.js';
import { Chapter, MISSIONS, REMUDA, HOME_NEEDED, REWARD, PELT_MEAT, ending, DAWN3 } from '../sim/missions.js';
import { SPOTS } from './camp.js';

const P = id => PLACES[id].at;
const d2 = (a, x, y) => Math.hypot(a.x - x, a.y - y);
const CAMP = P('camp'), TOWN = P('town'), FORD = P('ford'), SENT = P('sentinel'), DRAW = P('draw');
/** a point along the Notch (u up the canyon from its mouth, v across), metres */
const along = (u, v) => { const [am, an] = NOTCH.mouth, [bm, bn] = NOTCH.end, a = Math.atan2(bn - an, bm - am); return [am + Math.cos(a) * u - Math.sin(a) * v, an + Math.sin(a) * u + Math.cos(a) * v]; };
const CORRAL = along(132, 4), GATE = along(132 - 13, 4), RIM = along(18, -30);
/** the corral's rope at camp (where the remuda was cut out) and where the trail is lost in the creek */
const ROPE = [CAMP[0] - 12, CAMP[1] + 15], LOST = [647, 1197];   // (on the near bank, where the tracks go into the water)
/** a point on the main road some way from the camp toward town (the stranger), and where the draw's ambush waits */
function roadPoint(id, near) { const R = roads.find(r => r.id === id); if (!R) return near; let best = R.pts[0], bd = 1e9; for (const q of R.pts) { const d = Math.hypot(q[0] - near[0], q[1] - near[1]); if (d < bd) { bd = d; best = q; } } return [best[0], best[1]]; }

export class StoryChapter {
  constructor(S, game, saved) {
    Object.assign(this, { S, game, C: new Chapter(saved), q: [], cast: {}, hattie: null, remuda: [], riders: [], panel: null, ended: null, t: 0, lastObj: '' });
  }
  get jo() { return this.S.players[0].rider; }
  get p0() { return this.S.players[0]; }
  /** say a line in someone's name (queued: one at a time, each long enough to read) */
  say(name, line, vals = {}) { const words = T(line, vals).split(/\s+/).length; this.q.push({ name, line, vals, t: Math.min(7, 1.8 + words * .32) }); }
  flag(k, v = true) { if (!this.C.flags[k]) { this.C.set(k, v); return true; } return false; }

  /* ---------------- the world's events, reported by the Story (story/scene.js) ---------------- */
  /** Jo spoke to someone (Greet and the rest) */
  talked(p, req) {
    const who = req.who, id = who.outfit;
    if (req.verb !== 'greet') return;
    if (id === 'hattie' || id === 'sid' || id === 'calder') this.flag('greet_' + id);
    const m = this.C.mission && this.C.mission.id, st = this.C.step && this.C.step.id;
    if (m === 'm1' && st === 'calder' && id === 'calder') { this.say('npc.calder', 'm1.calder.1'); this.say('npc.calder', 'm1.calder.2'); this.flag('calder_orders'); }
    if (m === 'm3' && st === 'sid' && id === 'sid') { this.say('npc.sid', 'm3.sid.0'); this.say('npc.hattie', 'm3.hattie.bow'); this.say('npc.hattie', 'm3.hattie.hush'); this.giveBow(); this.flag('meat_asked'); }
    if (m === 'm1' && id && !this.C.flags['said_' + id]) { this.C.flags['said_' + id] = true; if (id === 'sid') this.say('npc.sid', 'm1.sid.0'); if (id === 'hattie') this.say('npc.hattie', 'm1.hattie.0'); if (id === 'calder' && st !== 'calder') this.say('npc.calder', 'm1.calder.0'); }
  }
  /** Hattie's bow and twelve arrows, and Hush's second rank (m3) */
  giveBow() { const A = this.p0.arms; A.has.add('bow'); A.ammo.arrows = Math.max(A.ammo.arrows || 0, 12); this.p0.hush.rank = Math.max(this.p0.hush.rank, 2); }
  /** horse care (brush, feed, pat, calm) */
  cared(kind) { if (kind === 'brush') this.flag('brushed'); if (kind === 'feed') this.flag('fed'); }
  /** a camp verb (the ledger, sleep…) */
  verb(v) { if (v === 'ledger' && this.flag('ledger_seen')) { this.say('npc.sid', 'm1.sid.ledger'); this.say('npc.sid', 'm1.sid.ledger2'); } }
  /** something sold at a counter */
  sold(shop, what) { if (shop === 'butcher' && /meat|carcass/.test(what) && this.C.flags.clean_kill) { this.flag('meat_sold'); this.say('npc.ade', 'm3.okafor'); } }
  /** an animal skinned (or lifted) by Jo */
  skinned(a) { if (a.byJo) this.flag('meat_taken'); }

  /* ---------------- the step ---------------- */
  step(dt) {
    const S = this.S, C = this.C, jo = this.jo, p = this.p0, f = C.flags; this.t += dt;
    if (!jo) return;
    // the lines, one at a time
    if (!p.say && this.q.length) { const L = this.q.shift(); p.say = { name: L.name, line: L.line, vals: L.vals, t: L.t }; }
    if (this.ended) return;
    const m = C.mission && C.mission.id, st = C.step && C.step.id;
    // the world's states → flags
    if (m === 'm1') {
      if (!f.woke && (d2(jo, ...this.wakeAt) > 1.5 * M)) this.flag('woke');
      if (st === 'corral' && d2(jo, ROPE[0] * M, ROPE[1] * M) < 9 * M) { this.flag('corral_seen'); this.say('npc.hattie', 'm1.hattie.sign'); }
      if (st === 'track' && d2(jo, LOST[0] * M, LOST[1] * M) < 16 * M) { this.flag('trail_lost'); this.say('npc.jo.name', 'm1.jo.creek'); }
      if (st === 'corral' && !f.pete_said && C.flags.ledger_seen) { f.pete_said = true; this.say('npc.pete', 'm1.pete.0'); }
      // the stolen string's tracks from the cut rope to the creek, fresh while they matter (Sign brightens them and points along them)
      if ((st === 'corral' || st === 'track') && (this.trailT = (this.trailT || 0) - dt) <= 0) { this.trailT = 20;
        const P0 = S.wild.prints, n = 46, a = Math.atan2(LOST[1] - ROPE[1], LOST[0] - ROPE[0]);
        for (let i = 0; i < n; i++) for (const sd of [-1.2, 0, 1.3]) { const u = i / (n - 1), m = ROPE[0] + (LOST[0] - ROPE[0]) * u - Math.sin(a) * sd * (1 + (i % 3) * .3), nn = ROPE[1] + (LOST[1] - ROPE[1]) * u + Math.cos(a) * sd; P0.push({ x: m * M, y: nn * M, yaw: a, t: S.t - 30, kind: 'horse' }); } }
    }
    if (m === 'm2') {
      if (!this.hattie) this.rideAlong(true);
      const inTown = d2(jo, TOWN[0] * M, TOWN[1] * M) < 140 * M; if (inTown) this.flag('in_town');
      // the stranger, a third of the way to town; the Notch boys at the draw's road
      if (!f.stranger_met && !f.in_town && d2(jo, CAMP[0] * M, CAMP[1] * M) > 120 * M) { const tw = Math.atan2(TOWN[1] * M - jo.y, TOWN[0] * M - jo.x), at = roadPoint('main', [jo.x / M + Math.cos(tw) * 90, jo.y / M + Math.sin(tw) * 90]); if (!S.enc.cur) S.enc.start('stranded', { at: [at[0], at[1], 0] }); this.flag('stranger_met'); this.say('npc.hattie', 'm2.hattie.stranger'); }
      if (f.stranger_met && !f.stranger_done && (!S.enc.cur || S.enc.cur.done)) this.flag('stranger_done');
      if (!this.cast.draw && !f.ambush_done && !f.in_town && d2(jo, DRAW[0] * M, DRAW[1] * M) < 170 * M) this.ambush();
      if (this.cast.draw && !f.ambush_done && this.cast.draw.every(g => !g.r.alive || g.r.tied || g.state === 'surrender' || g.state === 'flee')) { this.flag('ambush_done'); this.say('npc.hattie', 'm2.hattie.after'); }
      if (st === 'marshal') { const d = BUILDING.marshal.door; if (d2(jo, d[0] * M, d[1] * M) < 6 * M && this.flag('marshal_heard')) { for (const k of [0, 1, 2, 3]) this.say('npc.ida', 'm2.beck.' + k); } }
    }
    if (m === 'm3') {
      if (this.hattie && d2(jo, this.hattie.x, this.hattie.y) > 150 * M) this.rideAlong(false);
      for (const a of S.wild.animals) if (a.byJo && !a.alive && !a.counted) { a.counted = true; if (a.kind === 'pronghorn' || a.kind === 'rabbit') { if (a.worst !== 'limb') this.flag('clean_kill'); } }
      if (!f.meat_taken && (jo.carry && jo.carry.carcass && jo.carry.byJo || (jo.horse && jo.horse.load && jo.horse.load.carcass && jo.horse.load.byJo))) this.flag('meat_taken');
    }
    if (m === 'm4') {
      if (!this.hattie) { this.rideAlong(true, SENT); }
      if (st === 'sentinel' && d2(jo, SENT[0] * M, SENT[1] * M) < 30 * M && this.flag('hattie_met')) { for (const k of [0, 1, 2]) this.say('npc.hattie', 'm4.hattie.' + k); this.p0.hush.rank = 3; }
      if (!this.cast.notch && d2(jo, NOTCH.mouth[0] * M, NOTCH.mouth[1] * M) < 420 * M) this.spawnNotch();
      if (this.cast.notch) this.stepNotch(dt);
    }
    if (m === 'm5') this.stepDrive(dt);
    // the remuda (once freed): they keep with Juniper
    for (const h of this.remuda) { h.wander(dt, {}, null); }
    if (this.hattie) this.stepHattie(dt);
    // move on: each objective met in turn
    for (const ev of C.check()) this.on(ev);
    // the objective on the HUD and its waypoint
    const o = C.objective(), txt = o ? T(o.line, { n: o.count ? o.count[0] : 0, k: o.count ? o.count[1] : 0 }) : '';
    if (txt !== this.lastObj) { this.lastObj = txt; const wp = this.waypoint(); if (wp) { p.waypoint = this.ownWp = [wp[0] * M, wp[1] * M]; p.waypointId = null; } }
    // the hunt: the marker follows the nearest pronghorn (herds graze where they will, 200-350 m round her), every 2 s,
    // while the waypoint is still the chapter's own (one the player picks on the map is kept)
    if (o && o.id === 'kill' && (this.huntT = (this.huntT || 0) - dt) <= 0) { this.huntT = 2; const jo = this.jo; let best = null, bd = 700 * M; for (const a of S.wild.animals) { if (!a.alive || a.kind !== 'pronghorn') continue; const d = Math.hypot(a.x - jo.x, a.y - jo.y); if (d < bd) { bd = d; best = a; } } if (best && (!p.waypoint || p.waypoint === this.ownWp)) { p.waypoint = this.ownWp = [best.x, best.y]; p.waypointId = null; } }
    // the deadline (the Notch not taken by the third sundown): back to the third dawn at 08:00
    if (S.clock.day === DAWN3.day && S.clock.hour >= DAWN3.hour && !S.dawn3) { S.dawn3 = true; S.autosave('dawn3'); S.dawn3Snap = S.checkpoint; }
    if (C.late(S.clock.day, S.clock.hour) && !this.lateT) { this.lateT = 3; p.note = 'note.chapter_late'; p.noteT = 3; }
    if (this.lateT && (this.lateT -= dt) <= 0) { this.lateT = 0; if (S.dawn3Snap) { S.checkpoint = S.dawn3Snap; S.retry(); S.clock.t = (DAWN3.day - 1) * 24 * 50 + 8 * 50; p.note = 'note.dawn_retry'; p.noteT = 3; } }
  }
  /** on the stolen string's trail, while it matters (Sign names it) */
  trailHere(r) { const st = this.C.step && this.C.step.id; if (!(this.C.mission && this.C.mission.id === 'm1' && (st === 'corral' || st === 'track'))) return false; const ax = ROPE[0] * M, ay = ROPE[1] * M, bx = LOST[0] * M, by = LOST[1] * M, L = Math.hypot(bx - ax, by - ay), u = Math.max(0, Math.min(1, ((r.x - ax) * (bx - ax) + (r.y - ay) * (by - ay)) / (L * L))); return Math.hypot(ax + (bx - ax) * u - r.x, ay + (by - ay) * u - r.y) < 25 * M; }
  /** the people the objective is about, for their names over their heads and the radar: the three to greet, Amos to
   *  tell, Sid for the meat, Tom to tie */
  targets() {
    const st = this.C.step && this.C.step.id, m = this.C.mission && this.C.mission.id, f = this.C.flags, S = this.S, folk = id => (S.camp && S.camp.folk.find(q => q.outfit === id)) || (id === 'hattie' && this.hattie) || null;
    if (m === 'm1' && st === 'greet') return ['hattie', 'sid', 'calder'].filter(id => !f['greet_' + id]).map(folk).filter(Boolean);
    if (m === 'm1' && st === 'calder') return [folk('calder')].filter(Boolean);
    if (m === 'm3' && (st === 'sid' || st === 'bring')) return [folk('sid')].filter(Boolean);
    if (m === 'm4' && st === 'tom' && this.cast.notch && this.cast.notch.tom) return [this.cast.notch.tom.r];
    if (m === 'm5' && st === 'choose' && this.cast.end) return [this.cast.end.beck];
    return [];
  }
  /** the HUD's objective text */
  objective() { const o = this.C.objective(); if (!o) return ''; const f = this.C.flags;
    if (o.id === 'tend' && f.brushed !== f.fed) return T(f.brushed ? 'm1.obj.tend_feed' : 'm1.obj.tend_brush', {});   /* (half done: what is left) */
    const ford = this.C.step && this.C.step.id === 'ford', n = ford ? (this.riders || []).filter(g => g.r.alive && !g.r.tied && g.state !== 'surrender' && g.state !== 'flee').length : o.count ? o.count[0] : 0; return T(o.line, { n, k: o.count ? o.count[1] : 0 }); }   // (at the ford: how many of Rook's riders are still in it)
  /** where the current objective is (metres), for the waypoint */
  waypoint() {
    const st = this.C.step && this.C.step.id, m = this.C.mission && this.C.mission.id;
    if (!st) return null;
    const hz = this.jo.horse; const W = { m1: { tend: hz ? [hz.x / M, hz.y / M] : null, ledger: [SPOTS.wagon[0], SPOTS.wagon[1]], corral: ROPE, track: LOST, calder: CAMP }, m2: { ride: TOWN, stranger: TOWN, draw: TOWN, town: TOWN, marshal: BUILDING.marshal.door },
      m3: { sid: CAMP, kill: [CAMP[0] + 40, CAMP[1] - 220], bring: CAMP }, m4: { sentinel: SENT, take: NOTCH.mouth, gate: GATE, tom: CORRAL }, m5: { drive: FORD, ford: CAMP, home: CAMP, choose: CAMP } };   // (at the ford the way on is home: pushing the horses to camp ends the fight there too)
    return (W[m] && W[m][st]) || null;
  }
  /** a mission's step or end */
  on(ev) {
    const S = this.S, p = this.p0;
    if (ev.type === 'mission') { p.note = 'm.done'; p.noteVals = { name: T(ev.mission + '.title') }; p.noteT = 3.5; if (S.safe(this.jo)) S.autosave('mission'); this.startMission(); }
    if (ev.type === 'chapter') {}
  }
  /** a mission's opening: its people */
  startMission() {
    const m = this.C.mission && this.C.mission.id;
    if (m === 'm2') { this.rideAlong(true); this.say('npc.hattie', 'm2.hattie.ride'); }
    if (m === 'm3') this.rideAlong(false);
    if (m === 'm5') { this.say('npc.hattie', 'm5.hattie.0'); }
  }
  /** a new chapter: day 1 at 06:10, Jo by her bedroll */
  start() { const [bm, bn] = SPOTS.bed; this.jo.place((bm + 1.2) * M, (bn + .6) * M, -1.2); this.S.clock.t = 6 * 50 + 10 / 60 * 50; this.wakeAt = [this.jo.x, this.jo.y]; this.startMission(); }
  /** a save or a checkpoint put back: the state, then the people its flags call for */
  load(st) {
    this.remove(this.S.world); this.C = new Chapter(st); this.ended = null; this.lateT = 0; this.lastObj = ''; this.wakeAt = [this.jo.x, this.jo.y];
    const m = this.C.mission && this.C.mission.id, f = this.C.flags;
    if (m === 'm2' || m === 'm5' || (m === 'm4' && f.hattie_met)) this.rideAlong(true);
    if ((m === 'm4' && f.notch_taken) || m === 'm5') this.spawnNotch({ after: true });
    if (m === 'm5') { if (!f.ford_held) f.at_ford = false; for (const h of this.remuda) { h.ai = 'herd'; h.target = this.jo; } }
    if (m === 'm5' && (f.home_count || 0) >= HOME_NEEDED) this.finale();
    if (this.C.over && this.S.chapterEnd) this.ended = this.S.chapterEnd;
  }

  /* ---------------- Hattie rides along ---------------- */
  rideAlong(on, at) {
    const S = this.S, w = S.world, H0 = S.camp.folk.find(f => f.outfit === 'hattie');
    if (on && !this.hattie) {
      const [x, y] = at ? [at[0] * M + 6 * M, at[1] * M] : [this.jo.x - 6 * M, this.jo.y + 4 * M];
      const r = new Rider({ id: 'hattie-ride', kind: 'npc', x, y, yaw: 0, look: 'hattie', mounted: true, coat: 'gray' }); r.name = 'npc.hattie'; r.team = 'outfit'; r.outfit = 'hattie'; r.spawn(w);
      if (H0) { H0.remove(w); S.camp.folk = S.camp.folk.filter(f => f !== H0); this.hattieAtCamp = H0; }
      this.hattie = r;
    } else if (!on && this.hattie) {
      this.hattie.remove(w); this.hattie = null;
      const H = this.hattieAtCamp; if (H && !S.camp.folk.includes(H)) { H.spawn(w); S.camp.folk.push(H); }
    }
  }
  stepHattie(dt) {
    const r = this.hattie, jo = this.jo, m = this.C.mission && this.C.mission.id, st = this.C.step && this.C.step.id;
    const wait = m === 'm4' && st === 'sentinel' ? [SENT[0] * M + 6 * M, SENT[1] * M] : null;   // (she waits at the Sentinel)
    const T0 = wait ? { x: wait[0], y: wait[1] } : jo, side = 7 * M, tx = T0.x - Math.cos(jo.yaw) * (wait ? 0 : 5 * M) + Math.cos(jo.yaw + 1.57) * (wait ? 0 : side), ty = T0.y - Math.sin(jo.yaw) * (wait ? 0 : 5 * M) + Math.sin(jo.yaw + 1.57) * (wait ? 0 : side);
    const dx = tx - r.x, dy = ty - r.y, d = Math.hypot(dx, dy);
    if (d > 260 * M && !wait) { r.place(tx, ty, jo.yaw); return; }   // (far behind: she catches up out of sight)
    const c = { move: [0, 0], gait: 0, sprint: false };
    if (d > 3 * M) { const a = Math.atan2(dy, dx); c.move = [Math.cos(a), Math.sin(a)]; c.gait = d > 50 * M ? 4 : d > 18 * M ? 3 : 2; c.sprint = d > 50 * M; }
    r.step(dt, c);
  }

  /* ---------------- the draw's ambush (m2) ---------------- */
  ambush() {
    const S = this.S, at = roadPoint('main', DRAW), G = S.spawnGang(2, [(at[0] + 18) * M, (at[1] - 10) * M], { spread: 6, state: 'idle', skill: .35, giveUp: .6 });
    G[0].r.name = 'npc.notch_boy'; G[1].r.name = 'npc.notch_boy'; this.cast.draw = G;
    this.say('npc.notch_boy', 'm2.rook.ambush'); this.say('npc.hattie', 'm2.hattie.hush');
  }
  /* ---------------- the Notch (m4) ---------------- */
  spawnNotch(o = {}) {
    const S = this.S, w = S.world, posts = [[40, -8], [46, 10], [60, -14], [64, 12], [74, -2], [82, 14], [88, -12], [96, 4], [104, -10], [112, 10], [120, -4], [126, 12], [18, -30], [24, -27]];
    const G = [], f = this.C.flags;
    if (!o.after) posts.forEach(([u, v], k) => { const [m, n] = along(u, v), r = new Rider({ id: 'notch' + k, kind: 'npc', x: m * M, y: n * M, yaw: Math.atan2(-Math.sin(.66), -Math.cos(.66)), look: 'rustler', mounted: false }); r.horse = null; r.name = 'npc.notch_boy';
      const g = new Gunman(r, { weapon: k % 3 === 2 ? 'repeater' : 'revolver', state: 'patrol', seed: 120 + k, skill: .45, rnd: S.rnd, giveUp: .4, post: k >= 12 }); r.spawn(w); S.gunmen.push(g); G.push(g); });
    // Silas Rook at the shacks; Tom Ferris by the corral (he gives up; he is never killed by Jo's hand)
    const [rm, rn] = along(80, 2), R = new Rider({ id: 'rook', kind: 'npc', x: rm * M, y: rn * M, yaw: 3.8, look: 'rustler', mounted: false }); R.horse = null; R.name = 'npc.rook';
    const gR = new Gunman(R, { weapon: 'repeater', state: 'patrol', seed: 140, skill: .6, rnd: S.rnd, giveUp: 0, post: true }); if (!o.after) { R.spawn(w); S.gunmen.push(gR); } else { gR.gone = true; R.alive = false; }
    const [tm, tn] = along(126, -6), Tm = new Rider({ id: 'tom', kind: 'npc', x: tm * M, y: tn * M, yaw: 3.8, look: 'tom', mounted: false }); Tm.horse = null; Tm.name = 'npc.tom'; Tm.protect = true;
    const gT = new Gunman(Tm, { weapon: 'revolver', state: 'patrol', seed: 141, skill: .25, rnd: S.rnd, giveUp: 1, brave: .3, post: true }); Tm.spawn(w); S.gunmen.push(gT);
    if (o.after) { gT.state = 'surrender'; Tm.surrendered = true; Tm.surrender = 1; if (f.tom_tied) { Tm.tied = true; gT.state = 'tied'; }
      if (f.tom_loaded && this.jo.horse) { this.jo.horse.load = Tm; Tm.carried = this.jo.horse; } else if (this.C.mission && this.C.mission.id === 'm5') { Tm.place(this.jo.x + 2 * M, this.jo.y, 0); } }
    // the remuda in the corral at the canyon's head
    const herdAt = o.after && this.C.mission && this.C.mission.id === 'm5' ? [this.jo.x / M - 12, this.jo.y / M] : CORRAL;   // (put back with a save in the drive: behind Juniper)
    this.remuda = Array.from({ length: REMUDA }, (_, i) => { const a = i / REMUDA * 6.28, h = new Horse({ id: 600 + i, coat: ['bay', 'chestnut', 'sorrel', 'gray', 'black', 'dun'][i % 6], x: (herdAt[0] + Math.cos(a) * 6) * M, y: (herdAt[1] + Math.sin(a) * 4.5) * M, yaw: a }); h.slot = i; h.spawn(w); h.remuda = true; S.horses.push(h); return h; });
    this.cast.notch = { G, rook: gR, tom: gT };
  }
  stepNotch(dt) {
    const S = this.S, N = this.cast.notch, jo = this.jo, f = this.C.flags;
    const able = N.G.filter(g => g.r.alive && !g.r.tied && g.state !== 'surrender' && g.state !== 'flee');
    // Rook goes over the rim when she is in the canyon (he comes back in m5)
    if (!N.rookGone && d2(jo, N.rook.r.x, N.rook.r.y) < 70 * M) { N.rookGone = true; this.say('npc.rook', 'm4.rook.flee'); N.rook.r.remove(S.world); N.rook.r.alive = false; N.rook.gone = true; S.gunmen = S.gunmen.filter(g => g !== N.rook); }
    if (able.length <= 2 && this.flag('notch_taken')) { for (const g of able) { g.state = 'flee'; g.fleeFrom = { x: jo.x, y: jo.y }; } }
    const t = N.tom;
    if (f.notch_taken && t.state !== 'surrender' && !t.r.tied) { t.state = 'surrender'; t.r.surrendered = true; }
    if (!N.tomSaid && t.state === 'surrender') { N.tomSaid = true; this.say('npc.tom', 'm4.tom.0'); }
    if (t.r.tied && this.flag('tom_tied')) this.say('npc.tom', 'm4.tom.tied');
    if (jo.horse && jo.horse.load === t.r && this.flag('tom_loaded')) {}
  }
  /** the gate: a verb at the corral's opening (m4) */
  extras(p) {
    const out = [], r = p.rider, st = this.C.step && this.C.step.id, m = this.C.mission && this.C.mission.id;
    if (m === 'm4' && !this.C.flags.gate_open && this.cast.notch && !r.riding && d2(r, GATE[0] * M, GATE[1] * M) < 3.5 * M) out.push({ verb: 'openGate', line: 'prompt.gate', p: 20 });
    if (m === 'm3' && st === 'bring' && !r.riding && this.meatWithJo()) { const sid = this.S.camp.folk.find(f => f.outfit === 'sid'); if (sid && d2(r, sid.x, sid.y) < 3.5 * M) out.push({ verb: 'giveMeat', line: 'prompt.give_meat', p: 23 }); }
    if (m === 'm5' && st === 'choose' && !r.riding && this.cast.end && d2(r, this.cast.end.beck.x, this.cast.end.beck.y) < 4 * M && this.tomHere()) out.push({ verb: 'handTom', line: 'm5.prompt.choice', alt: { verb: 'freeTom', hold: 1.2 }, p: 22 });   // (a tap: hand him over; held: cut his ropes)
    return out;
  }
  /** the Notch corral's gate (metres) */
  gate() { return GATE; }
  /** the meat of a kill with her: cuts in the satchel, or a carcass carried or on Juniper */
  meatWithJo() { const r = this.jo, h = r.horse, car = (r.carry && r.carry.carcass) ? r.carry : (h && h.load && h.load.carcass) ? h.load : null; return this.S.satchel.count('rawmeat') > 0 || !!car; }
  tomHere() { const t = this.cast.notch && this.cast.notch.tom.r, jo = this.jo; return !!t && (jo.carry === t || (jo.horse && jo.horse.load === t) || d2(t, jo.x, jo.y) < 6 * M); }
  act(p, it) {
    if (it.verb === 'openGate') { this.flag('gate_open'); this.say('npc.jo.name', 'm4.jo.gate'); for (const h of this.remuda) { h.ai = 'herd'; h.target = this.jo; } }
    if (it.verb === 'handTom' || it.verb === 'freeTom') this.choose(it.verb === 'handTom' ? 'A' : 'B');
    if (it.verb === 'giveMeat') {   // (Sid makes a stew of it and puts half the butcher's price of the meat into the tin: hunt)
      const S = this.S, r = this.jo, h = r.horse; let cuts = S.satchel.count('rawmeat'); S.satchel.take && S.satchel.take('rawmeat', cuts);
      const car = (r.carry && r.carry.carcass) ? r.carry : (h && h.load && h.load.carcass) ? h.load : null;
      if (car) { cuts += 3; if (r.carry === car) r.carry = null; if (h && h.load === car) h.load = null; car.carried = null; car.sold = true; }
      const v = Math.round(cuts * PELT_MEAT * 100) / 100; if (v > 0) S.ledger.toTin(v, 'hunt'); S.camp.stewDay = S.clock.day;
      this.flag('meat_home'); this.say('npc.sid', 'm3.sid.thanks', { dollars: v.toFixed(2) });
    }
  }
  /* ---------------- the drive home and the ford (m5) ---------------- */
  stepDrive(dt) {
    const S = this.S, jo = this.jo, f = this.C.flags;
    for (const h of this.remuda) { h.target = jo.riding ? jo.horse : jo; if (h.ai !== 'flee') h.ai = 'herd'; }
    if (!f.at_ford && d2(jo, FORD[0] * M, FORD[1] * M) < 110 * M) { this.flag('at_ford'); this.fordRiders(); }
    if (this.riders.length && !f.ford_held && this.riders.every(g => !g.r.alive || g.r.tied || g.state === 'surrender' || g.state === 'flee')) this.flag('ford_held');
    if (!f.ford_held && f.at_ford && d2(jo, CAMP[0] * M, CAMP[1] * M) < 120 * M) { this.flag('ford_held'); for (const g of this.riders) if (g.r.alive && g.state !== 'surrender') { g.state = 'flee'; g.fleeFrom = { x: jo.x, y: jo.y }; } }   // (out-ridden to the camp's guns: they give up the chase)
    const home = this.remuda.filter(h => !h.deadHorse && d2(h, CAMP[0] * M, CAMP[1] * M) < 60 * M).length; this.C.set('home_count', home);
    if (home >= HOME_NEEDED && !this.cast.end) this.finale();
  }
  fordRiders() {
    const S = this.S, [fm, fn] = FORD, G = S.spawnGang(6, [(fm + 90) * M, (fn - 260) * M], { spread: 14, mounted: true, state: 'combat', skill: .38, giveUp: .4 });   // (down the Notch trail behind her: a rider who keeps the horses moving stays ahead of them; one who stops to hold the ford fights them there)
    G[0].r.name = 'npc.rook'; for (const g of G.slice(1)) g.r.name = 'npc.notch_boy'; this.riders = G;
    this.say('npc.rook', 'm5.rook.0'); this.say('npc.hattie', 'm5.hattie.ford');
  }
  /** at camp: Strand and Marshal Beck waiting, Calder by the fire */
  finale() {
    const S = this.S, w = S.world, mk = (id, line, look, dx, dy) => { const r = new Rider({ id, kind: 'npc', x: (CAMP[0] + dx) * M, y: (CAMP[1] + dy) * M, yaw: Math.atan2(-dy, -dx), look, mounted: false }); r.horse = null; r.name = line; r.team = 'outfit'; r.spawn(w); return r; };
    this.cast.end = { strand: mk('end-strand', 'npc.strand', 'strand', 1.5, -6), beck: mk('end-beck', 'npc.ida', 'marshal', -1.5, -6.5) };
    for (const [n, l] of [['npc.calder', 'm5.calder.0'], ['npc.strand', 'm5.strand.0'], ['npc.ida', 'm5.beck.0'], ['npc.calder', 'm5.calder.ledger']]) this.say(n, l);
  }
  /** the choice, and the ending it makes */
  choose(k) {
    const S = this.S, L = S.ledger, t = this.cast.notch.tom.r, jo = this.jo;
    if (jo.carry === t) jo.carry = null; if (jo.horse && jo.horse.load === t) jo.horse.load = null; t.carried = null;
    const before = { shares: L.tin.shares(), tin: L.inTin };
    if (k === 'A') { L.toTin(REWARD, 'reward'); this.say('npc.tom', 'm5.tom.hand'); } else this.say('npc.tom', 'm5.tom.free');
    const home = this.remuda.filter(h => !h.deadHorse && d2(h, CAMP[0] * M, CAMP[1] * M) < 60 * M).length;
    const E0 = ending({ choice: k, band: S.standing.band, shares: before.shares, tin: before.tin, owed: L.owed, home });
    if (E0.heads) L.toTin(E0.heads * 25, 'gift');   // (the horses sold to Strand: the outfit's own)
    this.C.set('choice', k); this.ended = E0; for (const ev of this.C.check()) this.on(ev);
    S.chapterEnd = E0; if (S.safe(jo)) S.autosave('ending');
    this.showEnding(E0);
  }
  showEnding(E0) {
    const S = this.S, p = this.p0, rows = E0.lines.map(([id, v]) => ({ label: T(id, v), note: '' }));
    this.panel = new Panel(this.game, p.input, { title: T(E0.title), cols: [{ head: T('m5.title'), rows: rows.concat([{ label: T('end.again'), note: '', act: () => { this.panel.close(); this.panel = null; } }, { label: T('end.title'), note: '', act: () => { this.panel.close(); this.panel = null; this.game.go('title'); } }]) }], foot: [['confirm', 'end.pick']], onClose: () => { this.panel = null; } });
  }
  /* ---------------- drawing, syncing, saves ---------------- */
  draw(pen, w, t, o) {
    if (this.hattie) drawRider(pen, w, this.hattie, t, o);
    if (this.cast.end) { drawRider(pen, w, this.cast.end.strand, t, o); drawRider(pen, w, this.cast.end.beck, t, o); }
  }
  sync() { if (this.hattie) this.hattie.sync(); for (const h of this.remuda) h.sync && h.sync(); if (this.cast.end) { this.cast.end.strand.sync(); this.cast.end.beck.sync(); } }
  people() { return [this.hattie, this.cast.end && this.cast.end.strand, this.cast.end && this.cast.end.beck].filter(Boolean); }
  state() { return this.C.state(); }
  remove(world) {
    this.rideAlong(false);
    if (this.cast.end) { this.cast.end.strand.remove(world); this.cast.end.beck.remove(world); }
    for (const h of this.remuda) h.remove(world); this.S.horses = this.S.horses.filter(h => !this.remuda.includes(h)); this.remuda = [];
    const N = this.cast.notch, gone = [...(N ? N.G.concat([N.rook, N.tom]) : []), ...(this.cast.draw || []), ...this.riders];
    for (const g of gone) g.r.remove(world); this.S.gunmen = this.S.gunmen.filter(g => !gone.includes(g)); this.cast = {}; this.riders = []; this.q = [];
    if (this.panel) { this.panel.close(); this.panel = null; }
  }
}
