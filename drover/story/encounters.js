// Encounters on the road (S13) in play: the director (sim/encounters.js) picks one as Jo rides; it is set on the road
// ahead of her and resolved one of three ways through the focus verbs (Greet: help; the second verb: exploit) or by
// riding on (leave), and for the ambush by fighting, paying or getting clear. Six kinds: a stranded rider with a lame
// horse, two road agents, a homesteader bitten by a rattler, a deputy walking a prisoner to town, a lost dog (the
// Hollis boy's: returned at the Mercantile), a rival hunter at his kill. What each pays is OUTCOMES (decision 053).
import { M, T } from '../core.js';
import { Rider } from '../play/rider.js';
import { Gunman } from '../play/ai.js';
import { lookOf } from '../actors/human.js';
import { drawRider, drawHorse } from '../actors/draw.js';
import { quad, poseQuad, drawQuad } from '../actors/quad.js';
import { Horse } from '../play/horse.js';
import { nearestRoad, height } from '../world/basin.js';
import { byId } from '../world/town.js';
import { Director, OUTCOMES } from '../sim/encounters.js';

const LEAVE_M = 160, AMBUSH_CALL = 32, CLEAR = 140;
let nid = 1;
export class Encounters {
  constructor(S, game) { Object.assign(this, { S, game, D: new Director(17), cur: null, folk: [], extra: [], owed: 0, log: [], dog: null }); }
  get busy() { return !!this.cur; }
  /** a road spot ahead of Jo: about 75 m along the nearest road the way she rides (metres), and the road's way there */
  ahead(jo) {
    const m = jo.x / M, n = jo.y / M, R = nearestRoad(m, n); if (!R.road) return null;
    const P = R.road.pts, f = [Math.cos(jo.yaw), Math.sin(jo.yaw)], a = P[R.i], b = P[Math.min(P.length - 1, R.i + 1)], dir = ((b[0] - a[0]) * f[0] + (b[1] - a[1]) * f[1]) >= 0 ? 1 : -1;
    const k = Math.max(1, Math.min(P.length - 2, R.i + dir * 12)), q = P[k], q2 = P[Math.max(0, Math.min(P.length - 1, k + dir))];
    return { m: q[0], n: q[1], yaw: Math.atan2(q2[1] - q[1], q2[0] - q[0]) };
  }
  person(id, name, look, m, n, yaw, o = {}) {
    const r = new Rider({ id: 'enc-' + id + '-' + nid++, kind: 'npc', x: m * M, y: n * M, yaw, look, mounted: false }); r.horse = null; r.name = name; r.enc = this; r.team = o.team || 'stranger';
    r.spawn(this.S.world); this.folk.push(r); return r;
  }
  /** start an encounter of this kind on the road ahead of Jo (or at o.at: [m, n, yaw]) */
  start(kind, o = {}) {
    const S = this.S, jo = S.players[0].rider, A = o.at ? { m: o.at[0], n: o.at[1], yaw: o.at[2] || 0 } : this.ahead(jo); if (!A) return null;
    const side = A.yaw + Math.PI / 2, off = (d, s = 4.5) => [A.m + Math.cos(A.yaw) * d + Math.cos(side) * s, A.n + Math.sin(A.yaw) * d + Math.sin(side) * s], face = Math.atan2(-Math.sin(side), -Math.cos(side));
    const C = this.cur = { kind, at: [A.m, A.n], t: 0, near: false, said: false, done: null, who: {} };
    if (kind === 'stranded') { const [m, n] = off(0); C.who.man = this.person('stranded', 'npc.stranded', lookOf(71), m, n, face); const [hm, hn] = off(2, 6.5); C.horse = new Horse({ x: hm * M, y: hn * M, yaw: A.yaw, coat: 'gray' }); C.horse.z = height(C.horse.x, C.horse.y); }
    if (kind === 'snakebite') { const [m, n] = off(0, 5); C.who.man = this.person('snake', 'npc.homesteader', lookOf(83), m, n, face); C.who.man.sitting = true; }
    if (kind === 'hunter') { const [m, n] = off(0, 7); C.who.man = this.person('hunter', 'npc.hunter', lookOf(97), m, n, face); const [cm, cn] = off(1.4, 8.2); C.carcass = { x: cm * M, y: cn * M, q: quad('pronghorn', { tack: false }) }; C.carcass.q.dead = { t: 3, side: 1 }; }
    if (kind === 'prisoner') { const [m, n] = off(0, 1.5), [pm, pn] = off(-2.2, 1.8); C.who.deputy = this.person('deputy', 'npc.deputy', 'hand', m, n, A.yaw + Math.PI); C.who.deputy.lawman = true; C.who.prisoner = this.person('prisoner', 'npc.prisoner', lookOf(59), pm, pn, A.yaw + Math.PI); C.who.prisoner.surrender = 1; C.toward = A.yaw + Math.PI; }
    if (kind === 'dog') { const [m, n] = off(0, 3); this.dog = C.dog = { x: m * M, y: n * M, z: height(m * M, n * M), yaw: face, alive: true, name: 'npc.dog', enc: this, isDog: true, follow: false, q: quad('dog', { tack: false }), speed: 0 }; }
    if (kind === 'ambush') {
      C.gunmen = [];
      for (const [d, s] of [[2, 6], [-1, -6]]) { const [m, n] = off(d, s), r = this.person('agent', 'npc.road_agent', 'rustler', m, n, face, { team: 'outlaw' }); this.folk.pop();
        const g = new Gunman(r, { weapon: s > 0 ? 'repeater' : 'revolver', state: 'idle', seed: 61 + nid, skill: .5, rnd: S.rnd, giveUp: .45, peaceful: true });   /* (they wait in the road for her: the call first, the guns after) */ r.enc = this; S.gunmen.push(g); C.gunmen.push(g); }
    }
    this.log.push({ kind, day: S.clock.day, at: [Math.round(A.m), Math.round(A.n)] });
    return C;
  }
  /** a person's verbs for the focus (control.js): { help, exploit } lines, null for none */
  verbs(who, jo) {
    const C = this.cur, S = this.S; if (!C || C.done) return {};
    switch (C.kind) {
      case 'stranded': return { help: 'enc.prompt.give_tonic', exploit: jo.drawn ? 'prompt.rob' : null };
      case 'snakebite': return { help: 'enc.prompt.give_tonic', exploit: S.satchel.count('health_tonic') ? 'enc.prompt.sell_dear' : null };
      case 'prisoner': return who === C.who.deputy ? { help: C.escort ? null : 'enc.prompt.ride_along' } : { exploit: 'enc.prompt.cut_loose' };
      case 'dog': return { help: C.dog.follow ? null : 'enc.prompt.call_dog' };
      case 'hunter': return { help: 'enc.prompt.lend_hand', exploit: jo.drawn ? 'enc.prompt.claim_kill' : null };
    }
    return {};
  }
  say(p, who, line, vals) { p.say = { name: who.name, line, vals, t: 3.4 }; }
  /** a verb chosen on one of the encounter's people: 'help' or 'exploit' */
  talk(p, verb, who) {
    const C = this.cur, S = this.S, r = p.rider, day = S.clock.day; if (!C || C.done) return;
    r.yaw = Math.atan2(who.y - r.y, who.x - r.x);
    const take = list => { for (const id of list) if (S.satchel.take(id, 1)) return id; return null; };
    const O = OUTCOMES[C.kind][verb] || {};
    if (C.kind === 'stranded') {
      if (verb === 'help') { if (!take(O.takes)) return this.say(p, who, 'enc.stranded.no_tonic'); S.standing.deed(O.deed, day); this.owed += O.later.n; this.say(p, who, 'enc.stranded.thanks'); r.act2 = 'greet'; r.act2T = 0; return this.resolve('help'); }
      S.ledger.earn(O.n, O.tag); S.standing.deed(O.deed, day); if (S.law) S.law.crime(O.crime, r, who); this.say(p, who, 'enc.stranded.robbed', { dollars: O.n }); who.flee = true; return this.resolve('exploit');
    }
    if (C.kind === 'snakebite') {
      if (!take(O.takes)) return this.say(p, who, 'enc.snake.no_tonic');
      if (verb === 'help') { S.standing.deed(O.deed, day); S.ledger.earn(O.n, O.tag); this.say(p, who, 'enc.snake.thanks', { dollars: O.n }); r.act2 = 'use'; r.act2T = 0; return this.resolve('help'); }
      S.ledger.earn(O.n, O.tag); this.say(p, who, 'enc.snake.paid_dear', { dollars: O.n }); r.act2 = 'use'; r.act2T = 0; return this.resolve('exploit');
    }
    if (C.kind === 'prisoner') {
      if (verb === 'help') { C.escort = 0.001; this.say(p, who, 'enc.prisoner.ride_along'); r.act2 = 'greet'; r.act2T = 0; return; }
      // cut loose: the prisoner pays and runs; the deputy turns on her
      const d = C.who.deputy; S.ledger.earn(O.n, O.tag); S.standing.deed(O.deed, day); this.say(p, C.who.prisoner, 'enc.prisoner.loose', { dollars: O.n }); C.who.prisoner.surrender = 0; C.who.prisoner.flee = true;
      this.folk = this.folk.filter(q => q !== d); const g = new Gunman(d, { weapon: 'revolver', state: 'alert', seed: 77, skill: .55, rnd: S.rnd, giveUp: .3 }); d.team = 'law'; d.enc = this; g.wake('hit', r); S.gunmen.push(g); C.gunmen = [g];
      return this.resolve('exploit');
    }
    if (C.kind === 'dog') { C.dog.follow = true; this.say(p, C.dog, 'enc.dog.follows'); r.act2 = 'greet'; r.act2T = 0; return; }
    if (C.kind === 'hunter') {
      if (verb === 'help') { r.act2 = 'skin'; r.act2T = 0; S.satchel.add('rawmeat', O.meat); S.standing.deed(O.deed, day); this.say(p, who, 'enc.hunter.thanks', { n: O.meat }); return this.resolve('help'); }
      const h = r.horse, pelt = { kind: 'pronghorn', grade: O.pelt, name: 'animal.pronghorn', pelt: true };
      if (h && Math.hypot(h.x - r.x, h.y - r.y) < 25 * M) (h.pelts || (h.pelts = [])).push(pelt); else if (!r.carry) r.carry = pelt;
      S.standing.deed(O.deed, day); this.say(p, who, 'enc.hunter.robbed'); who.flee = true; return this.resolve('exploit');
    }
  }
  /** the interactions the encounter adds (the scene's extras): paying the road agents; at the Mercantile, the dog */
  extras(p) {
    const C = this.cur, r = p.rider, out = []; if (!C || C.done) return out;
    if (C.kind === 'ambush' && C.demand && !C.fought) out.push({ verb: 'payAmbush', line: 'enc.prompt.pay', hold: .8, p: 18 });
    if (C.kind === 'dog' && C.dog.follow) { const d = byId.store.door; if (Math.hypot(r.x - d[0] * M, r.y - d[1] * M) < 3.2 * M && Math.hypot(C.dog.x - r.x, C.dog.y - r.y) < 12 * M) out.push({ verb: 'dogReturn', line: 'enc.prompt.return_dog', alt: { verb: 'dogRansom', hold: .8 }, p: 17 }); }
    return out;
  }
  act(p, it) {
    const C = this.cur, S = this.S, r = p.rider, day = S.clock.day; if (!C || C.done) return;
    if (it.verb === 'payAmbush') { const paid = S.ledger.spendUpTo(OUTCOMES.ambush.pay.pays, 'robbed'); this.say(p, C.gunmen[0].r, 'enc.ambush.paid', { dollars: paid }); for (const g of C.gunmen) { g.state = 'flee'; g.fleeFrom = { x: r.x, y: r.y }; } return this.resolve('pay'); }
    if (it.verb === 'dogReturn') { const O = OUTCOMES.dog.help; S.ledger.earn(O.n, O.tag); S.standing.deed(O.deed, day); p.say = { name: 'npc.martha', line: 'enc.dog.returned', vals: { dollars: O.n }, t: 3.4 }; return this.resolve('help'); }
    if (it.verb === 'dogRansom') { const O = OUTCOMES.dog.exploit; S.ledger.earn(O.n, O.tag); S.standing.deed(O.deed, day); p.say = { name: 'npc.martha', line: 'enc.dog.ransom', vals: { dollars: O.n }, t: 3.4 }; return this.resolve('exploit'); }
  }
  resolve(outcome) { const C = this.cur; if (!C || C.done) return; C.done = outcome; C.doneT = 0; this.log[this.log.length - 1].outcome = outcome; this.last = { kind: C.kind, outcome }; }
  /** take the encounter away (its people walk off first, out of sight) */
  clear() {
    const S = this.S, C = this.cur; if (!C) return;
    for (const r of this.folk) r.remove(S.world); this.folk = [];
    if (C.gunmen) { for (const g of C.gunmen) if (g.r.alive && !g.r.tied) g.r.remove(S.world); S.gunmen = S.gunmen.filter(g => !C.gunmen.includes(g) || !g.r.alive || g.r.tied); }
    if (C.kind === 'dog') this.dog = null;
    this.cur = null;
  }
  step(dt, ctx) {
    const S = this.S, jo = ctx.jo, P0 = S.players[0], w = S.world;
    // a stranger who was helped pays in town
    if (this.owed && Math.hypot(jo.x / M - 1240, jo.y / M - 1040) < 140) { S.ledger.earn(this.owed, 'work'); P0.note = 'note.stranded_paid'; P0.noteVals = { dollars: this.owed }; P0.noteT = 3.5; this.owed = 0; }
    // the director
    if (!this.cur) { const R = nearestRoad(jo.x / M, jo.y / M), k = this.D.step(dt, { riding: jo.riding && jo.speed > 20, roadM: R.d, m: jo.x / M, n: jo.y / M, day: S.clock.day, busy: false }); if (k) this.start(k); }
    const C = this.cur; if (!C) return;
    C.t += dt; const d = Math.hypot(jo.x / M - C.at[0], jo.y / M - C.at[1]);
    if (d < 40) C.near = true;
    // the people stand (or sit, or walk with the deputy, or run off) and are kept in the world
    for (const r of this.folk) {
      if (r.flee) { const a = Math.atan2(r.y - jo.y, r.x - jo.x); r.step(dt, { move: [Math.cos(a), Math.sin(a)], sprint: true }); }
      else if (C.kind === 'prisoner' && C.escort && !C.done) { const a = C.toward; r.step(dt, { move: [Math.cos(a) * .5, Math.sin(a) * .5] }); }
      else { r.step(dt, { move: [0, 0] }); if (!r.flee && C.near) r.yaw += Math.atan2(Math.sin(Math.atan2(jo.y - r.y, jo.x - r.x) - r.yaw), Math.cos(Math.atan2(jo.y - r.y, jo.x - r.x) - r.yaw)) * Math.min(1, dt * 2); }
      r.sync();
    }
    // the opening line, once she comes near
    if (!C.said && d < 26 && !C.done && C.kind !== 'ambush') { C.said = true; const who = C.who.man || C.who.deputy || C.dog; if (who) this.say(P0, who, 'enc.' + C.kind + '.ask'); }
    if (C.kind === 'ambush' && !C.done) {
      const G = C.gunmen, alive = G.filter(g => g.r.alive && !g.r.tied && g.state !== 'surrender' && !(C.fought && g.state === 'flee'));   // (beaten: down, given up, or running)
      if (!C.demand && G.some(g => Math.hypot(g.r.x - jo.x, g.r.y - jo.y) < AMBUSH_CALL * M)) { C.demand = true; for (const g of G) { g.state = 'arrest'; g.arrestOf = jo; g.arrestStop = 8; } this.say(P0, G[0].r, 'enc.ambush.call'); }
      if (G.some(g => g.state === 'combat')) C.fought = true;
      if (!alive.length) this.resolve('fight');
      else if (C.demand && alive.every(g => Math.hypot(g.r.x - jo.x, g.r.y - jo.y) > CLEAR * M)) { this.resolve('escape'); for (const g of alive) { g.state = 'flee'; g.fleeFrom = { x: jo.x, y: jo.y }; } }
    }
    if (C.kind === 'prisoner' && C.escort && !C.done) { if (d < 60 || Math.hypot(jo.x - C.who.deputy.x, jo.y - C.who.deputy.y) < 60 * M) C.escort += dt; if (C.escort >= 45) { const O = OUTCOMES.prisoner.help; S.ledger.earn(O.n, O.tag); S.standing.deed(O.deed, S.clock.day); this.say(P0, C.who.deputy, 'enc.prisoner.thanks', { dollars: O.n }); this.resolve('help'); } }
    if (C.kind === 'dog') { const g = C.dog; if (g.follow) { const dd = Math.hypot(jo.x - g.x, jo.y - g.y); g.yaw = Math.atan2(jo.y - g.y, jo.x - g.x); g.speed = dd > 4 * M ? Math.min(jo.riding ? 230 : 110, dd * 1.4) : 0; g.x += Math.cos(g.yaw) * g.speed * dt; g.y += Math.sin(g.yaw) * g.speed * dt; g.z = height(g.x, g.y); } }
    // left behind: ridden on past it without a word (or the dog left where it was)
    const gone = C.kind === 'dog' ? !C.dog.follow && Math.hypot(jo.x - C.dog.x, jo.y - C.dog.y) > LEAVE_M * M : d > LEAVE_M && (C.near || C.t > 40);
    if (!C.done && gone && C.kind !== 'ambush') this.resolve('leave');
    if (!C.done && C.kind === 'ambush' && !C.demand && d > LEAVE_M && C.t > 60) this.resolve('escape');
    // a finished encounter is taken away once she is out of sight of it
    if (C.done) { C.doneT += dt; const far = C.kind === 'dog' && C.done !== 'leave' ? C.doneT > 3 : d > 90 || C.doneT > 25; if (far && !(C.gunmen && C.gunmen.some(g => g.r.alive && g.state === 'combat'))) this.clear(); }
  }
  draw(pen, world, t) {
    const C = this.cur; if (!C) return;
    for (const r of this.folk) drawRider(pen, world, r, t);
    if (C.horse) drawHorse(pen, world, C.horse, t);
    if (C.carcass) { const q = C.carcass.q; Object.assign(q, { x: C.carcass.x, y: C.carcass.y, z: height(C.carcass.x, C.carcass.y), yaw: 0, speed: 0, gait: 0, vx: 0, vy: 0 }); poseQuad(q, world, 1 / 60); drawQuad(pen, q); }
    if (C.dog) { const g = C.dog, q = g.q; Object.assign(q, { x: g.x, y: g.y, z: g.z, yaw: g.yaw, speed: g.speed, gait: g.speed > 120 ? 4 : g.speed > 60 ? 3 : g.speed > 20 ? 2 : g.speed > 2 ? 1 : 0, vx: Math.cos(g.yaw) * g.speed, vy: Math.sin(g.yaw) * g.speed, alert: 1 }); poseQuad(q, world, 1 / 60); drawQuad(pen, q); }
  }
  /** the people who can be focused (Greet and the encounter's verbs) */
  get people() { const C = this.cur; return C ? this.folk.filter(r => r.alive && !r.flee).concat(C.dog ? [C.dog] : []) : []; }
  remove(world) { if (this.cur) this.clear(); }
  state() { return { D: this.D.state(), owed: this.owed }; }
  load(s) { if (s) { this.D.load(s.D); this.owed = s.owed || 0; } }
}
