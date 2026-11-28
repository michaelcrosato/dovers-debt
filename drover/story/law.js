// The law in play (S8): a crime by Jo in a region needs a witness who saw it (40 m, in their sight, a clear line; the
// victim always knows); the witness runs to report it with a "!" over them and 12 s on the clock, and Jo can stop them
// (catch them and talk them down, or hold them at gunpoint within 10 m for a second; killing them is murder). Reported,
// the region is wanted (sim/law.js): two lawmen ride out from the marshal's office; for the lesser crimes they call
// "hands up" within 30 m and only shoot if she shoots, for murder they shoot. Out of the 250 m zone and unseen 30 s,
// she has lost them. Pay the bounty at the marshal's door, or surrender to them (the bounty paid, the night in the
// cell skipped: the clock jumps to 07:00). The bandana: reported, but no bounty on her name.
import { M, T } from '../core.js';
import { Law, regionOf, CRIMES, REPORT_S, SIGHT } from '../sim/law.js';
import { byId, STREET } from '../world/town.js';
import { Rider } from '../play/rider.js';
import { Gunman } from '../play/ai.js';
export class StoryLaw {
  constructor(S) { this.S = S; this.L = new Law(); this.reports = []; this.lawmen = []; this.calledAt = 0; }
  get world() { return this.S.world; }
  /** a crime by rider `by` against `victim` (or none): find a witness, and they go to report it (loud: a gunshot, heard
   *  by anyone within sight whichever way they face) */
  crime(kind, by, victim, loud = false) {
    const S = this.S, jo = S.players[0] && S.players[0].rider; if (by !== jo) return null;
    const at = [by.x / M, by.y / M], region = regionOf(at[0], at[1]); if (!region || !CRIMES[kind]) return null;
    if (kind === 'murder' || kind === 'lawman') this.L.harden(region);
    let best = null, bd = SIGHT * M;
    for (const t of S.town.out) {
      const q = t.r; if (!q.alive || q.tied || t.fight > 0) continue;
      const d = Math.hypot(q.x - by.x, q.y - by.y); if (d > bd) continue;
      const facing = Math.cos(Math.atan2(by.y - q.y, by.x - q.x) - q.yaw) > .3, isVictim = q === victim;
      if (!isVictim && !facing && !loud && d > 6 * M) continue;   // (behind them, unheard)
      if (!isVictim && !this.world.clear(q.x, q.y, q.z + 24, by.x, by.y, by.z + 22)) continue;
      best = t; bd = d;
    }
    if (!best) return null;   // (nobody saw it)
    if (this.reports.some(r => r.t0 === best)) return best;
    const goal = byId.marshal.door; best.flee = REPORT_S + 1; best.fleeFrom = { x: by.x * 2 - goal[0] * M, y: by.y * 2 - goal[1] * M };   // (running toward the marshal's office)
    this.reports.push({ t0: best, kind, region, at, masked: !!by.masked, t: REPORT_S, held: 0 });
    return best;
  }
  /** the run to report, the search, the lawmen: ctx { dt, jo, purse, clock } */
  step(dt, ctx) {
    const S = this.S, jo = ctx.jo, w = this.world;
    for (const R of this.reports) {
      const q = R.t0.r;
      if (!q.alive) { R.done = true; continue; }
      // held at gunpoint: Jo aiming a drawn gun at them within 10 m for a second stops them
      const P0 = S.players[0], d = Math.hypot(q.x - jo.x, q.y - jo.y), onThem = P0 && (P0.ctl.focusP === q || (P0.aimHit && P0.aimHit.who === q)), aimed = jo.drawn && jo.ads && d < 10 * M && onThem;   // (the reticle on them: what the view's centre falls on)
      R.held = aimed ? R.held + dt : 0; if (aimed) { q.surrender = 1; R.t0.flee = 0; }
      if (R.held >= 1 || R.calmed) { R.done = true; R.stopped = true; q.surrender = 0; R.t0.flee = 3; continue; }
      R.t -= dt; if (R.t <= 0) { R.done = true; this.L.report(R.kind, R.region, R.at, R.masked); R.reported = true; }
    }
    this.reports = this.reports.filter(R => !R.done);
    // wanted where she is: the lawmen ride out, search, call for her hands or shoot
    const region = regionOf(jo.x / M, jo.y / M) || Object.keys(this.L.wanted)[0], W = region && this.L.wanted[region];
    if (W && this.lawmen.length === 0) this.ride(region);
    if (!W && this.lawmen.length) { for (const g of this.lawmen) g.r.remove(w); S.gunmen = S.gunmen.filter(g => !this.lawmen.includes(g)); this.lawmen = []; }
    if (W) {
      let seen = false, near = Infinity;
      for (const g of this.lawmen) { const r = g.r; if (!r.alive) continue; const d = Math.hypot(r.x - jo.x, r.y - jo.y); near = Math.min(near, d);
        if (d < 70 * M && w.clear(r.x, r.y, r.z + 30, jo.x, jo.y, jo.z + 22)) seen = true; }
      // they ride for her while one of them sees her, else to where she was last seen (the search: lose them by leaving it)
      const last = { x: W.at[0] * M, y: W.at[1] * M };
      for (const g of this.lawmen) { if (!g.r.alive) continue;
        if (W.level === 'shoot') { if (g.state !== 'combat') { g.state = 'combat'; g.wake('seen', seen ? jo : last); } }
        else if (g.state !== 'combat') { g.state = 'arrest'; g.arrestOf = seen ? jo : last; } }
      this.lawNear = near < 30 * M; this.level = W.level;
      if (this.lawNear && W.level === 'stop' && S.t - this.calledAt > 8) { this.calledAt = S.t; const p = S.players[0]; p.say = { name: 'npc.lawman', line: 'talk.hands_up', t: 3 }; }
      const res = this.L.search(region, dt, seen, jo.x / M, jo.y / M); if (res === 'lost') { const p = S.players[0]; p.note = 'note.lost_law'; p.noteT = 3; }
    } else { this.lawNear = false; this.level = null; }
  }
  /** two lawmen ride out from the marshal's office (or in from the region's edge) */
  ride(region) {
    const S = this.S, w = this.world, at = region === 'town' ? [byId.marshal.door[0], STREET.y - 4] : [1500, 636];   // (in the street outside the office)
    for (let k = 0; k < 2; k++) {
      const jo = S.players[0].rider, x0 = (at[0] + k * 3) * M, y0 = (at[1] + 4) * M;
      const r = new Rider({ id: 'law' + k + '-' + Math.round(S.t), kind: 'npc', x: x0, y: y0, yaw: Math.atan2(jo.y - y0, jo.x - x0), look: k ? 'hand' : 'marshal', mounted: true, coat: k ? 'gray' : 'bay' });
      r.name = k ? 'npc.deputy' : 'npc.lawman'; r.lawman = true;
      const g = new Gunman(r, { weapon: k ? 'repeater' : 'revolver', state: 'alert', seed: 90 + k, skill: .65, rnd: S.rnd, giveUp: .2 });
      g.r.team = 'law'; g.arrestStop = 10 + k * 4; r.spawn(w); S.gunmen.push(g); this.lawmen.push(g);
    }
  }
  /** she gave herself up: the bounty paid as far as her purse goes, the night in the cell, out at seven */
  surrender(jo) {
    const S = this.S, region = regionOf(jo.x / M, jo.y / M) || Object.keys(this.L.wanted)[0];
    const paid = this.L.surrender(region, S.purse); if (paid) S.ledger.spend(paid, 'bounty');
    S.clock.setNext(7); S.standing.deed('surrender', S.clock.day);
    const d = byId.marshal.door; jo.surrender = 0; if (jo.riding) jo.dismount(this.world); jo.place(d[0] * M, (d[1] + 2) * M);
    for (const g of this.lawmen) g.r.remove(this.world); S.gunmen = S.gunmen.filter(g => !this.lawmen.includes(g)); this.lawmen = [];
    return paid;
  }
  /** the marshal's door: pay what's on her name here */
  payHere(jo) {
    const S = this.S, d = byId.marshal.door, b = this.L.bounty.town || 0;
    if (!b || Math.hypot(jo.x - d[0] * M, jo.y - d[1] * M) > 3 * M || S.clock.hour < 7 || S.clock.hour >= 19) return null;   // (the post counter keeps 07–19, design §8)
    return { verb: 'payBounty', line: 'prompt.pay_bounty', vals: { dollars: b }, p: 15, region: 'town' };   // (at the counter paying comes before hands up)
  }
  /** draw a "!" over each witness on the way to report */
  draw(pen) { for (const R of this.reports) { const q = R.t0.r; if (!q.alive) continue; pen.at(q.x, q.y, q.z + 34).box(0, 0, 3, 1.2, 1.2, 4.4, '#ff3a2a').box(0, 0, -1.2, 1.2, 1.2, 1.2, '#ff3a2a'); pen.glow(0, 0, 1, 2.6, '#ff6a4a'); pen.at(); } }
  /** the radar's marks: the search zone's centre while wanted */
  zone() { const k = Object.keys(this.L.wanted)[0]; return k ? this.L.wanted[k] : null; }
}
