import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDateTime } from '../src/lib/dates.js';

const now = new Date(2026, 11, 7, 15, 0);
test('today and yesterday read as words', () => {
  assert.equal(formatDateTime(new Date(2026, 11, 7, 10, 15, 42), now), 'Today, 10:15 am');
  assert.equal(formatDateTime(new Date(2026, 11, 6, 18, 5), now), 'Yesterday, 6:05 pm');
});
test('other days: day, short month, year, time without seconds', () => {
  assert.equal(formatDateTime(new Date(2026, 10, 27, 9, 0), now), '27 Nov 2026, 9:00 am');
  assert.equal(formatDateTime(new Date(2026, 11, 12, 0, 30), now), '12 Dec 2026, 12:30 am');
});
test('no date → dash', () => {
  assert.equal(formatDateTime(null, now), '—');
  assert.equal(formatDateTime(new Date('x'), now), '—');
});
