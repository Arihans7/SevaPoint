import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSearchKeys, matchesSearch, MAX_SEARCH_KEYS, mobileDigits, searchKeyFor, searchKeysStale } from '../src/lib/searchKeys.js';

const rahul = { fullName: 'Rahul Kumar Sharma', email: 'Rahul.S@Gmail.com', mobile: '+91 98765-43210' };

test('mobile digits keep the last 10', () => {
  assert.equal(mobileDigits('+91 98765-43210'), '9876543210');
  assert.equal(mobileDigits('09876543210'), '9876543210');
  assert.equal(mobileDigits(''), '');
});

test('keys hold name prefixes, email and mobile prefixes', () => {
  const keys = buildSearchKeys(rahul);
  for (const key of ['ra', 'rahul', 'sha', 'sharma', 'ku', 'rahul.s@gmail.com', 'rahul.s', '9876', '9876543210']) assert.ok(keys.includes(key), key);
  assert.ok(!keys.includes('r'));
  assert.ok(keys.length <= MAX_SEARCH_KEYS);
});

test('a very long name stays under the cap', () => {
  const keys = buildSearchKeys({ fullName: 'Abcdefghijklmnopqrstuvwxyz '.repeat(10), email: 'x@y.in', mobile: '9876543210' });
  assert.ok(keys.length <= MAX_SEARCH_KEYS);
});

test('the query key comes from what staff typed', () => {
  assert.equal(searchKeyFor('98765'), '98765');
  assert.equal(searchKeyFor('+91 98765 43210'), '9876543210');
  assert.equal(searchKeyFor('987'), '');
  assert.equal(searchKeyFor('Rahul.S@gmail.com'), 'rahul.s@gmail.com');
  assert.equal(searchKeyFor('ra sharma'), 'sharma');
  assert.equal(searchKeyFor('r'), '');
});

test('results are kept only when everything typed matches', () => {
  assert.equal(matchesSearch(rahul, 'sharma rah'), true);
  assert.equal(matchesSearch(rahul, 'sharma priya'), false);
  assert.equal(matchesSearch(rahul, '98765'), true);
  assert.equal(matchesSearch(rahul, '+91 9876543210'), true);
  assert.equal(matchesSearch(rahul, '12345'), false);
  assert.equal(matchesSearch(rahul, 'rahul.s@gmail.com'), true);
});

test('stale when missing or when name/mobile changed', () => {
  assert.equal(searchKeysStale(rahul), true);
  const saved = { ...rahul, searchKeys: buildSearchKeys(rahul) };
  assert.equal(searchKeysStale(saved), false);
  assert.equal(searchKeysStale({ ...saved, mobile: '9123456789' }), true);
});
