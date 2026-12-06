import test from 'node:test';
import assert from 'node:assert/strict';
import { bellEnquiries } from '../src/lib/enquiryBell.js';

// watchEnquiries gives newest first
const list = [
  { id: 'r1', status: 'Replied' },
  { id: 'n1', status: 'New' },
  { id: 'c1', status: 'Closed' },
  { id: 'n2', status: 'New' },
  { id: 'r2', status: 'Replied' },
];

test('new enquiries come first, then replied ones, each newest first', () => {
  assert.deepEqual(bellEnquiries(list).map(item => item.id), ['n1', 'n2', 'r1', 'r2']);
});

test('closed enquiries are left out of the bell', () => {
  assert.ok(!bellEnquiries(list).some(item => item.status === 'Closed'));
});

test('the bell shows at most the given number', () => {
  assert.deepEqual(bellEnquiries(list, 3).map(item => item.id), ['n1', 'n2', 'r1']);
});

test('still loading (null) gives an empty list', () => {
  assert.deepEqual(bellEnquiries(null), []);
});
