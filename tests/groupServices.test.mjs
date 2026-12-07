import test from 'node:test';
import assert from 'node:assert/strict';
import { groupServices } from '../src/lib/groupServices.js';

const govt = { id: 'g', title: 'Government' };
const id = { id: 'i', title: 'Identity' };
const catalog = [govt, id];

test('services are grouped under their category, in catalogue order', () => {
  const list = [{ name: 'PAN', category: id }, { name: 'Forms', category: govt }, { name: 'Voter', category: id }];
  assert.deepEqual(groupServices(list, catalog).map(g => [g.category.title, g.services.map(s => s.name)]), [
    ['Government', ['Forms']],
    ['Identity', ['PAN', 'Voter']],
  ]);
});

test('categories with no matching service are left out', () => {
  assert.deepEqual(groupServices([{ name: 'PAN', category: id }], catalog).map(g => g.category.id), ['i']);
  assert.deepEqual(groupServices([], catalog), []);
});
