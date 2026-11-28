import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Ledger } from '../../drover/sim/ledger.js';

test('the start: $4 in her pocket, $12 in the tin, $200 owed, $188 short', () => {
  const L = new Ledger(); assert.equal(L.purse, 4); assert.equal(L.inTin, 12); assert.equal(L.short, 188);
});
test('money keeps its tag; spent first in, first out; into the tin with its tags', () => {
  const L = new Ledger(); L.earn(8, 'work'); L.earn(5, 'found');
  assert.ok(L.spend(6)); assert.deepEqual(L.pocket.lots, [{ n: 6, tag: 'work' }, { n: 5, tag: 'found' }], 'the gift went first, then $2 of the work');
  assert.ok(L.contribute(8)); assert.deepEqual(L.tin.shares(), { honest: 18, hard: 2, stolen: 0, bought: 0 });
  assert.equal(L.spend(100), false, 'short: nothing spent'); assert.equal(L.purse, 3);
});
test('upgrades come out of the tin; the verdict is the largest share', () => {
  const L = new Ledger(); L.toTin(40, 'robbery'); assert.ok(L.fromTin(15, 'provisions')); assert.equal(L.inTin, 37);
  assert.equal(L.verdict(), 'stolen');
  L.toTin(30, 'hunt'); assert.equal(L.verdict(), 'stolen'); L.toTin(10, 'work'); assert.equal(L.verdict(), 'honest');
});
