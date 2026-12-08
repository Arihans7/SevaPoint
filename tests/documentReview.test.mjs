import test from 'node:test';
import assert from 'node:assert/strict';
import { currentDocuments, rejectedMessage, rejectionSteps } from '../src/lib/documentReview.js';

test('rejecting a file asks the customer, through allowed status moves only', () => {
  assert.deepEqual(rejectionSteps('Submitted'), ['Under review', 'Action required']);
  assert.deepEqual(rejectionSteps('Under review'), ['Action required']);
  assert.deepEqual(rejectionSteps('Action required'), ['Action required']);
  assert.deepEqual(rejectionSteps('In progress'), []);
  assert.deepEqual(rejectionSteps('Completed'), []);
});

test('the message lists every rejected file with its reason', () => {
  const list = [
    { docType: 'Aadhaar card', status: 'Rejected', reviewNote: 'Not readable / blurry' },
    { docType: 'Photo', status: 'Accepted' },
    { name: 'pan.pdf', status: 'Rejected' },
  ];
  assert.equal(rejectedMessage(list), 'Please upload a new copy of: Aadhaar card (Not readable / blurry); pan.pdf. Open this request, press “Replace” next to each one, then send your reply.');
  assert.equal(rejectedMessage([{ status: 'Accepted' }]), '');
});

test('replaced copies are history, not current files', () => {
  assert.deepEqual(currentDocuments([{ id: 1, status: 'Replaced' }, { id: 2, status: 'Uploaded' }]).map(f => f.id), [2]);
});
