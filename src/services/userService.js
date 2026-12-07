// User accounts for the admin console.
import { addDoc, collection, doc, getCountFromServer, getDoc, getDocs, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { fromDoc } from './helpers';
import { logAction } from './auditService';

export const ROLES = { customer: 'Customer', admin: 'Admin' };

const byName = (a, b) => String(a.fullName || a.email).localeCompare(String(b.fullName || b.email));

/** Admin: all customer accounts (users with role "customer"). */
/** Admin: number of customer accounts. A count query costs 1 read per 1,000 accounts, not 1 per account. */
export async function countCustomers() {
  const snapshot = await getCountFromServer(query(collection(db, 'users'), where('role', '==', 'customer')));
  return snapshot.data().count;
}

export async function listCustomers() {
  const snapshot = await getDocs(query(collection(db, 'users'), where('role', '==', 'customer')));
  return snapshot.docs.map(fromDoc).sort(byName);
}

/** Admin: every account (customers and admins), live. */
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

/** Staff-only notes about a customer. */
export function watchCustomerNotes(id, callback, onError) {
  return onSnapshot(query(collection(db, 'users', id, 'adminNotes'), orderBy('at', 'asc')), snapshot => callback(snapshot.docs.map(fromDoc)), onError);
}
export async function addCustomerNote(id, text, actor) {
  const note = String(text || '').trim();
  if (!note) throw new Error('Write the note first.');
  await addDoc(collection(db, 'users', id, 'adminNotes'), { text: note.slice(0, 2000), authorId: actor.uid, authorName: actor.fullName || actor.email || 'Staff', at: serverTimestamp() });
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
