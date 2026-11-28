// The outfit's camp at Three Cottonwoods (S10): Sid's ledger at the chuck wagon (In the tin · Owed $200 · Short; every
// entry with its source; contribute money from Jo's pocket, meat (Sid cooks part for the stew and sells the rest on his
// town run: half the butcher's price into the tin, `hunt`) and pelts (sold at 80 % into the tin, `hunt`); three
// upgrades bought from the tin: Provisions $15 (the stew restores more, jerky from Sid each day), Medicine $20 (a free
// tonic each morning), Tack and maps $25 (saddlebags hold 4 pelts; fast travel from the camp map to the town, the
// line camp and the windmill)); the stew pot (one free bowl a day); the bedroll (sleep to dawn, noon or evening: the
// cores full, an autosave); the chopping block (one chore a day: +0.25 Standing); the six of the outfit, whose talk
// follows Jo's Standing. Drawn plainly here; P5 dresses it.
import { M, T } from '../core.js';
import { Panel } from '../ui/panel.js';
import { height } from '../world/basin.js';
import { lightPool } from '../world/dress.js';
import { FAUNA } from '../sim/fauna.js';
import { peltPrice } from '../sim/items.js';
import { Rider } from '../play/rider.js';
import { LOOKS, lookOf } from '../actors/human.js';
const C = [680, 1250];   // the camp's middle (metres)
const at = (dx, dy) => [C[0] + dx, C[1] + dy];
export const SPOTS = { wagon: at(7, -5), fire: at(0, 0), bed: at(-7, 5), block: at(9, 7), line: at(-10, -6) };
export const UPGRADES = { provisions: 15, medicine: 20, tack: 25 };
const TRAVEL = [['town', [1240, 1052]], ['linecamp', [1180, 1600]], ['windmill', [1530, 1405]]];
const OUTFIT = [['calder', 'npc.calder', 'calder', at(3.5, -3.5)], ['sid', 'npc.sid', 'sid', at(6, -2)], ['hattie', 'npc.hattie', 'hattie', at(-5, 1.5)], ['pete', 'npc.pete', 51, at(-3.2, 2.6)], ['mose', 'npc.mose', 52, at(8.1, 5.9)], ['ruth', 'npc.ruth', 53, at(2.9, 3.1)]];
/** what the outfit are doing at camp: sitting by the fire on the logs, splitting wood at the block */
export const DOING = { pete: 'sit', ruth: 'sit', mose: 'chop' };
const money = n => '$' + n.toFixed(2);
export class Camp {
  constructor(S, game) { this.S = S; this.game = game; this.panel = null; this.ups = new Set(); this.stewDay = 0; this.choreDay = 0; this.jerkyDay = 0; this.tonicDay = 0; this.folk = []; }
  /** the outfit standing about the fire (on foot, no plans: they keep their places) */
  spawn(world) {
    // (the wagon, the tents, the block and the fire stand in world/dress.js with their colliders)
    for (const [id, line, look, [x, y]] of OUTFIT) { const r = new Rider({ id: 'camp-' + id, kind: 'npc', x: x * M, y: y * M, yaw: Math.atan2(C[1] - y, C[0] - x), look: typeof look === 'string' ? LOOKS[look] : lookOf(look * 31), mounted: false }); r.horse = null; r.name = line; r.team = 'outfit'; r.outfit = id; r.spawn(world); this.folk.push(r);
      if (DOING[id] === 'sit') r.sitting = true; if (DOING[id] === 'chop') { r.loopAct = 'chop'; r.yaw = Math.atan2(C[1] + 7 - y, C[0] + 9 - x); } }
  }
  remove(world) { for (const r of this.folk) r.remove(world); this.folk = []; }
  near(r, spot, m = 2.6) { const s = SPOTS[spot]; return Math.hypot(r.x - s[0] * M, r.y - s[1] * M) < m * M; }
  /** the interactions at the camp's spots */
  extras(p) {
    const r = p.rider, S = this.S, out = []; if (r.riding) return out;
    if (this.near(r, 'wagon')) { const [wx, wy] = SPOTS.wagon, dW = Math.hypot(r.x - wx * M, r.y - wy * M), h = r.horse, dH = h ? Math.hypot(r.x - h.x, r.y - h.y) : 1e9; out.push({ verb: 'ledger', line: 'prompt.ledger', p: dH < dW ? 52 : 36, at: [wx * M, wy * M] }); }   // (beside Juniper, nearer her than the tin: mounting comes first)
    const at = k => [SPOTS[k][0] * M, SPOTS[k][1] * M];   // (where each verb is: facing Juniper more squarely than it, the key mounts; play/interact.js)
    if (this.near(r, 'fire', 3.2)) out.push({ at: at('fire'), ...(this.stewDay !== S.clock.day ? (S.satchel.count('rawmeat') ? { verb: 'stew', line: 'prompt.stew_cook', p: 37, alt: { verb: 'cook', hold: .8 } } : { verb: 'stew', line: 'prompt.stew', p: 37 }) : { verb: 'none', line: 'prompt.stew_done', p: 60 }) });   // (with raw meat: a tap eats, a hold cooks; a note with nothing to do (p 60) never stands in front of an action)
    if (this.near(r, 'bed') && !(S.chapter && S.chapter.C.step && S.chapter.C.step.id === 'wake')) out.push({ verb: 'sleep', line: 'prompt.sleep', p: 36, at: at('bed') });   // (not the moment she has just woken: the first prompt of a New Game would put her back to bed)
    if (this.near(r, 'block') && this.choreDay !== S.clock.day) out.push({ verb: 'chop', line: 'prompt.chop', p: 37, at: at('block') });
    return out;
  }
  /** a fire to cook at: the camp's */
  nearFire(r) { return this.near(r, 'fire', 3.2); }
  act(p, it) {
    const S = this.S, r = p.rider, day = S.clock.day;
    if (it.verb === 'ledger') return this.openLedger(p);
    if (it.verb === 'stew') { this.stewDay = day; r.reserves.eat('stew'); if (this.ups.has('provisions')) r.reserves.eat('stew'); r.act2 = 'eat'; r.act2T = 0; p.say = { name: 'npc.sid', line: 'talk.sid_stew', t: 3 }; return; }
    if (it.verb === 'chop') { this.choreDay = day; S.standing.deed('firewood', day); r.act2 = 'chop'; r.act2T = 0; p.note = 'note.chopped'; p.noteT = 2.5; return; }
    if (it.verb === 'sleep') return this.openSleep(p);
  }
  /** a new day's gifts: Sid's jerky (provisions), Ruth's tonic (medicine) */
  morning(p) {
    const S = this.S, day = S.clock.day;
    if (this.ups.has('provisions') && this.jerkyDay !== day && S.clock.hour >= 6) { this.jerkyDay = day; S.satchel.add('jerky', 1); }
    if (this.ups.has('medicine') && this.tonicDay !== day && S.clock.hour >= 6) { this.tonicDay = day; S.satchel.add('health_tonic', 1); }
    S.peltCap = this.ups.has('tack') ? 4 : 2;
  }
  openSleep(p) {
    const S = this.S, r = p.rider;
    const sleep = h => { S.clock.sleepTo(h); r.reserves.sleep(); if (r.horse) r.horse.reserves.sleep && r.horse.reserves.sleep(); this.panel.close(); p.note = 'note.slept'; p.noteVals = { time: S.clock.hhmm }; p.noteT = 3; if (S.autosave) S.autosave('sleep'); };
    this.panel = new Panel(this.game, p.input, { title: T('sleep.title', { time: S.clock.hhmm }), cols: [{ head: T('sleep.until'), rows: [[6, 'sleep.dawn'], [12, 'sleep.noon'], [18, 'sleep.evening']].map(([h, line]) => ({ label: T(line), note: String(h).padStart(2, '0') + ':00', act: () => sleep(h) })) }], foot: [['confirm', 'sleep.go'], ['cancel', 'shop.close']], onClose: () => { this.panel = null; } });
  }
  openLedger(p) {
    const S = this.S, L = S.ledger, r = p.rider, h = r.horse && Math.hypot(r.horse.x - r.x, r.horse.y - r.y) < 30 * M ? r.horse : null;
    const pelts = () => [...(h && h.pelts || []).map(q => ({ q, from: 'horse' })), ...(r.carry && r.carry.pelt ? [{ q: r.carry, from: 'hand' }] : [])];
    const give = n => { if (L.contribute(n)) this.panel.say('ledger.gave', { dollars: n.toFixed(2) }); else this.panel.say('shop.no_money', { dollars: n.toFixed(2) }); if (n >= 5) S.standing.deed('donate5', S.clock.day, Math.floor(n / 5)); this.panel.fill(fill()); };
    const fill = () => {
      const give0 = [[1, 'ledger.give1'], [5, 'ledger.give5'], [L.purse, 'ledger.give_all']].filter(([n]) => n > 0).map(([n, line]) => ({ label: T(line, { dollars: n.toFixed(2) }), note: money(n), off: L.purse < n, act: () => give(n) }));
      const meat = S.satchel.count('rawmeat'), goods = [];
      if (meat) goods.push({ label: T('ledger.meat', { n: meat }), note: money(meat * .5), act: () => { S.satchel.take('rawmeat', meat); L.toTin(meat * .5, 'hunt'); r.reserves.eat('stew'); this.panel.say('ledger.meat_done'); this.panel.fill(fill()); } });
      for (const P of pelts()) { const v = Math.round(peltPrice(FAUNA, P.q.kind, P.q.grade) * .8 * 100) / 100; goods.push({ label: T('item.pelt', { name: T(P.q.name), stars: '★'.repeat(P.q.grade) + '☆'.repeat(3 - P.q.grade) }), note: money(v), act: () => { if (P.from === 'hand') r.carry = null; else h.pelts.splice(h.pelts.indexOf(P.q), 1); L.toTin(v, 'hunt'); this.panel.fill(fill()); } }); }
      const ups = Object.entries(UPGRADES).map(([id, cost]) => ({ label: T('upgrade.' + id), note: this.ups.has(id) ? T('ledger.owned') : money(cost), off: this.ups.has(id) || L.inTin < cost, act: () => { if (this.ups.has(id)) return; if (L.fromTin(cost, 'upgrade')) { this.ups.add(id); this.morning(p); this.panel.say('ledger.bought', { name: T('upgrade.' + id) }); } else this.panel.say('ledger.tin_short'); this.panel.fill(fill()); } }));
      const travel = this.ups.has('tack') ? TRAVEL.map(([id, [x, y]]) => ({ label: T('travel.' + id), note: '1 h', act: () => { this.panel.close(); r.place(x * M, y * M); if (r.horse && !r.riding) r.horse.place((x + 2) * M, (y + 1) * M); S.clock.step(50); p.note = 'note.travelled'; p.noteT = 2.5; } })) : [];
      return { title: T('ledger.title', { tin: money(L.inTin), short: money(L.short) }), cols: [{ head: T('ledger.give', { purse: money(L.purse) }), rows: give0.concat(goods) }, { head: T('ledger.upgrades'), rows: ups.concat(travel) }], foot: [['confirm', 'ledger.act'], ['cancel', 'shop.close']], onClose: () => { this.panel = null; } };
    };
    this.panel = new Panel(this.game, p.input, fill()); p.say = { name: 'npc.sid', line: 'talk.sid_ledger.' + S.standing.band, t: 3.5 };
  }
  step(dt, p) { if (this.panel && !this.panel.step(dt)) this.panel = null; if (p) this.morning(p); for (const r of this.folk) { if (r.startle > 0) { r.startle -= dt; r.act2 = null; if (!r.sit && !r.sitting) r.move = r.startle > 2 ? 'crouch' : 'stand';   /* (a duck at the shot, then up and facing her) */ const j = this.S.players[0] && this.S.players[0].rider; if (j) { const want = Math.atan2(j.y - r.y, j.x - r.x); r.yaw += Math.atan2(Math.sin(want - r.yaw), Math.cos(want - r.yaw)) * Math.min(1, dt * 6); } continue; } if (r.loopAct) { r.act2 = r.loopAct; r.act2T = ((r.act2T || 0) + dt) % 2.4; } } }   /* (a shot nearby: they stop, turn to her) */
  /** the camp's things: the wagon, the fire and its pot, the bedroll, the chopping block and its woodpile, three tents, the
   *  hitching line */
  draw(pen, hour) {
    const P = (s, f) => { const [x, y] = SPOTS[s] || s; const X = x * M, Y = y * M; pen.at(X, Y, height(X, Y)); f(); pen.at(); };
    // the fire: its flames and light by the hour (the wagon, tents, bedroll, block and lines are world/dress.js's)
    { const [fx, fy] = SPOTS.fire, X = fx * M, Y = fy * M, w = this.S.world, h = hour; if (w && (h >= 18 || h < 6.5)) { const fl = Math.sin(this.S.t * 13) * .5 + Math.sin(this.S.t * 7.3) * .5; lightPool.ask({ x: X, y: Y, z: height(X, Y) + 1.2 * M, color: '#ff9a4a', reach: 13 * M, power: 7 + fl * 1.5 }); } }   // (the fire lights the camp after dusk)
    P('fire', () => { const t = this.S.t || 0; for (let i = 0; i < 4; i++) { const a = i * 1.7 + t * 2, f = .7 + Math.sin(t * 11 + i * 2.3) * .2 + Math.sin(t * 17 + i) * .1; pen.cone(Math.cos(a) * 1.2, Math.sin(a) * 1.2, 1.5, Math.cos(a) * .6, Math.sin(a) * .6, 1.5 + 9 * f, 2.2 - i * .3, i % 2 ? '#ffb347' : '#ff7a2a'); } pen.cone(0, 0, 2, 0, 0, 2 + 6 * (.8 + Math.sin(t * 9) * .2), 1.4, '#ffe08a'); });   /* (the flames, alive) */
    P('fire', () => { for (let i = 0; i < 6; i++) { const a = i * 1.05; pen.box(Math.cos(a) * 5, Math.sin(a) * 5, 1, 3, 3, 2, '#6a6058'); } pen.tube(-3, 0, 1, 3, 0, 2, 1.2, '#4a3220').tube(0, -3, 1, 0, 3, 2, 1.2, '#4a3220'); pen.glow(0, 0, 4, hour >= 19 || hour < 6 ? 6 : 4, '#ffb347'); pen.ball(0, 0, 9, 3.2, 3.2, 2.6, '#2a2624'); pen.tube(-6, 0, 0, -6, 0, 14, .6, '#3a3028').tube(6, 0, 0, 6, 0, 14, .6, '#3a3028').tube(-6, 0, 14, 6, 0, 14, .5, '#3a3028'); });

  }
}
