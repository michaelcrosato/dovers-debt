import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAUNA, gradeOf, PRINT_LIFE } from '../../drover/sim/fauna.js';
import { peltPrice, carcassPrice } from '../../drover/sim/items.js';

test('the pelt grade: quality + fit + hit, held to 1..3 stars (design S9)', () => {
  assert.equal(gradeOf('pronghorn', 3, 'repeater', 'chest'), 3, 'the right weapon, a heart shot: the animal\'s own quality');
  assert.equal(gradeOf('pronghorn', 3, 'bow', 'head'), 3);
  assert.equal(gradeOf('pronghorn', 3, 'revolver', 'chest'), 2, 'the wrong weapon: a star less');
  assert.equal(gradeOf('pronghorn', 3, 'repeater', 'limb'), 2, 'a poor hit: a star less');
  assert.equal(gradeOf('rabbit', 3, 'shotgun', 'chest'), 1, 'a shotgun on small game: the wrong weapon and two more');
  assert.equal(gradeOf('wolf', 1, 'revolver', 'limb'), 1, 'never under one star');
});
test('the species: five kinds of wildlife with the birds; prints last three game minutes', () => {
  assert.deepEqual(Object.keys(FAUNA), ['pronghorn', 'rabbit', 'coyote', 'wolf']);
  for (const F of Object.values(FAUNA)) { assert.equal(F.pelt.length, 3); assert.ok(F.pelt[0] < F.pelt[1] && F.pelt[1] < F.pelt[2]); assert.equal(F.speed.length, 5); }
  assert.equal(PRINT_LIFE, 180);
});
test('the butcher: pelts by grade ($1–$18), a whole carcass is its pelt and its meat', () => {
  assert.equal(peltPrice(FAUNA, 'rabbit', 1), 1); assert.equal(peltPrice(FAUNA, 'wolf', 3), 18);
  assert.equal(carcassPrice(FAUNA, 'pronghorn', 2), FAUNA.pronghorn.pelt[1] + FAUNA.pronghorn.meat);
});
