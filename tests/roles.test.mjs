import test from 'node:test';
import assert from 'node:assert/strict';
import { isStaffRole, isSuperadminRole, lastSuperadminProblem, roleKey, roleLabel } from '../src/lib/roles.js';

test('old admin accounts count as superadmin', () => {
  assert.equal(isSuperadminRole('admin'), true);
  assert.equal(isStaffRole('admin'), true);
  assert.equal(roleLabel('admin'), 'Superadmin');
  assert.equal(roleKey('admin'), 'superadmin');
});

test('staff is staff but not superadmin; customers are neither', () => {
  assert.equal(isStaffRole('staff'), true);
  assert.equal(isSuperadminRole('staff'), false);
  assert.equal(isStaffRole('customer'), false);
  assert.equal(isStaffRole(undefined), false);
  assert.equal(roleKey('weird'), 'customer');
});

test('the last active superadmin cannot lose access', () => {
  const boss = { id: 'a', role: 'superadmin', status: 'active' };
  const staff = { id: 'b', role: 'staff', status: 'active' };
  const oldAdminSuspended = { id: 'c', role: 'admin', status: 'suspended' };
  const users = [boss, staff, oldAdminSuspended];
  assert.match(lastSuperadminProblem(users, boss, { role: 'staff' }), /only active superadmin/);
  assert.match(lastSuperadminProblem(users, boss, { status: 'suspended' }), /only active superadmin/);
  assert.equal(lastSuperadminProblem(users, boss, { status: 'active' }), '');
  assert.equal(lastSuperadminProblem(users, staff, { role: 'customer' }), '');
  assert.equal(lastSuperadminProblem([...users, { id: 'd', role: 'admin', status: 'active' }], boss, { role: 'staff' }), '');
});
