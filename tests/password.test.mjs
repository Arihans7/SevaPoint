import test from 'node:test';
import assert from 'node:assert/strict';
import { MIN_PASSWORD, passwordProblem } from '../src/lib/password.js';

test('a password needs at least 8 characters', () => {
  assert.equal(MIN_PASSWORD, 8);
  assert.match(passwordProblem('Ab3$xyz'), /at least 8/);
  assert.equal(passwordProblem('Seva@2026'), null);
  assert.equal(passwordProblem('blue river lamp'), null);
});

test('the most guessed passwords are refused', () => {
  for (const weak of ['12345678', 'password', 'Password1', 'qwerty123', 'aaaaaaaa', '11111111', 'sevapoint', 'abcd1234']) {
    assert.ok(passwordProblem(weak), weak);
  }
});

test('very long passwords are refused (Firebase limit)', () => {
  assert.ok(passwordProblem('x'.repeat(4097)));
});
