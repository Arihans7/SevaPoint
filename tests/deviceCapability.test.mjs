// 3D only on devices that can take it (Review Focus 3): never on data saver, reduced motion,
// low memory, few cores or no WebGL. Unknown memory/cores count as 4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canUse3D } from '../src/lib/deviceCapability.js';

const good = { saveData: false, reducedMotion: false, deviceMemory: 8, hardwareConcurrency: 8, hasWebGL: true };

test('capable device → true', () => assert.equal(canUse3D(good), true));
test('unknown memory and cores (Safari, Firefox) → true', () => assert.equal(canUse3D({ ...good, deviceMemory: undefined, hardwareConcurrency: undefined }), true));
test('data saver → false', () => assert.equal(canUse3D({ ...good, saveData: true }), false));
test('reduced motion → false', () => assert.equal(canUse3D({ ...good, reducedMotion: true }), false));
test('2 GB memory → false', () => assert.equal(canUse3D({ ...good, deviceMemory: 2 }), false));
test('2 cores → false', () => assert.equal(canUse3D({ ...good, hardwareConcurrency: 2 }), false));
test('no WebGL → false', () => assert.equal(canUse3D({ ...good, hasWebGL: false }), false));
test('missing input → false', () => assert.equal(canUse3D(), false));
