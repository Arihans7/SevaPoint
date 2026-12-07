import test from 'node:test';
import assert from 'node:assert/strict';
import { friendlyError } from '../src/services/helpers.js';

test('Firestore daily limit (resource-exhausted) gets a plain message, not "Quota exceeded."', () => {
  const message = friendlyError({ code: 'resource-exhausted', message: 'Quota exceeded.' });
  assert.notEqual(message, 'Quota exceeded.');
  assert.match(message, /try again/i);
});

test('the same error with the firestore/ prefix is treated the same way', () => {
  assert.equal(friendlyError({ code: 'firestore/resource-exhausted' }), friendlyError({ code: 'resource-exhausted' }));
});
