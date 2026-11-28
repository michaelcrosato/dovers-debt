// The jobs of S13 (notes/design.md): the bounty on Cyrus Pell, a horse thief holed up at Pike's Windmill ($40 brought
// in alive: tied, carried on Juniper and handed to the marshal; $20 for his body), taken from the poster at the
// marshal's door; and the robbery of Strand's line camp: its strongbox ($120, `robbery`), three company guards, always
// Standing −3; a guard who saw it rides to Tallow Springs and the region is wanted, with a $40 bounty on her name
// unless she was masked.
import { M } from '../core.js';
import { Rider } from '../play/rider.js';
import { Gunman } from '../play/ai.js';
import { PLACES, height } from '../world/basin.js';
import { byId } from '../world/town.js';
import { CRIMES } from '../sim/law.js';

const LINE = PLACES.linecamp.at, MILL = PLACES.windmill.at, BOX = [LINE[0], LINE[1] - 6.6];   // (the strongbox on the porch, by the shack's door)
export class Jobs {
  constructor(S, game) { Object.assign(this, { S, game, bounty: null, cyrus: null, guards: [], robbed: false, report: null, delivered: null }); }
  get marshalDoor() { return byId.marshal.door; }
  spawnCyrus() {
    const S = this.S, r = new Rider({ id: 'cyrus', kind: 'npc', x: (MILL[0] + 2) * M, y: (MILL[1] - 9) * M, yaw: Math.PI, look: 'rustler', mounted: false }); r.horse = null; r.name = 'npc.cyrus'; r.bountyMan = true;
    const g = new Gunman(r, { weapon: 'repeater', state: 'patrol', seed: 41, skill: .6, rnd: S.rnd, giveUp: 1, brave: .4 }); r.spawn(S.world); S.gunmen.push(g); this.cyrus = g;   // (a sly one: badly hurt, he gives up rather than run)
  }
  spawnGuards() {
    const S = this.S;
    for (const [k, [dm, dn, post]] of [[-6, -12, false], [9, 6, false], [11, 9, true]].entries()) {
      const r = new Rider({ id: 'guard' + k, kind: 'npc', x: (LINE[0] + dm) * M, y: (LINE[1] + dn) * M, yaw: Math.PI / 2, look: 'hand', mounted: false }); r.horse = null; r.name = 'npc.guard'; r.company = true;
      const g = new Gunman(r, { weapon: k === 2 ? 'repeater' : 'revolver', state: 'patrol', seed: 51 + k, skill: .55, rnd: S.rnd, giveUp: .3, post, peaceful: true });   /* (they warn her off; they fight when the box is broken or one of them is shot) */ g.r.team = 'company'; r.spawn(S.world); S.gunmen.push(g); this.guards.push(g);
    }
  }
  /** the interactions: the poster, the delivery at the marshal's door, the strongbox */
  extras(p) {
    const S = this.S, r = p.rider, out = [], d = this.marshalDoor, atDoor = Math.hypot(r.x - d[0] * M, r.y - d[1] * M) < 3.2 * M, h = r.horse;
    const open = S.clock.hour >= 7 && S.clock.hour < 19;
    if (atDoor && open && !this.bounty) out.push({ verb: 'takeBounty', line: 'job.prompt.take_bounty', p: 52 });   /* (after mounting: beside her horse at the door, the key gets her up) */
    if (atDoor && open && this.bounty && this.cyrus) {
      const c = this.cyrus.r, brought = (h && h.load === c && Math.hypot(h.x - r.x, h.y - r.y) < 30 * M) || r.carry === c;
      if (brought) out.push(c.alive ? { verb: 'deliverAlive', line: 'job.prompt.deliver_alive', p: 15 } : { verb: 'deliverDead', line: 'job.prompt.deliver_dead', p: 15 });
    }
    if (!this.robbed && !r.riding && Math.hypot(r.x - BOX[0] * M, r.y - BOX[1] * M) < 2.4 * M) out.push({ verb: 'strongbox', line: 'job.prompt.strongbox', hold: 2, p: 14 });
    return out;
  }
  act(p, it) {
    const S = this.S, r = p.rider, day = S.clock.day;
    if (it.verb === 'takeBounty') { this.bounty = { taken: day }; p.note = 'note.bounty_taken'; p.noteT = 3.5; p.waypoint = [MILL[0] * M, MILL[1] * M]; return; }
    if (it.verb === 'deliverAlive' || it.verb === 'deliverDead') {
      const c = this.cyrus.r, h = r.horse, alive = it.verb === 'deliverAlive';
      if (h && h.load === c) h.load = null; if (r.carry === c) r.carry = null; c.carried = null; c.remove(S.world); S.gunmen = S.gunmen.filter(g => g !== this.cyrus);
      S.ledger.earn(alive ? 40 : 20, alive ? 'bounty' : 'bounty_dead'); if (alive) S.standing.deed('spareSurrendered', day);
      p.say = { name: 'npc.ida', line: alive ? 'job.marshal.alive' : 'job.marshal.dead', vals: { dollars: alive ? 40 : 20 }, t: 3.6 }; this.delivered = alive ? 'alive' : 'dead'; this.bounty.done = true; this.cyrus = null; return;
    }
    if (it.verb === 'strongbox') {
      this.robbed = true; S.ledger.earn(120, 'robbery'); S.standing.deed('robLineCamp', day); p.note = 'note.strongbox'; p.noteVals = { dollars: 120 }; p.noteT = 3.5;
      // the guards who see it: they fight, and one rides for the marshal
      const seen = this.guards.filter(g => g.r.alive && !g.r.tied && Math.hypot(g.r.x - r.x, g.r.y - r.y) < 60 * M);   // (a strongbox broken open is heard across the yard)
      for (const g of this.guards) if (g.r.alive) g.wake('provoke', r);
      if (seen.length) this.report = { t: 20, masked: !!r.masked, at: [r.x / M, r.y / M] };
    }
  }
  step(dt, ctx) {
    const S = this.S, jo = ctx.jo, near = (at, d) => Math.hypot(jo.x / M - at[0], jo.y / M - at[1]) < d;
    if (this.bounty && !this.bounty.done && !this.cyrus && near(MILL, 320)) this.spawnCyrus();
    if (!this.guards.length && near(LINE, 320)) this.spawnGuards();
    // the guards warn her off the yard
    for (const g of this.guards) if (g.r.alive && g.state === 'patrol' && Math.hypot(g.r.x - jo.x, g.r.y - jo.y) < 14 * M && !this.warned) { this.warned = true; S.players[0].say = { name: 'npc.guard', line: 'job.guard.warn', t: 3.2 }; }
    // a guard reached town: wanted, and the bounty unless she was masked
    if (this.report && (this.report.t -= dt) <= 0) { const R = this.report; this.report = null; if (this.guards.some(g => g.r.alive)) S.law.L.report('robbery', 'town', R.at, R.masked); }
    // the guards (and Cyrus) away from her: taken out of the world far off, put back when she returns
    if (this.guards.length && !near(LINE, 420) && this.guards.every(g => g.state !== 'combat')) { for (const g of this.guards) g.r.remove(S.world); S.gunmen = S.gunmen.filter(g => !this.guards.includes(g)); this.guards = []; this.warned = false; }
  }
  state() { return { bounty: this.bounty, robbed: this.robbed, delivered: this.delivered }; }
  load(s) { if (s) { this.bounty = s.bounty; this.robbed = !!s.robbed; this.delivered = s.delivered || null; } }
  remove(world) { const S = this.S; for (const g of this.guards.concat(this.cyrus ? [this.cyrus] : [])) g.r.remove(world); S.gunmen = S.gunmen.filter(g => !this.guards.includes(g) && g !== this.cyrus); this.guards = []; this.cyrus = null; }
}
export { BOX, LINE, MILL, CRIMES };
