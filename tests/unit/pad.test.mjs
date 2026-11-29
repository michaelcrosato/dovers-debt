import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightOf, triggerOf, PAD } from '../../drover/sim/pad.js';

test('the light bar says how Jo is: hurt and near death first, then the law, then Hush, else the outfit\'s ochre', () => {
  assert.equal(lightOf(null), null);
  assert.equal(lightOf({ hp: 1 }), PAD.ochre);
  assert.equal(lightOf({ hp: 1, hush: true }), PAD.hush);
  assert.equal(lightOf({ hp: 1, hush: true, wanted: true }), PAD.wanted);
  assert.equal(lightOf({ hp: .4, wanted: true }), PAD.hurt);
  assert.deepEqual([lightOf({ hp: .1 }, 0), lightOf({ hp: .1 }, .4)], PAD.dying);   // (near death it pulses)
});
test('R2 pushes back only while she aims a gun or the bow, each its own way', () => {
  assert.equal(triggerOf({ aiming: false, weapon: 'revolver' }), null);
  assert.equal(triggerOf({ aiming: true, weapon: 'fists' }), null);
  assert.ok(triggerOf({ aiming: true, weapon: 'revolver' }).weapon);
  assert.ok(triggerOf({ aiming: true, weapon: 'shotgun' }).weapon[2] > triggerOf({ aiming: true, weapon: 'revolver' }).weapon[2]);
  assert.ok(triggerOf({ aiming: true, weapon: 'bow' }).resist);
});
