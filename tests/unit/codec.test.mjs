import { test } from 'node:test';
import assert from 'node:assert/strict';
import { packRider, unpackRider, packSnapshot, unpackSnapshot, packMe, unpackMe, packGhost, unpackGhost, KIND } from '../../drover/sim/codec.js';

const rider = (id, x, y) => ({ id, x, y, z: 300, yaw: 1.234, gait: 3, speed: 112, hp: 80, alive: true });
test('a rider survives the wire within a quarter metre', () => {
  const r = rider(2, 17123.6, 9001.2), u = unpackRider(packRider(r));
  assert.equal(u.id, 2); assert.ok(Math.abs(u.x - r.x) <= 2); assert.ok(Math.abs(u.y - r.y) <= 2); assert.ok(Math.abs(u.yaw - r.yaw) < .006);
  assert.equal(u.gait, 3); assert.equal(u.speed, 112); assert.equal(u.alive, true);
});
test('a snapshot with 4 riders and 60 entities stays under 1,100 bytes and rotates the rest', () => {
  const riders = [0, 1, 2, 3].map(i => rider(i, 1000 * i, 500));
  const ents = Array.from({ length: 60 }, (_, i) => ({ id: 100 + i, kind: KIND.raider, x: 20000 + i * 97, y: 18000 - i * 53, z: 400, yaw: i / 10, state: i % 3 }));
  const seen = new Set();
  for (let k = 0; k < 8; k++) {
    const { msg, bytes, sent } = packSnapshot({ seq: k, ms: 1234, riders, ents, scores: [[0, 10], [1, 25]], focus: riders, offset: k * 20 }, 1050);
    const text = JSON.stringify(msg);
    assert.ok(text.length < 1100, 'bytes ' + text.length); assert.equal(text.length, bytes);
    assert.ok(sent > 10);
    for (const e of unpackSnapshot(JSON.parse(text)).ents) seen.add(e.id);
  }
  assert.equal(seen.size, 60, 'every entity heard within 8 snapshots');
});
test('rider message and ghost round-trip; ids and numbers only', () => {
  const m = packMe(rider(1, 100, 200), [[7, 12, 1, 40]]), u = unpackMe(JSON.parse(JSON.stringify(m)));
  assert.equal(u.rider.id, 1); assert.deepEqual(u.claims, [[7, 12, 1, 40]]);
  const g = packGhost({ x: 500, y: 600, z: 70, yaw: -2, gait: 4, phase: 3.25 }, 2), ug = unpackGhost(JSON.parse(JSON.stringify(g)));
  assert.equal(ug.area, 2); assert.equal(ug.gait, 4); assert.equal(ug.speed, 200); assert.ok(JSON.stringify(g).length < 120);
  for (const v of JSON.stringify([m, g]).match(/"[^"]*"/g)) assert.ok(/^"(t|m|r|h|x|g|a|p|yaw|gait|anim)"$/.test(v), 'only keys as text: ' + v);
});
