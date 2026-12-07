import test from 'node:test';
import assert from 'node:assert/strict';
import { marqueeRows } from '../src/lib/marquee.js';

const catalog = [
  { services: [{ name: 'PAN Card application' }, { name: 'Voter ID application' }, { name: 'Hidden one', isVisible: false }] },
  { services: [{ name: 'Income Certificate' }, { name: 'pan card application' }, { name: '  ' }] },
  { services: [{ name: 'Colour printing' }] },
];

test('service names are shared out over the rows, so each row mixes categories', () => {
  assert.deepEqual(marqueeRows(catalog, 2), [
    ['PAN Card application', 'Income Certificate'],
    ['Voter ID application', 'Colour printing'],
  ]);
});

test('hidden services, blank names and repeats (any letter case) are left out', () => {
  const all = marqueeRows(catalog, 1)[0];
  assert.deepEqual(all, ['PAN Card application', 'Voter ID application', 'Income Certificate', 'Colour printing']);
});

test('no catalogue yet → no rows (the section hides itself)', () => {
  assert.deepEqual(marqueeRows(undefined), []);
  assert.deepEqual(marqueeRows([{ services: [] }]), []);
});

test('fewer names than rows → only the rows that have names', () => {
  assert.deepEqual(marqueeRows([{ services: [{ name: 'Photocopying' }] }], 2), [['Photocopying']]);
});
