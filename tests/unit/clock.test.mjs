import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Clock, HOUR, DAY, phaseOf, rainSpell } from '../../drover/sim/clock.js';

test('a day lasts 20 minutes of game time and the hours run on', () => {
  assert.equal(DAY, 1200);
  const c = new Clock({ hour: 8 }); assert.equal(c.day, 1); assert.equal(c.hhmm, '08:00');
  c.step(DAY); assert.equal(c.day, 2); assert.equal(Math.round(c.hour), 8);
  c.step(HOUR * 4.5); assert.equal(c.hhmm, '12:30');
});
test('the phases fall at their hours', () => {
  assert.deepEqual([3, 5.5, 9, 17.5, 19.2, 21].map(phaseOf), ['night', 'dawn', 'day', 'golden', 'dusk', 'night']);
});
test('daylight: none at night, full near noon', () => {
  const c = new Clock({ hour: 2 }); assert.equal(c.light, 0);
  c.sleepTo(12.75); assert.ok(c.light > .99);
});
test('sleep jumps on to the chosen hour, at least an hour away', () => {
  const c = new Clock({ hour: 22, day: 1 }); assert.equal(c.sleepTo(6), 8); assert.equal(c.day, 2); assert.equal(c.hhmm, '06:00');
  assert.equal(c.sleepTo(6.5), 24.5, 'half an hour on is too soon: the next day');
});
test('rain: about a third of days have one spell, easing in and out; the same seed gives the same weather', () => {
  let wet = 0; for (let d = 1; d <= 200; d++) if (rainSpell(7, d)) wet++;
  assert.ok(wet > 50 && wet < 90, `wet days ${wet}`);
  let d = 1; while (!rainSpell(7, d)) d++;
  const s = rainSpell(7, d), c = new Clock({ seed: 7, day: d, hour: s.from - .25 }); assert.equal(c.rain, 0);
  c.step(HOUR * .5); assert.ok(c.rain > .4 && c.rain < .6);
  c.step(HOUR * .5); assert.equal(c.rain, 1);
  assert.deepEqual(rainSpell(7, d), s);
});
