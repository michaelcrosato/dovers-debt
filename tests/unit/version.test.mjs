import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
await import('../../my-3d2dge.js');   // (core.js reads the engine's globals when it loads)
const { VERSION } = await import('../../drover/core.js');

test('the title shows the game\'s own version, the one package.json holds (not the engine\'s)', () => {
  const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  assert.equal(VERSION, pkg.version);
  assert.notEqual(VERSION, globalThis.My3D2dge.version);
});
