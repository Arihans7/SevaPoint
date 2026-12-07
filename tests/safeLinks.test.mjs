import test from 'node:test';
import assert from 'node:assert/strict';
import { safeNextPath } from '../src/lib/storage.js';
import { safeExternalUrl } from '../src/lib/safeUrl.js';

test('next= only allows paths on this site', () => {
  assert.equal(safeNextPath('/customer/apply?x=1'), '/customer/apply?x=1');
  for (const bad of ['//evil.com', '/\\evil.com', '/\t/evil.com', '/%5Cevil.com', 'https://evil.com', 'javascript:alert(1)', '', null, '/ok\n']) {
    assert.equal(safeNextPath(bad), null, String(bad));
  }
});

test('external links: only http(s), otherwise nothing', () => {
  assert.equal(safeExternalUrl('https://mahadbt.maharashtra.gov.in/'), 'https://mahadbt.maharashtra.gov.in/');
  assert.equal(safeExternalUrl(' http://example.org/a '), 'http://example.org/a');
  for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,x', '//evil.com', 'mahadbt.gov.in', '', undefined]) {
    assert.equal(safeExternalUrl(bad), '', String(bad));
  }
});
