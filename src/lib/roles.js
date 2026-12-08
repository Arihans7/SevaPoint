// Account roles (T-30). The same groups are checked in firestore.rules (isAdmin = any staff member, isSuper).
// "admin" is the role of accounts made before 8 Dec 2026; it counts as superadmin.

export const ROLES = { customer: 'Customer', staff: 'Staff', superadmin: 'Superadmin' };

export const isSuperadminRole = (role) => role === 'superadmin' || role === 'admin';
/** Anyone who works in the admin console (staff or superadmin). */
export const isStaffRole = (role) => role === 'staff' || isSuperadminRole(role);
export const roleLabel = (role) => (isSuperadminRole(role) ? ROLES.superadmin : ROLES[role] || ROLES.customer);
/** The role key a select box should show (old "admin" shows as superadmin). */
export const roleKey = (role) => (isSuperadminRole(role) ? 'superadmin' : ROLES[role] ? role : 'customer');

/**
 * Why this change would leave the console without an active superadmin, or '' if it is fine.
 * `change` is { role } or { status }.
 */
export function lastSuperadminProblem(users, target, change) {
  if (!isSuperadminRole(target.role) || target.status === 'suspended') return '';
  const losesAccess = ('role' in change && !isSuperadminRole(change.role)) || change.status === 'suspended';
  if (!losesAccess) return '';
  const others = users.filter(user => user.id !== target.id && isSuperadminRole(user.role) && user.status !== 'suspended');
  return others.length ? '' : 'This is the only active superadmin. Make someone else superadmin first.';
}
