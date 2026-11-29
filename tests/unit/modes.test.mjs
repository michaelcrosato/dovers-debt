import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bountyPay, bountyScore, mailScore, showdownKill, leaderOf, standingsOf, posseWon, roundOf } from '../../drover/sim/modes.js';

test('Bounty Board pays alive ×1.5 and fines subtract', () => {
  assert.equal(bountyPay(20, true), 30); assert.equal(bountyPay(20, false), 20);
  assert.equal(bountyScore({ bounties: [{ price: 20, alive: true }, { price: 40, alive: false }], pelts: [7, 3], fines: 5 }), 30 + 40 + 10 - 5);
});
test('Mail Run score is never negative and orders by posts first', () => {
  assert.equal(mailScore(0, 0), 0); assert.equal(mailScore(0, -3), 0); assert.equal(mailScore(3, .5), 3499);
  assert.ok(mailScore(4, 0) > mailScore(3, .999)); assert.equal(mailScore(2, 7), 2999);
});
test('Showdown: kills raise bounty, the leader is worth double, standings by bounty', () => {
  let b = { 0: 0, 1: 0, 2: 0 };
  b = showdownKill(b, 0, 1); assert.deepEqual(b, { 0: 10, 1: 0, 2: 0 }); assert.equal(leaderOf(b), 0);
  b = showdownKill(b, 2, 0); assert.equal(b[2], 20 + 5); assert.equal(b[0], 5);   // (the leader: $20 and half his bounty)
  assert.deepEqual(standingsOf(b, [0, 1, 2]), [[2], [0], [1]]);
  assert.deepEqual(standingsOf({ 0: 5, 1: 5, 3: 1 }, [0, 1, 3]), [[0, 1], [3]]);
});
test('Posse is won at 8 horses home and lost at 5 gone', () => {
  assert.equal(posseWon(8, 0), true); assert.equal(posseWon(3, 5), false); assert.equal(posseWon(7, 4), null);
});

test('Showdown bounties grow linearly: a hundred kills of the leader stay within $10–20 a kill of new money', () => {
  let b = { 0: 0, 1: 0 }; for (let i = 0; i < 100; i++) b = showdownKill(b, i % 2, (i + 1) % 2);
  const total = b[0] + b[1]; assert.ok(total <= 100 * 20, 'total ' + total);
});

test('a session round plays the mode the welcome from the hub names', () => {
  assert.equal(roundOf({ mode: 'parallel', play: null }), 'bounty');
  assert.equal(roundOf({ mode: 'ghost', play: null }), 'mail');
  assert.equal(roundOf({ mode: 'moments', play: null, moment: 'quick-draw' }), 'moment');
  assert.equal(roundOf({ mode: 'shared-world', play: 'co-op' }), 'posse');
  assert.equal(roundOf({ mode: 'shared-world', play: 'versus' }), 'showdown');
  assert.equal(roundOf({ mode: 'shared-world', play: null }), 'posse');   // (a welcome naming no play: the co-op world)
});
