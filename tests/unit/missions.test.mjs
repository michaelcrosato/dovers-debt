import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chapter, MISSIONS, ending, HOME_NEEDED } from '../../drover/sim/missions.js';

test('objectives move on only when their state holds', () => {
  const C = new Chapter();
  assert.equal(C.objective().line, 'm1.obj.wake');
  assert.deepEqual(C.check(), []);
  C.set('woke'); C.check();
  assert.equal(C.objective().id, 'greet');
  C.set('greet_sid'); C.set('greet_hattie'); C.check();
  assert.deepEqual(C.objective().count, [2, 3]);
});

test('states, not scripts: a step already done is passed at once, and several in one check', () => {
  const C = new Chapter();
  C.set('brushed'); C.set('fed'); C.set('ledger_seen');   // (done before they were asked for)
  C.set('woke'); C.set('greet_sid'); C.set('greet_hattie'); C.set('greet_calder');
  const ev = C.check();
  assert.deepEqual(ev.map(e => e.step).filter(Boolean), ['wake', 'greet', 'tend', 'ledger']);
  assert.equal(C.objective().id, 'corral');
});

test('reaching town early passes the ride, the stranger and the draw (another route never fails a mission)', () => {
  const C = new Chapter({ m: 1, s: 0 });
  C.set('in_town'); C.check();
  assert.equal(C.objective().id, 'marshal');
});

test('the chapter ends after the fifth mission', () => {
  const C = new Chapter({ m: 4, s: 0 });
  C.set('ford_held'); C.set('home_count', HOME_NEEDED - 1); C.check();
  assert.equal(C.objective().id, 'home');
  C.set('home_count', HOME_NEEDED); C.set('choice', 'A');
  const ev = C.check();
  assert.ok(ev.some(e => e.type === 'chapter'));
  assert.equal(C.over, true);
  assert.equal(C.objective(), null);
});

test('the deadline: day 3 at 18:30, only while the Notch is not taken', () => {
  const C = new Chapter({ m: 3, s: 1 });
  assert.equal(C.late(3, 18.4), false);
  assert.equal(C.late(3, 18.5), true);
  assert.equal(C.late(4, 2), true);
  const D = new Chapter({ m: 4, s: 0, done: ['m1', 'm2', 'm3', 'm4'] });
  assert.equal(D.late(3, 20), false);
});

test('state round-trips', () => {
  const C = new Chapter({ m: 2, s: 1, flags: { meat_asked: true } });
  const D = new Chapter(C.state());
  assert.deepEqual(D.state(), C.state());
});

test('every mission has objectives and every objective a test', () => {
  assert.equal(MISSIONS.length, 5);
  for (const M of MISSIONS) { assert.ok(M.steps.length >= 4); for (const s of M.steps) assert.equal(typeof s.test, 'function'); }
});

test('ending A: the reward goes in and usually is the largest share; paid in full', () => {
  const E = ending({ choice: 'A', band: 'mid', shares: { honest: 60, hard: 10, stolen: 0, bought: 0 }, tin: 70 });
  assert.equal(E.total, 170); assert.equal(E.largest, 'bought'); assert.equal(E.paid, 'sold'); assert.equal(E.heads, 2);
  assert.equal(E.lines[0][0], 'end.a.open'); assert.equal(E.title, 'end.a.title');
  const F = ending({ choice: 'A', band: 'high', shares: { honest: 150, hard: 0, stolen: 0, bought: 0 }, tin: 150 });
  assert.equal(F.paid, 'full'); assert.equal(F.heads, 0); assert.equal(F.largest, 'honest');
});

test('ending B: no reward; the short tin is made up with horses at $25 a head, as many as are home', () => {
  const E = ending({ choice: 'B', band: 'low', shares: { honest: 30, hard: 0, stolen: 120, bought: 0 }, tin: 150 });
  assert.equal(E.largest, 'stolen'); assert.equal(E.heads, 2); assert.equal(E.paid, 'sold');
  assert.ok(E.lines.some(l => l[0] === 'end.b.band.low'));
  const G = ending({ choice: 'B', band: 'mid', shares: { honest: 12, hard: 0, stolen: 0, bought: 0 }, tin: 12, home: 6 });
  assert.equal(G.heads, 6); assert.equal(G.paid, 'short');
});

test('the Notch taken without meeting Hattie at the Sentinel still moves the mission on', () => {
  const C = new Chapter({ m: 3, s: 0 });
  C.set('notch_taken'); C.set('gate_open'); C.check();
  assert.equal(C.objective().id, 'tom');
});
