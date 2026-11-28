// Shops, the satchel and work (S11) in play: a shop opens at its door while it is open (one screen: buy on the left,
// sell on the right, prices × Standing's factor); the satchel opens on its key (eat, drink a tonic, oil the guns, tie
// on the bandana); the butcher buys meat, pelts (on the horse or carried) and whole carcasses; Martha Hollis pays $2 a
// crate to bring four from the depot to the store, once a day; meat cooks at a fire (with an herb: +5 to a core).
import { M, T } from '../core.js';
import { Panel } from '../ui/panel.js';
import { ITEMS, SHOPS, BUYS, Satchel, buy, priced, peltPrice, carcassPrice, entry } from '../sim/items.js';
import { FAUNA } from '../sim/fauna.js';
import { FOODS, TONICS } from '../sim/reserves.js';
import { byId, isOpen } from '../world/town.js';
import { plants } from '../world/plants.js';
const SHOP_OF = { store: 'npc.martha', gunsmith: 'npc.tomas', butcher: 'npc.ade', livery: 'npc.wade', saloon: 'npc.nell' };
const money = n => '$' + n.toFixed(2);
export class Trade {
  constructor(S, game) { this.S = S; this.game = game; this.panel = null; this.crates = null; this.cratesDay = 0; this.picked = {}; }
  /** the interactions at doors: a shop (open or closed), Martha's work, a crate to deliver */
  extras(p) {
    const r = p.rider, S = this.S, h = S.clock.hour, out = [];
    for (const id of Object.keys(SHOPS)) {
      const b = byId[id], d = Math.hypot(r.x - b.door[0] * M, r.y - b.door[1] * M); if (d > 2.8 * M || r.riding) continue;
      if (isOpen(b, h)) out.push({ verb: 'shop', shop: id, line: 'prompt.shop', vals: { name: T(b.line) }, p: 36, at: [b.door[0] * M, b.door[1] * M] });   // (at: where it is; facing Juniper more squarely, the key mounts: play/interact.js)
      else out.push({ verb: 'closed', line: 'prompt.closed', vals: { name: T(b.line), hour: String(b.open[0]).padStart(2, '0') + ':00' }, p: 60 });   // (a note: anything to do here comes first)
    }
    // the crates: pick one up at the depot, put it down at the store
    if (this.crates && !r.riding) {
      const dep = byId.depot.door, st = byId.store.door;
      if (!r.carry && this.crates.left > 0 && Math.hypot(r.x - dep[0] * M, r.y - dep[1] * M) < 3 * M) out.push({ verb: 'crate', line: 'prompt.crate', p: 34, at: [dep[0] * M, dep[1] * M] });
      if (r.carry && r.carry.crate && Math.hypot(r.x - st[0] * M, r.y - st[1] * M) < 3 * M) out.push({ verb: 'deliver', line: 'prompt.deliver', p: 33 });
    }
    // a wild herb within reach, not picked today (S11: herbs are picked, not bought)
    if (!r.riding) { const day = S.clock.day; for (const pl of plants()) if ((this.picked[pl.id] || 0) !== day && Math.hypot(r.x - pl.m * M, r.y - pl.n * M) < 1.7 * M) { out.push({ verb: 'pick', plant: pl, line: 'prompt.pick', vals: { name: T('item.' + pl.kind) }, p: 41, at: [pl.m * M, pl.n * M] }); break; } }
    // a fire: cook raw meat (the camp's fire; the scene passes where fires are)
    if ((S.satchel.count('rawmeat') > 0) && this.nearFire && this.nearFire(r)) out.push({ verb: 'cook', line: 'prompt.cook', p: 38 });
    return out;
  }
  /** an interaction chosen at a door (from extras) */
  act(p, it) {
    const S = this.S, r = p.rider;
    if (it.verb === 'shop') return this.openShop(p, it.shop);
    if (it.verb === 'work') { this.crates = { left: 4, paid: 0 }; this.cratesDay = S.clock.day; p.say = { name: 'npc.martha', line: 'talk.martha_work', t: 3.5 }; return; }
    if (it.verb === 'crate') { this.crates.left--; r.carry = { crate: true }; return; }
    if (it.verb === 'deliver') { r.carry = null; this.crates.paid++; S.ledger.earn(2, 'work'); p.note = 'note.crate_paid'; p.noteVals = { done: this.crates.paid }; p.noteT = 2.5; if (this.crates.paid >= 4) { this.crates = null; p.say = { name: 'npc.martha', line: 'talk.martha_thanks', t: 3 }; } return; }
    if (it.verb === 'cook') return this.cook(p);
    if (it.verb === 'pick') { const pl = it.plant; if (!S.satchel.add(pl.kind, 1)) { p.note = 'note.satchel_full'; p.noteT = 2; return; } this.picked[pl.id] = S.clock.day; r.act2 = 'pick'; r.act2T = 0; r.yaw = Math.atan2(pl.n * M - r.y, pl.m * M - r.x); p.note = 'note.picked'; p.noteVals = { name: T('item.' + pl.kind) }; p.noteT = 2.2; return; }
  }
  /** cook the raw meat at a fire, seasoned with an herb if she has one (sage +5 health core, mint +5 wind core) */
  cook(p) {
    const S = this.S, n = S.satchel.count('rawmeat'); let made = 0;
    for (let i = 0; i < n; i++) { const herb = S.satchel.count('sage') ? 'sage' : S.satchel.count('mint') ? 'mint' : null, out = herb ? herb + '_meat' : 'meat'; if (!S.satchel.add(out, 1)) break; S.satchel.take('rawmeat', 1); if (herb) S.satchel.take(herb, 1); made++; }
    p.note = 'note.cooked'; p.noteVals = { n: made }; p.noteT = 2.5; p.rider.act2 = 'use'; p.rider.act2T = 0;
  }
  /** what Jo can sell to a shop: satchel goods it buys, and at the butcher the pelts and carcasses she has with her */
  sellables(p, shop) {
    const S = this.S, r = p.rider, k = S.standing.priceK, rows = [], buys = BUYS[shop] || [];
    for (const { id, n } of S.satchel.list()) if (buys.includes(id)) { const v = ITEMS[id].sell; rows.push({ label: T('item.' + id) + ' ×' + n, note: money(priced(v, 2 - k)), act: () => { if (S.satchel.take(id, 1)) this.earn(p, priced(v, 2 - k), 'hunt'); } }); }
    if (buys.includes('pelt')) {
      const h = r.horse && Math.hypot(r.horse.x - r.x, r.horse.y - r.y) < 30 * M ? r.horse : null;
      const pelts = [...(h && h.pelts || []).map((q, i) => ({ q, from: 'horse', i })), ...(r.carry && r.carry.pelt ? [{ q: r.carry, from: 'hand' }] : [])];
      for (const P of pelts) { const v = priced(peltPrice(FAUNA, P.q.kind, P.q.grade), 2 - k); rows.push({ label: T('item.pelt', { name: T(P.q.name), stars: '★'.repeat(P.q.grade) + '☆'.repeat(3 - P.q.grade) }), note: money(v), act: () => { if (P.from === 'hand') r.carry = null; else h.pelts.splice(h.pelts.indexOf(P.q), 1); this.earn(p, v, 'hunt'); } }); }
      const car = [...(h && h.load && h.load.carcass ? [{ q: h.load, from: 'horse' }] : []), ...(r.carry && r.carry.carcass ? [{ q: r.carry, from: 'hand' }] : [])];
      for (const C of car) { const v = priced(carcassPrice(FAUNA, C.q.kind, C.q.grade || 1), 2 - k); rows.push({ label: T('item.carcass', { name: T(C.q.name) }), note: money(v), act: () => { if (C.from === 'hand') r.carry = null; else h.load = null; C.q.carried = null; C.q.sold = true; C.q.skinned = true; this.earn(p, v, 'hunt'); } }); }
    }
    return rows;
  }
  earn(p, v, tag) { const S = this.S; S.ledger.earn(v, tag); if (S.chapter && tag === 'hunt') S.chapter.sold('butcher', 'meat'); this.panel && this.panel.say('shop.sold', { dollars: v.toFixed(2) }); }
  openShop(p, shop) {
    const S = this.S, game = this.game, k = S.standing.priceK, b = byId[shop];
    const fill = () => ({
      title: T('shop.title', { name: T(b.line), purse: money(S.purse) }),
      cols: [
        { head: T('shop.buy'), rows: (shop === 'store' && S.clock.hour < 17 && !this.crates && this.cratesDay !== S.clock.day ? [{ label: T('prompt.work', { name: T('npc.martha') }), note: '$8', act: () => { this.act(p, { verb: 'work' }); this.panel.close(); } }] : []).concat(SHOPS[shop].map(e => { const { id, price } = entry(e), c = priced(price, k); return { label: T('item.' + id), note: c ? money(c) : T('shop.free'), off: S.purse < c, act: () => {
          const res = buy(id, { purse: S.purse, k, satchel: S.satchel, arms: p.arms, price });
          if (res.ok && res.service) { const said = this.service(p, id); if (said === 'room') return; if (said) { if (res.cost) S.ledger.spend(res.cost, 'spent'); this.panel.say(said, { name: p.rider.horse ? p.rider.horse.name : '' }); } else this.panel.say('shop.cannot'); }
          else if (res.ok) { S.ledger.spend(res.cost, 'spent'); this.panel.say('shop.bought', { name: T('item.' + id) }); } else this.panel.say('shop.no_' + res.why, { dollars: (res.cost || 0).toFixed(2) });
          this.panel.fill(fill()); } }; })) },
        { head: T('shop.sell'), rows: this.sellables(p, shop).map(rw => ({ ...rw, act: () => { rw.act(); this.panel.fill(fill()); } })) }
      ],
      foot: [['confirm', 'shop.act'], ['cancel', 'shop.close']], onClose: () => { this.panel = null; }
    });
    this.panel = new Panel(game, p.input, fill()); p.say = { name: SHOP_OF[shop], line: 'talk.shop_' + shop, t: 3 };
  }
  /** a service at the counter (design §8): the gunsmith cleans the guns, the saloon serves stew or lets a room (a night's
   *  sleep there), the livery brushes Juniper; returns the line said, 'room' (the shop gives way to the sleep sheet), or null */
  service(p, id) {
    const S = this.S, r = p.rider, h = r.horse && Math.hypot(r.horse.x - r.x, r.horse.y - r.y) < 30 * M ? r.horse : null;
    if (id === 'clean') { p.arms.oil(); return 'shop.cleaned'; }
    if (id === 'stew') { r.reserves.eat('stew'); r.act2 = 'eat'; r.act2T = 0; return 'shop.stew'; }
    if (id === 'brush') { if (!h) return null; h.bond.care('brush', S.clock.hour); return 'shop.brushed'; }
    if (id === 'room') { const cost = priced(ITEMS.room.price, S.standing.priceK); this.panel.close(); S.ledger.spend(cost, 'spent'); S.camp.openSleep(p); return 'room'; }
    return null;
  }
  /** the satchel: use what's in it */
  openSatchel(p) {
    const S = this.S, r = p.rider;
    const use = id => {
      const it = ITEMS[id]; if (!it) return;
      if (it.kind === 'food' && FOODS[id] && S.satchel.take(id, 1)) { r.reserves.eat(id); return 'satchel.ate'; }
      if (it.kind === 'horse' && r.horse && Math.hypot(r.horse.x - r.x, r.horse.y - r.y) < 4 * M && S.satchel.take(id, 1)) { r.horse.reserves.eat ? r.horse.reserves.eat('oats') : 0; r.horse.reserves.core.health = Math.min(100, r.horse.reserves.core.health + 20); r.horse.reserves.core.wind = Math.min(100, r.horse.reserves.core.wind + 25); return 'satchel.fed'; }
      if (it.kind === 'tonic') { const k = TONICS[id]; if (k === 'horse') { if (r.horse && S.satchel.take(id, 1)) { r.horse.reserves.tonic('health'); r.horse.reserves.tonic('wind'); return 'satchel.tonic'; } return null; } if (S.satchel.take(id, 1)) { r.reserves.tonic(k); return 'satchel.tonic'; } }
      if (id === 'gun_oil' && S.satchel.take(id, 1)) { p.arms.oil(); return 'satchel.oiled'; }
      if (id === 'bandana') { r.masked = !r.masked; return r.masked ? 'satchel.masked' : 'satchel.unmasked'; }
      return null;
    };
    const fill = () => ({
      title: T('satchel.title', { purse: money(S.purse) }), satchel: true,
      cols: [{ head: T('satchel.carry', { cap: S.satchel.pouch ? 15 : 10 }), rows: S.satchel.list().map(({ id, n }) => ({ label: T('item.' + id), note: '×' + n, off: !['food', 'tonic', 'tool', 'wear', 'horse'].includes(ITEMS[id].kind), act: () => { const m = use(id); if (m) { this.panel.say(m, { name: T('item.' + id) }); r.act2 = m === 'satchel.ate' ? 'eat' : 'use'; r.act2T = 0; } else this.panel.say('satchel.cannot'); this.panel.fill(fill()); } })) }],
      foot: [['confirm', 'satchel.use'], ['cancel', 'shop.close']], onClose: () => { this.panel = null; }
    });
    this.panel = new Panel(this.game, p.input, fill());
  }
  step(dt) { if (this.panel && !this.panel.step(dt)) this.panel = null; }
}
export { Satchel };
