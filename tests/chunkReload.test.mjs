import test from 'node:test';
import assert from 'node:assert/strict';
import { isChunkLoadError, reloadOnceForChunkError } from '../src/lib/chunkReload.js';

const memoryStorage = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

test('recognises failed dynamic imports from Chrome, Safari and Firefox', () => {
  assert.equal(isChunkLoadError('Failed to fetch dynamically imported module: https://x/assets/a.js'), true);
  assert.equal(isChunkLoadError('Importing a module script failed.'), true);
  assert.equal(isChunkLoadError('error loading dynamically imported module'), true);
  assert.equal(isChunkLoadError('Cannot read properties of undefined'), false);
  assert.equal(isChunkLoadError(undefined), false);
});

test('reloads only once per session, so a broken release cannot loop', () => {
  const storage = memoryStorage(); let reloads = 0;
  assert.equal(reloadOnceForChunkError(storage, () => reloads++), true);
  assert.equal(reloadOnceForChunkError(storage, () => reloads++), false);
  assert.equal(reloads, 1);
});

test('without session storage it does not reload (no way to stop a loop)', () => {
  let reloads = 0;
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(reloadOnceForChunkError(broken, () => reloads++), false);
  assert.equal(reloads, 0);
});
