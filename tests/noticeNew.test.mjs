import test from 'node:test';
import assert from 'node:assert/strict';
import { isNewNotice, newestFirst } from '../src/lib/noticeNew.js';

const now = new Date(2026, 11, 6, 12);
test('added in the last 7 days → new', () => {
  assert.equal(isNewNotice({ createdAt: new Date(2026, 11, 1) }, now), true);
  assert.equal(isNewNotice({ createdAt: new Date(2026, 10, 25) }, now), false);
});
test('no createdAt → falls back to the show-from date', () => {
  assert.equal(isNewNotice({ startDate: '2026-12-04' }, now), true);
  assert.equal(isNewNotice({ startDate: '2026-11-01' }, now), false);
  assert.equal(isNewNotice({}, now), false);
});
test('new notices move to the top, others keep their order', () => {
  const list = [{ id: 'a' }, { id: 'b', createdAt: new Date(2026, 11, 5) }, { id: 'c' }];
  assert.deepEqual(newestFirst(list, now).map(n => n.id), ['b', 'a', 'c']);
});
