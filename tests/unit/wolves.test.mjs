import { test } from 'node:test';
import assert from 'node:assert/strict';
await import('../../my-3d2dge.js');   // (core.js reads the engine's globals when it loads)
const { planBasin } = await import('../../drover/world/basin.js'); planBasin();
const { Animal } = await import('../../drover/play/wildlife.js');
const M = 16;

// a wolf hunting a rider on the open grass north of the camp (1000, 800): what it does as she gets away
const hunt = metres => {
  const w = new Animal('wolf', 1000 * M, 800 * M, { seed: 7 }); w.state = 'attack';
  const rider = { x: (1000 + metres) * M, y: 800 * M, alive: true, riding: true, horse: { x: (1000 + metres) * M, y: 800 * M } };
  w.step(1 / 60, { riders: [rider], prints: [], carcasses: [], shotNear: () => 1e9, now: 0, hour: 22 });
  return w.state;
};

test('a hunting pack keeps after a rider within 150 m and gives the hunt up beyond', () => {
  assert.equal(hunt(40), 'attack', 'close');
  assert.equal(hunt(120), 'attack', 'still in reach: the hunt goes on');
  assert.equal(hunt(160), 'graze', 'she got away');
});

test('a wolf that is not hunting starts only within 70 m', () => {
  const w = new Animal('wolf', 1000 * M, 800 * M, { seed: 7 });
  const at = metres => ({ x: (1000 + metres) * M, y: 800 * M, alive: true, riding: false });
  w.step(1 / 60, { riders: [at(100)], prints: [], carcasses: [], shotNear: () => 1e9, now: 0, hour: 22 }); assert.notEqual(w.state, 'attack');
  w.step(1 / 60, { riders: [at(60)], prints: [], carcasses: [], shotNear: () => 1e9, now: 0, hour: 22 }); assert.equal(w.state, 'attack');
});
