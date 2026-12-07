import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG_CACHE_KEY, CATALOG_MAX_AGE_MS, readCatalogCache, writeCatalogCache } from '../src/lib/catalogCache.js';

const memoryStorage = () => { const map = new Map(); return { getItem: k => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k), map }; };
const data = { categories: [{ id: 'id', title: 'Identity', updatedAt: new Date() }], services: [{ id: 'pan', name: 'PAN Card', createdAt: new Date(), updatedAt: new Date(), serviceCharge: 50 }] };
const NOW = 1_800_000_000_000;

test('nothing saved yet → null (fetch from Firestore)', () => {
  assert.equal(readCatalogCache(memoryStorage(), 3, NOW), null);
});

test('same version and fresh → the saved catalogue, without date fields', () => {
  const storage = memoryStorage();
  writeCatalogCache(storage, 3, data, NOW);
  const got = readCatalogCache(storage, 3, NOW + 60_000);
  assert.deepEqual(got, { categories: [{ id: 'id', title: 'Identity' }], services: [{ id: 'pan', name: 'PAN Card', serviceCharge: 50 }] });
});

test('admin changed the catalogue (new version) → null', () => {
  const storage = memoryStorage();
  writeCatalogCache(storage, 3, data, NOW);
  assert.equal(readCatalogCache(storage, 4, NOW + 1000), null);
});

test('older than the maximum age → null, even with the same version', () => {
  const storage = memoryStorage();
  writeCatalogCache(storage, 3, data, NOW);
  assert.equal(readCatalogCache(storage, 3, NOW + CATALOG_MAX_AGE_MS + 1), null);
});

test('broken saved value → null', () => {
  const storage = memoryStorage();
  storage.setItem(CATALOG_CACHE_KEY, '{not json');
  assert.equal(readCatalogCache(storage, 3, NOW), null);
});

test('storage that throws (private mode, full) never breaks the app', () => {
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('full'); } };
  assert.equal(readCatalogCache(broken, 3, NOW), null);
  assert.doesNotThrow(() => writeCatalogCache(broken, 3, data, NOW));
  assert.equal(readCatalogCache(undefined, 3, NOW), null);
});
