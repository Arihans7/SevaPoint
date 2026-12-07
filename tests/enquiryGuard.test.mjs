import test from 'node:test';
import assert from 'node:assert/strict';
import { COOLDOWN_SECONDS, cooldownLeft, looksAutomated } from '../src/lib/enquiryGuard.js';

test('one enquiry per minute from the same browser', () => {
  assert.equal(COOLDOWN_SECONDS, 60);
  const now = 1_000_000;
  assert.equal(cooldownLeft(null, now), 0);
  assert.equal(cooldownLeft(now - 10_000, now), 50);
  assert.equal(cooldownLeft(now - 60_000, now), 0);
  assert.equal(cooldownLeft('garbage', now), 0);
  assert.equal(cooldownLeft(now + 999_999, now), 0); // a clock set wrong never blocks for long
});

test('a form filled in under 3 seconds is treated as a bot', () => {
  assert.equal(looksAutomated(1000, 2500), true);
  assert.equal(looksAutomated(1000, 9000), false);
  assert.equal(looksAutomated(undefined, 9000), false);
});
