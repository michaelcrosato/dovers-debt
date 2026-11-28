// Tallow Springs' people (S7 and S12): the sixteen townsfolk and Abel Strand (notes/design.md §1), each an on-foot
// rider with a day plan by the clock (home → work → saloon → home; the marshal walks the street, the drunk keeps the
// saloon's boardwalk, the boy runs errands), walking the street and the alleys between doors, going inside (hidden,
// no body) and out again. Each has a temperament (friendly, wary, ornery, coward) and remembers Jo for the day:
// greeted, antagonized, robbed. Jo's focus verbs on them (Greet, Antagonize, Rob, Defuse) and a bump's 3 s window to
// apologise are answered here; what they mean for the law and Standing is the scene's (story/scene.js).
import { M, clamp } from '../core.js';
import { Rider } from './rider.js';
import { BUILDINGS, byId, STREET, isOpen } from '../world/town.js';
import { lookOf, LOOKS } from '../actors/human.js';
// id, name line, look (a LOOKS key or a seed), temperament, home, work, plan, sex for the look
export const FOLK = [
  ['ida', 'npc.ida', 'marshal', 'wary', 'home1', 'marshal', 'marshal'],
  ['lyle', 'npc.lyle', 'hand', 'ornery', 'home8', 'marshal', 'deputy'],
  ['martha', 'npc.martha', 31, 'friendly', 'home2', 'store', 'keeper'],
  ['tomas', 'npc.tomas', 32, 'wary', 'home3', 'gunsmith', 'keeper'],
  ['ade', 'npc.ade', 33, 'friendly', 'home4', 'butcher', 'keeper'],
  ['wade', 'npc.wade', 34, 'ornery', 'home5', 'livery', 'keeper'],
  ['nell', 'npc.nell', 35, 'friendly', 'home3', 'saloon', 'keeper'],
  ['doc', 'npc.doc', 36, 'wary', 'home6', 'doc', 'keeper'],
  ['fen', 'npc.fen', 37, 'coward', 'home7', 'depot', 'keeper'],
  ['otis', 'npc.otis', 38, 'friendly', 'home7', 'barber', 'keeper'],
  ['rosa', 'npc.rosa', 39, 'wary', 'home6', 'laundry', 'keeper'],
  ['clara', 'npc.clara', 40, 'friendly', 'home2', 'school', 'teacher'],
  ['cal', 'npc.cal', 41, 'ornery', 'home5', 'livery', 'drover'],
  ['jesse', 'npc.jesse', 42, 'friendly', 'home4', 'livery', 'drover'],
  ['mick', 'npc.mick', 43, 'coward', 'home8', 'saloon', 'drunk'],
  ['danny', 'npc.danny', 44, 'coward', 'home2', 'school', 'kid'],
  ['strand', 'npc.strand', 'strand', 'wary', 'home1', 'depot', 'agent']
];
// the alleys between the lots (metres, x), by side: how a home behind the street reaches it
const ALLEYS = { n: [1188, 1205.5, 1230, 1262], s: [1189.5, 1207, 1227, 1256, 1277] };
/** a plan's place at hour h: { at: building id, how: 'inside' | 'door' | 'patrol' | 'sit' | 'errand' } */
export function placeAt(plan, home, work, h) {
  const W = byId[work], open = W ? isOpen(W, h) : false;
  switch (plan) {
    case 'keeper': return open ? { at: work, how: 'door' } : h >= 18 && h < 21.5 && (work === 'livery' || work === 'butcher' || work === 'barber') ? { at: 'saloon', how: 'door' } : { at: home, how: 'inside' };
    case 'marshal': return h >= 7 && h < 20 ? { at: 'marshal', how: h % 2 < 1.2 ? 'patrol' : 'door' } : { at: home, how: 'inside' };
    case 'deputy': return h >= 19 || h < 7 ? { at: 'marshal', how: h % 2 < 1 ? 'patrol' : 'inside' } : h >= 12 && h < 14 ? { at: 'saloon', how: 'door' } : { at: home, how: 'inside' };
    case 'teacher': return h >= 7.5 && h < 15 ? { at: 'school', how: h < 8 ? 'door' : 'inside' } : h >= 15 && h < 17 ? { at: 'store', how: 'door' } : { at: home, how: 'inside' };
    case 'kid': return h >= 8 && h < 15 ? { at: 'school', how: 'inside' } : h >= 15 && h < 19 ? { at: ['store', 'depot', 'livery', 'butcher'][Math.floor(h * 2) % 4], how: 'errand' } : { at: home, how: 'inside' };
    case 'drover': return h >= 7 && h < 12 ? { at: 'livery', how: 'door' } : h >= 12 || h < 1 ? { at: 'saloon', how: h >= 20 || h < 1 ? 'inside' : 'door' } : { at: home, how: 'inside' };
    case 'drunk': return h >= 10 || h < 2 ? { at: 'saloon', how: 'sit' } : { at: 'saloon', how: 'inside' };
    case 'agent': return h >= 9 && h < 17 ? { at: 'depot', how: h % 3 < 2 ? 'inside' : 'door' } : h >= 17 && h < 20 ? { at: 'saloon', how: 'door' } : { at: home, how: 'inside' };
  }
  return { at: home, how: 'inside' };
}
const P = (x, y) => [x * M, y * M];
/** the walk from one point to a building's door (metres in, units out): out of an alley if behind the street, along
 *  the street, into an alley if the door is behind it */
