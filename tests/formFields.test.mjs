import test from 'node:test';
import assert from 'node:assert/strict';
import { answerErrors, answersForSaving, answerText, cleanFields, initialAnswers, sameFields } from '../src/lib/formFields.js';

test('cleanFields tidies questions and refuses broken ones', () => {
  const { fields } = cleanFields([
    { id: 'abc', type: 'text', label: '  Father’s name ', required: true },
    { id: 'abc', type: 'select', label: 'Category', options: ['General', ' OBC ', '', 'General'] },
    { id: '<bad>', type: 'weird', label: 'Note' },
  ]);
  assert.equal(fields[0].label, 'Father’s name');
  assert.notEqual(fields[1].id, 'abc'); // duplicate id replaced
  assert.deepEqual(fields[1].options, ['General', 'OBC']);
  assert.equal(fields[2].type, 'text');
  assert.match(fields[2].id, /^q[a-z0-9]+$/);
  assert.match(cleanFields([{ label: '' }]).error, /Question 1/);
  assert.match(cleanFields([{ type: 'select', label: 'Pick', options: ['Only one'] }]).error, /at least two/);
  assert.match(cleanFields(Array.from({ length: 26 }, () => ({ label: 'x' }))).error, /up to 25/);
});

test('answers are checked by type and required', () => {
  const fields = [
    { id: 'a1', type: 'text', label: 'Name', required: true, options: [] },
    { id: 'a2', type: 'email', label: 'Email', required: false, options: [] },
    { id: 'a3', type: 'mobile', label: 'Mobile', required: false, options: [] },
    { id: 'a4', type: 'select', label: 'Pick', required: true, options: ['A', 'B'] },
    { id: 'a5', type: 'checkbox', label: 'I agree', required: true, options: [] },
    { id: 'a6', type: 'number', label: 'Age', required: false, options: [] },
  ];
  const empty = initialAnswers(fields);
  assert.deepEqual(Object.keys(answerErrors(fields, empty)).sort(), ['a1', 'a4', 'a5']);
  const bad = { ...empty, a1: 'Ravi', a2: 'nope', a3: '12345', a4: 'C', a5: true, a6: 'ten' };
  assert.deepEqual(Object.keys(answerErrors(fields, bad)).sort(), ['a2', 'a3', 'a4', 'a6']);
  const good = { a1: 'Ravi', a2: 'r@x.in', a3: '9876543210', a4: 'B', a5: true, a6: '42' };
  assert.deepEqual(answerErrors(fields, good), {});
  const saved = answersForSaving(fields, good);
  assert.deepEqual(saved[4], { id: 'a5', label: 'I agree', value: true });
  assert.equal(initialAnswers(fields, saved).a4, 'B');
});

test('helpers', () => {
  assert.equal(answerText(true), 'Yes');
  assert.equal(answerText(''), '—');
  assert.equal(sameFields([{ id: 'a' }], [{ id: 'a' }]), true);
});
