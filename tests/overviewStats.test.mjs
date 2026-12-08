import test from 'node:test';
import assert from 'node:assert/strict';
import { startOfWeek, topServices } from '../src/lib/overviewStats.js';

test('the week starts on Monday', () => {
  assert.equal(startOfWeek(new Date(2026, 11, 8, 15)).toDateString(), new Date(2026, 11, 7).toDateString()); // Tue → Mon 7 Dec
  assert.equal(startOfWeek(new Date(2026, 11, 13, 9)).toDateString(), new Date(2026, 11, 7).toDateString()); // Sun → Mon 7 Dec
  assert.equal(startOfWeek(new Date(2026, 11, 7, 0, 1)).getHours(), 0);
});

test('top services count recent submitted requests only', () => {
  const since = new Date(2026, 10, 8);
  const at = (d) => new Date(2026, 11, d);
  const apps = [
    { service: 'PAN card', status: 'Submitted', submittedAt: at(1) },
    { service: 'PAN card', status: 'Completed', submittedAt: at(2) },
    { service: 'Aadhaar update', status: 'In progress', submittedAt: at(3) },
    { service: 'Aadhaar update', status: 'Draft', createdAt: at(3) },
    { service: 'Old one', status: 'Closed', submittedAt: new Date(2026, 9, 1) },
  ];
  assert.deepEqual(topServices(apps, since), [{ name: 'PAN card', count: 2 }, { name: 'Aadhaar update', count: 1 }]);
  assert.equal(topServices(apps, since, 1).length, 1);
});
