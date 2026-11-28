// Items, the satchel and the shops (S11), pure, at design §8's prices. The satchel holds stacks of 10 of each kind (15
// with the pouch from the mercantile); food and tonics feed the Reserves (sim/reserves.js), gun oil restores the guns, the bandana masks Jo,
// herbs (picked, sold to the Mercantile) season meat cooked at a fire (sage +5 health core, mint +5 wind core). Five
// counters sell on one screen (buy on the left, sell on the right) at their prices × Standing's factor (±12 %); the butcher buys meat, pelts by grade and
// whole carcasses. Ammunition goes straight to the guns' pouches (Arms.ammo), up to their caps.
export const ITEMS = {
  beans: { kind: 'food', price: .75 }, jerky: { kind: 'food', price: .4 }, coffee: { kind: 'food', price: .5 }, apple: { kind: 'food', price: .2 }, oats: { kind: 'horse', price: .5 },
  rawmeat: { kind: 'meat', price: 0, sell: 1 }, meat: { kind: 'food', price: 0 }, sage_meat: { kind: 'food', price: 0 }, mint_meat: { kind: 'food', price: 0 },
  health_tonic: { kind: 'tonic', price: 2.5 }, wind_tonic: { kind: 'tonic', price: 1.5 }, nerve_tonic: { kind: 'tonic', price: 3 }, horse_tonic: { kind: 'tonic', price: 3 },
  gun_oil: { kind: 'tool', price: 1 }, bandana: { kind: 'wear', price: 1, stack: 1 }, sage: { kind: 'herb', price: 0, sell: .25 }, mint: { kind: 'herb', price: 0, sell: .25 },
  pouch: { kind: 'upgrade', price: 8, stack: 1 },
  // ammunition, by the box (into Arms.ammo)
  ammo_pistol: { kind: 'ammo', price: 1, ammo: 'pistol', n: 12 }, ammo_rifle: { kind: 'ammo', price: 1.5, ammo: 'rifle', n: 12 }, ammo_shells: { kind: 'ammo', price: 1.2, ammo: 'shells', n: 6 }, ammo_arrows: { kind: 'ammo', price: .75, ammo: 'arrows', n: 6 },
  // weapons (into Arms.has)
  gun_repeater: { kind: 'weapon', price: 30, weapon: 'repeater', stack: 1 }, gun_shotgun: { kind: 'weapon', price: 34, weapon: 'shotgun', stack: 1 }, gun_bow: { kind: 'weapon', price: 8, weapon: 'bow', stack: 1 },
  // services, done at the counter (story/trade.js): the gunsmith cleans the guns, the saloon's stew and room, the livery's brush
  clean: { kind: 'service', price: 1 }, stew: { kind: 'service', price: .75 }, room: { kind: 'service', price: 1 }, brush: { kind: 'service', price: 0 }
};
export const AMMO_CAP = { pistol: 48, rifle: 36, shells: 24, arrows: 24 };
/** what each counter sells (design §8): an id at its own price, or [id, price] where the counter asks another */
export const SHOPS = {
  store: ['beans', 'jerky', 'coffee', 'apple', 'oats', 'health_tonic', 'wind_tonic', 'nerve_tonic', 'gun_oil', 'bandana', 'pouch'],
  gunsmith: ['ammo_pistol', 'ammo_rifle', 'ammo_shells', 'ammo_arrows', 'gun_repeater', 'gun_shotgun', 'gun_bow', 'clean'],
  butcher: [],
  livery: ['brush', ['oats', .5], 'horse_tonic'],
  saloon: ['stew', ['coffee', .3], 'room']
};
/** a counter's entry: { id, price } */
export const entry = e => Array.isArray(e) ? { id: e[0], price: e[1] } : { id: e, price: ITEMS[e].price };
/** what each counter buys: the butcher meat, pelts and carcasses; the Mercantile herbs */
export const BUYS = { butcher: ['rawmeat', 'pelt', 'carcass'], store: ['sage', 'mint'], gunsmith: [], livery: [], saloon: [] };
/** the butcher's price for a pelt (by species and grade, from FAUNA's table) or a whole carcass (the pelt and its meat) */
export function peltPrice(fauna, kind, grade) { return fauna[kind].pelt[Math.max(0, Math.min(2, grade - 1))]; }
export function carcassPrice(fauna, kind, grade) { return peltPrice(fauna, kind, grade) + fauna[kind].meat; }
/** a price with Standing's factor, to the cent */
export const priced = (p, k) => Math.round(p * k * 100) / 100;
export class Satchel {
  constructor(o = {}) { this.n = Object.assign({}, o.n || {}); this.pouch = !!o.pouch; }
  cap(id) { return ITEMS[id] && ITEMS[id].stack ? ITEMS[id].stack : this.pouch ? 15 : 10; }
  count(id) { return this.n[id] || 0; }
  /** add n (as many as fit): returns how many went in */
  add(id, n = 1) { const room = Math.max(0, this.cap(id) - this.count(id)), k = Math.min(room, n); if (k > 0) this.n[id] = this.count(id) + k; return k; }
  take(id, n = 1) { if (this.count(id) < n) return false; this.n[id] -= n; if (!this.n[id]) delete this.n[id]; return true; }
  list() { return Object.keys(this.n).filter(k => this.n[k] > 0).map(id => ({ id, n: this.n[id], item: ITEMS[id] })); }
  state() { return { n: { ...this.n }, pouch: this.pouch }; }
}
/** buy item `id` with a purse: { ok, cost, why } (the satchel, the arms for ammunition and weapons) */
export function buy(id, { purse, k = 1, satchel, arms, price }) {
  const it = ITEMS[id]; if (!it) return { ok: false, why: 'none' };
  const cost = priced(price ?? it.price, k); if (purse < cost) return { ok: false, why: 'money', cost };
  if (it.kind === 'service') return { ok: true, cost, service: id };   // (done by the counter: story/trade.js)
  if (it.kind === 'ammo') { if (!arms) return { ok: false, why: 'none' }; const have = arms.ammo[it.ammo] || 0; if (have >= AMMO_CAP[it.ammo]) return { ok: false, why: 'full' }; arms.ammo[it.ammo] = Math.min(AMMO_CAP[it.ammo], have + it.n); return { ok: true, cost }; }
  if (it.kind === 'weapon') { if (!arms || arms.has.has(it.weapon)) return { ok: false, why: 'have' }; arms.has.add(it.weapon); return { ok: true, cost }; }
  if (it.kind === 'upgrade') { if (satchel.pouch) return { ok: false, why: 'have' }; satchel.pouch = true; return { ok: true, cost }; }
  if (!satchel.add(id, 1)) return { ok: false, why: 'full' };
  return { ok: true, cost };
}
