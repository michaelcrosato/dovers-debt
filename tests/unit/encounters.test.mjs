import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Director, KINDS, OUTCOMES, ROLL_S, NO_GO } from '../../drover/sim/encounters.js';

const road = { riding: true, roadM: 10, m: 900, n: 600, day: 1, busy: false };
test('the director rolls once per 90 s of riding near a road', () => {
  const D = new Director(3); let started = 0;
  for (let t = 0; t < ROLL_S - 1; t += 1) assert.equal(D.step(1, road), null, 'no roll before 90 s');
  for (let i = 0; i < 200; i++) if (D.step(ROLL_S, { ...road, day: 1 + Math.floor(i / 6) })) started++;
  assert.equal(D.rolls, 200, 'one roll per 90 s of riding');
  assert.ok(started > 200 * .15 && started < 200 * .35, `about a quarter start (${started} of 200)`);
});
test('no roll off the road, on foot, or near the five places', () => {
  const D = new Director(5);
  for (let i = 0; i < 50; i++) { assert.equal(D.step(ROLL_S, { ...road, roadM: 80 }), null); assert.equal(D.step(ROLL_S, { ...road, riding: false }), null); }
  for (const [m, n] of Object.values(NO_GO)) for (let i = 0; i < 20; i++) assert.equal(D.step(ROLL_S, { ...road, m: m + 50, n }), null);
  assert.equal(D.rolls, 0);
});
test('each kind once a day; the next day they come again', () => {
  const D = new Director(9), seen = [];
  for (let i = 0; i < 400; i++) { const k = D.step(ROLL_S, road); if (k) seen.push(k); }
  assert.deepEqual(seen.slice().sort(), KINDS.slice().sort(), 'all six on day 1, none twice');
  const k2 = []; for (let i = 0; i < 400; i++) { const k = D.step(ROLL_S, { ...road, day: 2 }); if (k) k2.push(k); }
  assert.equal(k2.length, 6);
});
test('every kind has three ways out', () => { for (const k of KINDS) assert.equal(Object.keys(OUTCOMES[k]).length, 3, k); });