function route(from, b) {
  const sy = STREET.y, onStreet = ([x, y]) => Math.abs(y - sy) < STREET.half + 3.5, alley = (x, side) => ALLEYS[side].reduce((a, v) => Math.abs(v - x) < Math.abs(a - x) ? v : a);
  const pts = [], side = y => y < sy ? 'n' : 's', edge = s => sy + (s === 'n' ? -1 : 1) * (STREET.half - 1.5);
  if (!onStreet(from)) { const s = side(from[1]), ax = alley(from[0], s); pts.push([ax, from[1]], [ax, edge(s)]); }
  const d = b.door;
  if (b.home) { const s = side(d[1]), ax = alley(d[0], s); pts.push([ax, edge(s)], [ax, d[1]], d); }
  else pts.push([d[0], edge(b.side)], d);
  return pts.map(([x, y]) => P(x, y));
}
export class Townie {
  constructor(def, world) {
    const [id, line, look, temper, home, work, plan] = def, H = byId[home];
    this.id = id; this.line = line; this.temper = temper; this.home = home; this.work = work; this.plan = plan;
    const lk = typeof look === 'string' ? LOOKS[look] : lookOf(look * 97 + 13);
    this.r = new Rider({ id: 'town-' + id, kind: 'npc', x: H.door[0] * M, y: H.door[1] * M, yaw: 0, look: lk, mounted: false });
    this.r.horse = null; this.r.team = 'town'; this.r.townie = this; this.r.name = line;
    this.inside = true; this.at = home; this.path = null; this.goal = null; this.wait = 0; this.mem = { day: 0, greeted: false, antag: 0, robbed: false };
    this.mood = null; this.moodT = 0; this.flee = 0; this.fight = 0; this.bump = null; this.world = world;
    this.armed = ['marshal', 'deputy', 'drover'].includes(plan);   // (the law and the drovers wear guns; the rest don't)
  }
  /** what the clock asks of them now */
  wants(h) { return placeAt(this.plan, this.home, this.work, h); }
  /** out of a door (a body again), or in at one (gone from the street) */
  goOut(world, at) { const b = byId[at]; this.r.place(b.door[0] * M, b.door[1] * M); this.r.z = world.ground(this.r.x, this.r.y); this.r.footBody(world); this.inside = false; }
  goIn(world) { this.r.remove(world); this.inside = true; this.path = null; }
  /** a new day: they forget */
  day(d) { if (this.mem.day !== d) this.mem = { day: d, greeted: false, antag: 0, robbed: false }; }
  /** one step: ctx = { world, hour, day, jo (the player's rider), rnd } */
  step(dt, ctx) {
    const r = this.r, w = ctx.world; if (!r.alive || r.tied) { if (!this.inside) r.step(dt, { move: [0, 0] }); return; }
    this.day(ctx.day); this.moodT = Math.max(0, this.moodT - dt);
    // afraid: run from the danger, then indoors at the nearest open door
    if (this.flee > 0) {
      this.flee -= dt; if (this.inside) return;
      const F = this.fleeFrom || ctx.jo, a = Math.atan2(r.y - F.y, r.x - F.x); r.step(dt, { move: [Math.cos(a), Math.sin(a)], sprint: true });
      if (this.flee <= 0) { this.path = null; }
      return;
    }
    // squared up for a fight (an antagonized ornery man): at Jo with his fists until it's done
    if (this.fight > 0 && ctx.jo && ctx.jo.alive) {
      this.fight -= dt; if (this.inside) { this.fight = 0; return; }
      const J = ctx.jo, dx = J.x - r.x, dy = J.y - r.y, d = Math.hypot(dx, dy);
      r.step(dt, d > 1.3 * M ? { move: [dx / d, dy / d], aim: false } : { move: [0, 0], aim: true, aimYaw: Math.atan2(dy, dx) });
      if (d < 1.6 * M && (this.punch = (this.punch || 0) - dt) <= 0) { this.punch = 1.1; r.act2 = 'melee'; r.act2T = 0; ctx.melee && ctx.melee(r, J); }
      if (r.act2 === 'melee') { r.act2T += dt; if (r.act2T > .5) r.act2 = null; }
      return;
    }
    const want = this.wants(ctx.hour), key = want.at + '/' + want.how;
    if (this.inside) {   // in until the plan says out
      if (want.how !== 'inside' || want.at !== this.at) { const from = byId[this.at]; this.goOut(w, from ? from.id : this.home); this.goal = null; } else return;
    }
    if (this.goal !== key) {   // a new errand: the way there
      this.goal = key; const b = byId[want.at]; this.path = route([r.x / M, r.y / M], b); this.wait = 0; this.patrolDir = 1;
    }
    if (this.path && this.path.length) {   // walking it
      const [px, py] = this.path[0], dx = px - r.x, dy = py - r.y, d = Math.hypot(dx, dy);
      if (d < 1.2 * M) { this.path.shift(); if (!this.path.length) { this.at = want.at; if (want.how === 'inside') this.goIn(w); } }
      else { const k = want.how === 'errand' ? 1 : .5; r.step(dt, { move: [dx / d * k, dy / d * k], sprint: want.how === 'errand' }); }   // (a stick under 60 %: a walk; the boy runs)
      return;
    }
    // there: stand by the door facing the street, sit on the boardwalk, walk the street (the marshal), run on (the boy)
    const b = byId[this.at];
    if (want.how === 'patrol') { const tx = this.patrolDir > 0 ? STREET.x1 - 12 : STREET.x0 + 12; if (Math.abs(r.x / M - tx) < 2) this.patrolDir *= -1; r.step(dt, { move: [Math.sign(tx - r.x / M) * .5, 0] }); return; }
    if (want.how === 'errand') { this.goal = null; return; }
    const face = b && b.side === 'n' ? Math.PI / 2 : -Math.PI / 2;
    r.step(dt, { move: [0, 0] }); r.yaw += Math.atan2(Math.sin(face - r.yaw), Math.cos(face - r.yaw)) * Math.min(1, dt * 3);
    r.sitting = want.how === 'sit';
  }
}
export class Town {
  constructor(world) { this.world = world; this.folk = FOLK.map(d => new Townie(d, world)); this.byId = Object.fromEntries(this.folk.map(t => [t.id, t])); }
  /** the people on the street (visible, with a body) */
  get out() { return this.folk.filter(t => !t.inside); }
  step(dt, ctx) { for (const t of this.folk) t.step(dt, ctx); }
  /** the clock jumped (a night slept, a load, an hour set): everyone where their day plan has them now, not still
   *  walking from where they were hours ago */
  settle(world, hour) {
    for (const t of this.folk) {
      if (!t.r.alive || t.r.tied || t.flee > 0 || t.fight > 0) continue;
      const want = t.wants(hour), b = byId[want.at]; if (!b) continue;
      if (want.how === 'inside') { if (!t.inside) t.goIn(world); t.at = want.at; t.goal = null; continue; }
      if (t.inside) t.goOut(world, want.at); else { t.r.place(b.door[0] * M, b.door[1] * M); }
      if (want.how === 'patrol') { const x = (STREET.x0 + 12 + (STREET.x1 - STREET.x0 - 24) * ((t.id.length * 37) % 100) / 100) * M; t.r.place(x, STREET.y * M); }
      t.at = want.at; t.goal = want.at + '/' + want.how; t.path = []; t.r.sitting = want.how === 'sit';
    }
  }
  remove(world) { for (const t of this.folk) t.r.remove(world); }
  /** the nearest townsperson to (x, y) on the street within d units, or null */
  near(x, y, d) { let best = null, bd = d; for (const t of this.out) { const e = Math.hypot(t.r.x - x, t.r.y - y); if (e < bd && t.r.alive) { bd = e; best = t; } } return best; }
}
