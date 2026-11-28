import { test } from 'node:test';
import assert from 'node:assert/strict';
await import('../../my-3d2dge.js');   // (core.js reads the engine's globals when it loads)
const { interaction } = await import('../../drover/play/interact.js');
const M = 16;

// Jo on foot at the camp fire with Juniper 2 m east of her: the stew is the fire's verb (a place's own), mounting the horse's
const at = (yaw, o = {}) => {
  const horse = { x: 2 * M, y: 0, name: 'Juniper', load: null, deadHorse: false, downT: 0 };
  const r = { x: 0, y: 0, yaw, riding: false, carry: null, leading: null, horse, ...o };
  return interaction(r, { bodies: o.bodies || [], extra: [{ verb: 'stew', line: 'prompt.stew', p: 37 }] });
};

test('beside the horse at a spot: facing her the key mounts, facing away it does the spot\'s verb', () => {
  assert.equal(at(0).verb, 'mount', 'facing Juniper');
  assert.equal(at(.6).verb, 'mount', 'Juniper 34° off her head');
  assert.equal(at(Math.PI).verb, 'stew', 'her back to Juniper, facing the fire');
  assert.equal(at(Math.PI / 2).verb, 'stew', 'Juniper to her side');
});

test('against the horse (under 1.2 m) the key mounts whichever way she faces', () => {
  const horse = { x: .8 * M, y: 0, name: 'Juniper', load: null, deadHorse: false, downT: 0 };
  const r = { x: 0, y: 0, yaw: Math.PI, riding: false, carry: null, leading: null, horse };
  assert.equal(interaction(r, { bodies: [], extra: [{ verb: 'stew', line: 'prompt.stew', p: 37 }] }).verb, 'mount');
});

test('a body\'s verbs keep their place: facing the horse, a surrendered man beside her is still tied first', () => {
  const man = { x: 0, y: 1.5 * M, alive: true, surrendered: true, tied: false, kind: 'npc' };
  assert.equal(at(0, { bodies: [man] }).verb, 'tie');
});

test('without the horse near, the spot\'s verb as before', () => {
  const r = { x: 0, y: 0, yaw: 0, riding: false, carry: null, leading: null, horse: { x: 40 * M, y: 0, load: null, downT: 0 } };
  assert.equal(interaction(r, { bodies: [], extra: [{ verb: 'stew', line: 'prompt.stew', p: 37 }] }).verb, 'stew');
});

test('Juniper and the fire both ahead: the one she faces more squarely takes the key', () => {
  const horse = { x: 2 * M, y: 0, name: 'Juniper', load: null, deadHorse: false, downT: 0 };
  const stew = { verb: 'stew', line: 'prompt.stew', p: 37, at: [2 * M, 1.5 * M] };   // (the fire 37° to her right of Juniper)
  const r = yaw => ({ x: 0, y: 0, yaw, riding: false, carry: null, leading: null, horse });
  assert.equal(interaction(r(0), { bodies: [], extra: [stew] }).verb, 'mount', 'facing Juniper');
  assert.equal(interaction(r(Math.atan2(1.5, 2)), { bodies: [], extra: [stew] }).verb, 'stew', 'facing the fire, Juniper 37° off');
  assert.equal(interaction(r(.2), { bodies: [], extra: [stew] }).verb, 'mount', 'between, nearer Juniper');
});
