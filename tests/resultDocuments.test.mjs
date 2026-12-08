import test from 'node:test';
import assert from 'node:assert/strict';
import { canAddResult, splitDocuments } from '../src/lib/resultDocuments.js';

test('result files are kept apart from the customer’s own files', () => {
  const list = [{ id: 'a', kind: 'customer' }, { id: 'b', kind: 'result' }, { id: 'c' }];
  const { submitted, results } = splitDocuments(list);
  assert.deepEqual(submitted.map(f => f.id), ['a', 'c']);
  assert.deepEqual(results.map(f => f.id), ['b']);
  assert.deepEqual(splitDocuments(), { submitted: [], results: [] });
});

test('staff can add a result only once the work has started', () => {
  for (const s of ['Accepted for processing', 'In progress', 'Completed', 'Closed']) assert.equal(canAddResult(s), true, s);
  for (const s of ['Draft', 'Submitted', 'Under review', 'Action required', 'Rejected', 'Cancelled']) assert.equal(canAddResult(s), false, s);
});
