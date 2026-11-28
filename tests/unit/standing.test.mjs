import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Standing } from '../../drover/sim/standing.js';

test('greetings: one a person a day, halving, under +0.4 a day however many', () => {
  const s = new Standing();
  assert.equal(s.greet('martha', 1), .2); assert.equal(s.greet('martha', 1), 0);
  for (let i = 0; i < 30; i++) s.greet('p' + i, 1);
  assert.ok(s.v <= .4 && s.v > .39, `a day of greetings ${s.v}`);   // (0.4 is the limit, never passed)
  assert.ok(s.greet('martha', 2) > .19, 'a new day: Martha counts again');
});
test('deeds move it, daily rules hold, it stays within −8…+8', () => {
  const s = new Standing();
  assert.equal(s.deed('helpStranger', 1), 1); assert.equal(s.deed('firewood', 1), .25); assert.equal(s.deed('firewood', 1), 0);
  for (let i = 0; i < 10; i++) s.deed('donate5', 1); assert.equal(s.v, 1 + .25 + 1, 'donations capped at +1 a day');
  for (let i = 0; i < 10; i++) s.deed('killLawman', 1); assert.equal(s.v, -8);
});
test('paying a bounty gives nothing; prices follow Standing within ±12 %', () => {
  const s = new Standing(); s.deed('assault', 1); const v = s.v; s.deed('payBounty', 1); assert.equal(s.v, v);
  assert.equal(new Standing(0).priceK, 1); assert.equal(new Standing(8).priceK, .88); assert.equal(new Standing(-8).priceK, 1.12); assert.equal(new Standing(3).priceK, .94);
});
test('bands', () => { assert.equal(new Standing(-3).band, 'low'); assert.equal(new Standing(0).band, 'mid'); assert.equal(new Standing(3.5).band, 'high'); });
