// User accounts for the admin console.
import { addDoc, collection, doc, getCountFromServer, getDoc, getDocs, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { fromDoc } from './helpers';
import { logAction } from './auditService';

import { ROLES } from '../lib/roles.js';

export { ROLES };

const byName = (a, b) => String(a.fullName || a.email).localeCompare(String(b.fullName || b.email));

/** Admin: number of customer accounts. A count query costs 1 read per 1,000 accounts, not 1 per account. */
export async function countCustomers() {
  const snapshot = await getCountFromServer(query(collection(db, 'users'), where('role', '==', 'customer')));
  return snapshot.data().count;
}

/** Admin: customer accounts created since `date` (count query). */
export async function countCustomersSince(date) {
  const snapshot = await getCountFromServer(query(collection(db, 'users'), where('role', '==', 'customer'), where('createdAt', '>=', date)));
  return snapshot.data().count;
}

export async function listCustomers() {
  const snapshot = await getDocs(query(collection(db, 'users'), where('role', '==', 'customer')));
  return snapshot.docs.map(fromDoc).sort(byName);
}

/** Superadmin: every account (customers and staff), live. */
export function watchAllUsers(callback, onError) {
  return onSnapshot(collection(db, 'users'), snapshot => callback(snapshot.docs.map(fromDoc).sort(byName)), onError);
}

/** Admin: one account, live (customer profile page). Calls back with null if it does not exist. */
export function watchUser(id, callback, onError) {
  return onSnapshot(doc(db, 'users', id), snapshot => callback(snapshot.exists() ? fromDoc(snapshot) : null), onError);
}
export async function getUser(id) {
  const snapshot = await getDoc(doc(db, 'users', id));
  return snapshot.exists() ? fromDoc(snapshot) : null;
}

const STAFF_ROLES = ['staff', 'superadmin', 'admin'];
let staffRequest = null;
/** Staff: everyone who works in the console (for "Handled by" and staff names). One read per staff member, shared by all screens. */
export function listStaff({ fresh = false } = {}) {
  if (fresh || !staffRequest) {
    staffRequest = getDocs(query(collection(db, 'users'), where('role', 'in', STAFF_ROLES))).then(snapshot => snapshot.docs.map(fromDoc).sort(byName));
    staffRequest.catch(() => { staffRequest = null; });
  }
  return staffRequest;
}

/** After creating a staff account, so the next listStaff() sees it. */
export const forgetStaffList = () => { staffRequest = null; };

/** Staff-only notes about a customer. */
export function watchCustomerNotes(id, callback, onError) {
  return onSnapshot(query(collection(db, 'users', id, 'adminNotes'), orderBy('at', 'asc')), snapshot => callback(snapshot.docs.map(fromDoc)), onError);
}
export async function addCustomerNote(id, text, actor) {
  const note = String(text || '').trim();
  if (!note) throw new Error('Write the note first.');
  await addDoc(collection(db, 'users', id, 'adminNotes'), { text: note.slice(0, 2000), authorId: actor.uid, authorName: actor.fullName || actor.email || 'Staff', at: serverTimestamp() });
}

/** Superadmin: changes someone's role (customer, staff or superadmin). */
export async function setUserRole(user, role, actor) {
  if (!ROLES[role]) throw new Error('Unknown role.');
  await updateDoc(doc(db, 'users', user.id), { role, updatedAt: serverTimestamp() });
  staffRequest = null;
  logAction(actor, 'user.role_changed', { type: 'user', id: user.id }, { from: user.role, to: role });
}

/** Admin: suspends ('suspended') or re-activates ('active') an account. A suspended account cannot log in. */
export async function setUserStatus(user, status, actor) {
  await updateDoc(doc(db, 'users', user.id), { status, updatedAt: serverTimestamp() });
  logAction(actor, status === 'suspended' ? 'user.suspended' : 'user.activated', { type: 'user', id: user.id });
}
