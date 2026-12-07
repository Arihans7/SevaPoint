import test from 'node:test';
import assert from 'node:assert/strict';
import { progressNote, stepIndex } from '../src/lib/progress.js';

test('step position for each status', () => {
  assert.equal(stepIndex('Submitted'), 0);
  assert.equal(stepIndex('Action required'), 1);
  assert.equal(stepIndex('Closed'), 4);
  assert.equal(stepIndex('Rejected'), -1);
  assert.equal(stepIndex('Draft'), -1);
});

test('short line under the small progress bar', () => {
  assert.equal(progressNote('Under review'), 'Step 2 of 5 · Under review · Next: Accepted');
  assert.equal(progressNote('Action required'), 'Step 2 of 5 · Waiting for your reply');
  assert.equal(progressNote('In progress'), 'Step 4 of 5 · In progress · Next: Completed');
  assert.equal(progressNote('Completed'), 'Step 5 of 5 · Completed');
  assert.equal(progressNote('Cancelled'), '');
});
