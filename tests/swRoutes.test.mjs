import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Load public/sw.js with a stubbed service-worker `self` and read the exported router.
function loadRouter() {
  const listeners = {};
  const self = { location: { origin: 'https://app.example' }, addEventListener: (type, fn) => { listeners[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  vm.runInNewContext(fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), { self, URL, caches: {}, fetch() {}, console });
  return { routeFor: self.__routeFor, listeners };
}
const get = { mode: 'no-cors', method: 'GET' };

test('Google and Firebase requests are never cached', () => {
  const { routeFor } = loadRouter();
  for (const u of ['https://firestore.googleapis.com/v1/projects/x/databases', 'https://identitytoolkit.googleapis.com/v1/accounts:lookup', 'https://securetoken.googleapis.com/v1/token', 'https://fonts.googleapis.com/css2?family=x']) {
    assert.equal(routeFor(new URL(u), get), 'pass', u);
  }
});

test('anything but GET passes through', () => {
  const { routeFor } = loadRouter();
  assert.equal(routeFor(new URL('https://app.example/x'), { mode: 'cors', method: 'POST' }), 'pass');
  assert.equal(routeFor(new URL('https://app.example/customer/dashboard'), { mode: 'navigate', method: 'POST' }), 'pass');
});

test('built assets are cache-first', () => {
  const { routeFor } = loadRouter();
  assert.equal(routeFor(new URL('https://app.example/assets/index-abc.js'), get), 'asset-cache-first');
});

test('page navigations are network-first', () => {
  const { routeFor } = loadRouter();
  assert.equal(routeFor(new URL('https://app.example/customer/dashboard'), { mode: 'navigate', method: 'GET' }), 'page-network-first');
});

test('other same-origin files and other hosts pass through', () => {
  const { routeFor } = loadRouter();
  assert.equal(routeFor(new URL('https://app.example/favicon.ico'), get), 'pass');
  assert.equal(routeFor(new URL('https://cdn.other.example/assets/x.js'), get), 'pass');
});

test('the worker listens for install, activate, fetch and message', () => {
  const { listeners } = loadRouter();
  for (const type of ['install', 'activate', 'fetch', 'message']) assert.equal(typeof listeners[type], 'function', type);
});
