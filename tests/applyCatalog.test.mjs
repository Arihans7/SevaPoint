import test from 'node:test';
import assert from 'node:assert/strict';
import { applyCatalog } from '../src/lib/applyCatalog.js';

const catalog = [
  { id: 'id', title: 'Identity & ID Services', services: [
    { id: 'pan', name: 'PAN Card application', shortDescription: 'New PAN or correction' },
    { id: 'voter', name: 'Voter ID application', isOpen: true },
    { id: 'old', name: 'Old ration card', isOpen: false },
    { id: 'gone', name: 'Hidden passport help', isVisible: false },
  ] },
  { id: 'cert', title: 'Certificates', services: [{ id: 'income', name: 'Income Certificate' }] },
  { id: 'empty', title: 'Closed category', services: [{ id: 'x', name: 'Closed thing', isOpen: false }] },
];

test('lists only open, visible services, grouped, without empty groups', () => {
  const groups = applyCatalog(catalog, '');
  assert.deepEqual(groups.map(g => g.id), ['id', 'cert']);
  assert.deepEqual(groups[0].services.map(s => s.id), ['pan', 'voter']);
});

test('search matches name, description or category title, ignoring case and spaces', () => {
  assert.deepEqual(applyCatalog(catalog, '  voter ').flatMap(g => g.services.map(s => s.id)), ['voter']);
  assert.deepEqual(applyCatalog(catalog, 'correction').flatMap(g => g.services.map(s => s.id)), ['pan']);
  assert.deepEqual(applyCatalog(catalog, 'CERTIFICATES').flatMap(g => g.services.map(s => s.id)), ['income']);
});

test('closed or hidden services never match a search', () => {
  assert.deepEqual(applyCatalog(catalog, 'ration'), []);
  assert.deepEqual(applyCatalog(catalog, 'passport'), []);
});

test('copes with a missing catalog or services list', () => {
  assert.deepEqual(applyCatalog(undefined, ''), []);
  assert.deepEqual(applyCatalog([{ id: 'a', title: 'A' }], ''), []);
});
