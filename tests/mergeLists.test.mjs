import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeNewestFirst } from '../src/lib/mergeLists.js';

const at = (id, day) => ({ id, createdAt: new Date(2026, 11, day) });

test('open items and the newest page are merged once each, newest first', () => {
  const open = [at('a', 1), at('c', 9)];
  const recent = [at('d', 10), at('c', 9), at('b', 8)];
  assert.deepEqual(mergeNewestFirst(open, recent).map(x => x.id), ['d', 'c', 'b', 'a']);
});

test('the newer copy of a duplicate wins (it comes from the live page)', () => {
  const merged = mergeNewestFirst([{ ...at('x', 3), status: 'Submitted' }], [{ ...at('x', 3), status: 'Completed' }]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].status, 'Completed');
});

test('items without a date go last, and empty input is fine', () => {
  assert.deepEqual(mergeNewestFirst([{ id: 'n' }], [at('y', 2)]).map(x => x.id), ['y', 'n']);
  assert.deepEqual(mergeNewestFirst(), []);
});
