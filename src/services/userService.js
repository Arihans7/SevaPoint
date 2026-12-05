// User accounts for the admin console.
import { collection, doc, getDocs, onSnapshot, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { fromDoc } from './helpers';
import { logAction } from './auditService';

export const ROLES = { customer: 'Customer', admin: 'Admin' };

const byName = (a, b) => String(a.fullName || a.email).localeCompare(String(b.fullName || b.email));

/** Admin: all customer accounts (users with role "customer"). */
export async function listCustomers() {
  const snapshot = await getDocs(query(collection(db, 'users'), where('role', '==', 'customer')));
  return snapshot.docs.map(fromDoc).sort(byName);
}

/** Admin: every account (customers and admins), live. */
export function watchAllUsers(callback, onError) {
  return onSnapshot(collection(db, 'users'), snapshot => callback(snapshot.docs.map(fromDoc).sort(byName)), onError);
}

/** Admin: changes someone's role. */
export async function setUserRole(user, role, actor) {
  if (!ROLES[role]) throw new Error('Unknown role.');
  await updateDoc(doc(db, 'users', user.id), { role, updatedAt: serverTimestamp() });
  logAction(actor, 'user.role_changed', { type: 'user', id: user.id }, { from: user.role, to: role });
}

/** Admin: suspends ('suspended') or re-activates ('active') an account. A suspended account cannot log in. */
export async function setUserStatus(user, status, actor) {
  await updateDoc(doc(db, 'users', user.id), { status, updatedAt: serverTimestamp() });
  logAction(actor, status === 'suspended' ? 'user.suspended' : 'user.activated', { type: 'user', id: user.id });
}
