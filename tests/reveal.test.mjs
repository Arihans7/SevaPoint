// Scroll reveal for public pages: adds .is-visible once an element is on screen; never hides content
// when motion is reduced or the browser has no IntersectionObserver.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchReveal } from '../src/lib/useReveal.js';

const element = () => {
  const classes = new Set();
  return { classList: { add: (c) => classes.add(c), contains: (c) => classes.has(c) } };
};
const fakeWindow = ({ reduce = false, io = true } = {}) => {
  const observers = [];
  class FakeIO {
    constructor(cb) { this.cb = cb; this.targets = new Set(); this.disconnected = false; observers.push(this); }
    observe(el) { this.targets.add(el); }
    unobserve(el) { this.targets.delete(el); }
    disconnect() { this.disconnected = true; this.targets.clear(); }
    fire(el, isIntersecting) { this.cb([{ target: el, isIntersecting }]); }
  }
  return { observers, matchMedia: (q) => ({ matches: reduce && q.includes('reduce') }), ...(io ? { IntersectionObserver: FakeIO } : {}) };
};

test('adds is-visible when the element scrolls into view, then stops watching (once)', () => {
  const win = fakeWindow(); const el = element();
  watchReveal(el, { once: true, win });
  assert.equal(el.classList.contains('is-visible'), false);
  win.observers[0].fire(el, false);
  assert.equal(el.classList.contains('is-visible'), false);
  win.observers[0].fire(el, true);
  assert.equal(el.classList.contains('is-visible'), true);
  assert.equal(win.observers[0].targets.size, 0);
});

test('reduced motion: does nothing (CSS keeps the content visible)', () => {
  const win = fakeWindow({ reduce: true }); const el = element();
  const stop = watchReveal(el, { once: true, win });
  assert.equal(win.observers.length, 0);
  assert.equal(typeof stop, 'function');
});

test('no IntersectionObserver: shows the element straight away', () => {
  const win = fakeWindow({ io: false }); const el = element();
  watchReveal(el, { once: true, win });
  assert.equal(el.classList.contains('is-visible'), true);
});

test('cleanup disconnects the observer', () => {
  const win = fakeWindow(); const el = element();
  const stop = watchReveal(el, { once: true, win });
  stop();
  assert.equal(win.observers[0].disconnected, true);
});

test('no element: returns a no-op cleanup', () => {
  assert.equal(typeof watchReveal(null, { win: fakeWindow() }), 'function');
});
