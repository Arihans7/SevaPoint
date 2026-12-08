import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { auditActionLabel, auditDetailsText, AUDIT_ACTIONS } from '../src/lib/auditActions.js';

test('every action logged in src/services has a readable name', () => {
  const dir = new URL('../src/', import.meta.url);
  const files = fs.readdirSync(dir, { recursive: true }).filter(name => /\.(js|jsx)$/.test(name));
  const used = new Set();
  for (const name of files) {
    const text = fs.readFileSync(new URL(name.split(String.fromCharCode(92)).join('/'), dir), 'utf8');
    for (const match of text.matchAll(/'((?:auth|application|document|service|category|notice|enquiry|settings|user)\.[a-z_]+)'/g)) used.add(match[1]);
  }
  const missing = [...used].filter(action => !AUDIT_ACTIONS[action]);
  assert.deepEqual(missing, []);
});

test('details read as text and hide ids', () => {
  assert.equal(auditDetailsText({ from: 'Submitted', to: 'Under review', documentId: 'x1' }), 'from: Submitted · to: Under review');
  assert.equal(auditDetailsText({ to: null }), 'to: —');
  assert.equal(auditDetailsText(null), '');
  assert.equal(auditActionLabel('something.new'), 'something.new');
});
