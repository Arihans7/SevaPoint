import test from 'node:test';
import assert from 'node:assert/strict';
import { fieldErrors } from '../src/lib/formErrors.js';

const field = (name, validity, title = '') => ({ name, title, validity: { valid: false, ...validity } });
test('each invalid field gets one plain message', () => {
  const errors = fieldErrors([
    field('fullName', { valueMissing: true }),
    field('mobile', { patternMismatch: true }, '10-digit mobile number'),
    field('pincode', { tooShort: true }),
    { name: 'city', validity: { valid: true } },
  ]);
  assert.deepEqual(errors, { fullName: 'Please fill this in.', mobile: 'Enter a 10-digit mobile number.', pincode: 'This looks too short. Please check it.' });
});
test('valid form → no errors', () => {
  assert.deepEqual(fieldErrors([{ name: 'a', validity: { valid: true } }]), {});
});
