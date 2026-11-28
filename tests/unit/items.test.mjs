import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Satchel, buy, priced, peltPrice, carcassPrice } from '../../drover/sim/items.js';
import { SHOPS, entry } from '../../drover/sim/items.js';
import { FAUNA } from '../../drover/sim/fauna.js';

test('the satchel: stacks of 10, 15 with the pouch', () => {
  const s = new Satchel(); assert.equal(s.add('beans', 14), 10); assert.equal(s.count('beans'), 10);
  s.pouch = true; assert.equal(s.add('beans', 14), 5); assert.ok(s.take('beans', 3)); assert.equal(s.count('beans'), 12);
});
test('buying: the price with Standing, money, room; ammunition to its cap; a weapon once', () => {
  const s = new Satchel(), arms = { ammo: { pistol: 40 }, has: new Set(['revolver']) };
  assert.equal(priced(4, .94), 3.76);
  assert.deepEqual(buy('health_tonic', { purse: 2, satchel: s }), { ok: false, why: 'money', cost: 2.5 }, 'design §8: a health tonic $2.50');
  assert.equal(buy('health_tonic', { purse: 10, k: .9, satchel: s }).cost, 2.25);
  assert.ok(buy('ammo_pistol', { purse: 10, satchel: s, arms }).ok); assert.equal(arms.ammo.pistol, 48);
  assert.equal(buy('ammo_pistol', { purse: 10, satchel: s, arms }).why, 'full');
  assert.ok(buy('gun_bow', { purse: 20, satchel: s, arms }).ok); assert.equal(buy('gun_bow', { purse: 20, satchel: s, arms }).why, 'have');
});
test('the butcher: pelts by grade, a carcass with its meat', () => {
  assert.equal(peltPrice(FAUNA, 'pronghorn', 1), 3); assert.equal(peltPrice(FAUNA, 'wolf', 3), 18); assert.equal(carcassPrice(FAUNA, 'pronghorn', 2), 10);   // (design §8: pronghorn $3/7/12, meat $3)
});
test('the counters of design §8: the saloon\'s own price for coffee, services done at the counter', () => {
  const s = new Satchel(); const [coffee] = SHOPS.saloon.filter(e => Array.isArray(e));
  assert.deepEqual(entry(coffee), { id: 'coffee', price: .3 }); assert.deepEqual(entry('beans'), { id: 'beans', price: .75 });
  assert.equal(buy('coffee', { purse: 1, satchel: s, price: .3 }).cost, .3);
  assert.deepEqual(buy('stew', { purse: 1, satchel: s }), { ok: true, cost: .75, service: 'stew' });
  assert.deepEqual(Object.keys(SHOPS), ['store', 'gunsmith', 'butcher', 'livery', 'saloon']);
});
