// Design tokens: text must stay readable (WCAG AA, 4.5:1) in every module.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { contrastRatio } from '../src/lib/contrast.js';

const tokensCss = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
const componentsCss = readFileSync(new URL('../src/styles/components.css', import.meta.url), 'utf8');

const tokens = Object.fromEntries([...tokensCss.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\b/g)].map(m => [m[1], m[2]]));
const resolve = (value) => {
  const v = value.trim();
  if (v.startsWith('#')) return v;
  const m = v.match(/^var\(--([a-z0-9-]+)\)$/);
  assert.ok(m, `expected a colour variable, got "${v}"`);
  assert.ok(tokens[m[1]], `token --${m[1]} is not defined in tokens.css`);
  return tokens[m[1]];
};
/** color + background of the first rule whose selector list contains `selector`. */
const pairFor = (selector) => {
  const rule = [...componentsCss.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .find(m => m[1].split(',').map(s => s.trim()).includes(selector));
  assert.ok(rule, `no rule for ${selector} in components.css`);
  const color = rule[2].match(/(?:^|;)\s*color\s*:\s*([^;]+)/);
  const bg = rule[2].match(/background(?:-color)?\s*:\s*([^;]+)/);
  assert.ok(color && bg, `${selector} needs both color and background`);
  return [resolve(color[1]), resolve(bg[1])];
};

test('contrastRatio: black on white is 21', () => {
  assert.equal(contrastRatio('#000000', '#ffffff'), 21);
  assert.equal(contrastRatio('#ffffff', '#ffffff'), 1);
});

test('tokens: every colour named in the plan exists', () => {
  for (const name of ['paper', 'white', 'ink', 'muted', 'line', 'brand', 'brand-dark', 'brand-soft', 'brand-soft-2', 'marker', 'ok', 'warn', 'danger', 'info']) {
    assert.ok(tokens[name], `--${name} missing`);
  }
});

test('tokens: main text pairs pass AA', () => {
  const pairs = [['ink', 'paper'], ['ink', 'white'], ['muted', 'paper'], ['muted', 'white'], ['white', 'brand'], ['white', 'brand-dark'], ['brand', 'brand-soft'], ['brand', 'white'], ['ink', 'marker'], ['on-dark', 'ink'], ['on-dark-muted', 'ink'], ['on-dark', 'brand-dark'], ['on-dark-muted', 'brand-dark']];
  for (const [fg, bg] of pairs) {
    const ratio = contrastRatio(tokens[fg], tokens[bg]);
    assert.ok(ratio >= 4.5, `--${fg} on --${bg} is ${ratio.toFixed(2)}`);
  }
});

const BADGES = ['draft', 'submitted', 'review', 'action', 'accepted', 'progress', 'completed', 'closed', 'rejected', 'cancelled'];
test('badges: every status badge is readable', () => {
  for (const name of BADGES) {
    const [fg, bg] = pairFor(`.ui-badge--${name}`);
    const ratio = contrastRatio(fg, bg);
    assert.ok(ratio >= 4.5, `.ui-badge--${name} is ${ratio.toFixed(2)}`);
  }
});

// The app writes `application-status status-<slug>`; each slug must look like its ui-badge twin.
const STATUS_TO_BADGE = {
  draft: 'draft', submitted: 'submitted', 'under-review': 'review', 'action-required': 'action',
  'information-required': 'action', 'accepted-for-processing': 'accepted', 'in-progress': 'progress',
  completed: 'completed', closed: 'closed', rejected: 'rejected', cancelled: 'cancelled',
};
test('badges: application-status classes use the same colours as ui-badge', () => {
  for (const [slug, badge] of Object.entries(STATUS_TO_BADGE)) {
    assert.deepEqual(pairFor(`.application-status.status-${slug}`), pairFor(`.ui-badge--${badge}`), slug);
  }
});

test('badges: Action required, Rejected and Completed look different', () => {
  const [a, r, c] = ['action', 'rejected', 'completed'].map(n => pairFor(`.ui-badge--${n}`)[1]);
  assert.equal(new Set([a, r, c]).size, 3);
});

test('components: no raw hex colours outside tokens.css', () => {
  assert.deepEqual(componentsCss.match(/#[0-9a-fA-F]{3,8}\b/g) || [], []);
});

test('styles.css does not redefine the shared colour tokens (it loads after tokens.css)', () => {
  const legacy = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const names = Object.keys(tokens);
  const redefined = [...legacy.matchAll(/--([a-z0-9-]+)\s*:/g)].map(m => m[1]).filter(n => names.includes(n));
  assert.deepEqual(redefined, []);
});
