import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Law, regionOf, LOSE_S, ZONE } from '../../drover/sim/law.js';

test('regions', () => { assert.equal(regionOf(1240, 1040), 'town'); assert.equal(regionOf(1640, 430), 'rim'); assert.equal(regionOf(300, 1800), null); });
test('a reported crime: wanted in the region and a bounty, none on a masked rider', () => {
  const L = new Law(); L.report('assault', 'town', [1240, 1040], false);
  assert.ok(L.isWanted('town')); assert.equal(L.bounty.town, 5); assert.equal(L.wanted.town.level, 'stop');
  L.report('robbery', 'town', [1240, 1040], true); assert.equal(L.bounty.town, 5, 'masked: no bounty'); assert.ok(L.isWanted('town'));
  L.report('murder', 'town', [1240, 1040], false); assert.equal(L.wanted.town.level, 'shoot'); assert.equal(L.bounty.town, 55);
});
test('the search is lost by leaving the zone and staying unseen 30 s; seen, it starts again', () => {
  const L = new Law(); L.report('theft', 'town', [1240, 1040], false);
  for (let t = 0; t < LOSE_S - 1; t++) assert.equal(L.search('town', 1, false, 1240 + ZONE + 10, 1040), 'searching');
  assert.equal(L.search('town', 1, true, 1240 + ZONE + 10, 1040), 'seen');
  let last; for (let t = 0; t <= LOSE_S + 2; t++) last = L.search('town', 1, false, 1240 + 2 * ZONE + 20, 1040); assert.equal(last, null, 'lost: no longer wanted'); assert.ok(!L.isWanted('town'));
  assert.equal(L.bounty.town, 10, 'the bounty stays on her name');
});
test('paying needs the whole bounty; surrender takes what she has', () => {
  const L = new Law(); L.report('robbery', 'town', [0, 0], false); assert.equal(L.pay('town', 20), 0); assert.equal(L.pay('town', 50), 40); assert.ok(!L.isWanted('town'));
  L.report('robbery', 'town', [0, 0], false); assert.equal(L.surrender('town', 12), 12); assert.equal(L.bounty.town, 0);
});
