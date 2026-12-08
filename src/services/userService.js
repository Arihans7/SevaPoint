// User accounts for the admin console.
import { addDoc, collection, doc, documentId, getCountFromServer, getDoc, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, startAfter, updateDoc, where, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';
import { fromDoc } from './helpers';
import { logAction } from './auditService';

import { ROLES } from '../lib/roles.js';
import { buildSearchKeys, matchesSearch, searchKeyFor, searchKeysStale } from '../lib/searchKeys.js';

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

export const CUSTOMER_PAGE_SIZE = 25;
const SEARCH_LIMIT = 25;
const usersRef = collection(db, 'users');

/**
 * Admin: newest customers, one page at a time. Pass the `cursor` from the last page to get the next.
 * Reads only one page (never the whole users collection, which grows with every registration).
 */
export async function listCustomersPage(cursor = null, pageSize = CUSTOMER_PAGE_SIZE) {
  const parts = [where('role', '==', 'customer'), orderBy('createdAt', 'desc')];
  if (cursor) parts.push(startAfter(cursor));
  parts.push(limit(pageSize));
  const snapshot = await getDocs(query(usersRef, ...parts));
  return { list: snapshot.docs.map(fromDoc), cursor: snapshot.docs.at(-1) || null, hasMore: snapshot.size === pageSize };
}

/**
 * Admin: accounts matching what staff typed (name, email or mobile), via the searchKeys list
 * (src/lib/searchKeys.js). One small query. `role` limits it to customers; leave it out for all accounts.
 */
export async function searchUsers(text, { role } = {}) {
  const key = searchKeyFor(text);
  if (!key) return [];
  const parts = [where('searchKeys', 'array-contains', key)];
  if (role) parts.push(where('role', '==', role));
  const snapshot = await getDocs(query(usersRef, ...parts, limit(SEARCH_LIMIT)));
  return snapshot.docs.map(fromDoc).filter(user => matchesSearch(user, text)).sort(byName);
}

/** Admin: suspended customers (few, so one query). */
export async function listSuspendedCustomers() {
  const snapshot = await getDocs(query(usersRef, where('role', '==', 'customer'), where('status', '==', 'suspended'), limit(100)));
  return snapshot.docs.map(fromDoc).sort(byName);
}

/** Admin: these accounts by id (up to 30 per query), e.g. customers with open requests. */
export async function getUsersByIds(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  const chunks = [];
  for (let i = 0; i < unique.length; i += 30) chunks.push(unique.slice(i, i + 30));
  const snapshots = await Promise.all(chunks.map(chunk => getDocs(query(usersRef, where(documentId(), 'in', chunk)))));
  return snapshots.flatMap(snapshot => snapshot.docs.map(fromDoc)).sort(byName);
}

// Bump when buildSearchKeys changes, so every account gets the new keys once.
const SEARCH_KEYS_VERSION = 1;
let backfillRun = null;

/**
 * Superadmin, once ever (per SEARCH_KEYS_VERSION): gives every account that has no (or old) search keys
 * its keys, so customers who have not logged in since 8 Dec 2026 can still be found. Reads the users
 * collection one time; settings/searchIndex remembers that it is done, so later visits cost one read.
 * Resolves to the number of accounts updated.
 */
export function backfillSearchKeys() {
  if (!backfillRun) {
    backfillRun = (async () => {
      const flagRef = doc(db, 'settings', 'searchIndex');
      const flag = await getDoc(flagRef);
      if ((flag.data()?.version || 0) >= SEARCH_KEYS_VERSION) return 0;
      const snapshot = await getDocs(usersRef);
      const stale = snapshot.docs.filter(item => searchKeysStale(item.data()));
      for (let i = 0; i < stale.length; i += 400) {
        const batch = writeBatch(db);
        stale.slice(i, i + 400).forEach(item => batch.update(item.ref, { searchKeys: buildSearchKeys(item.data()) }));
        await batch.commit();
      }
      await setDoc(flagRef, { version: SEARCH_KEYS_VERSION, updatedAccounts: stale.length, doneAt: serverTimestamp() });
      return stale.length;
    })();
    backfillRun.catch(() => { backfillRun = null; });
  }
  return backfillRun;
}

/** Superadmin: staff and superadmin accounts, live (a handful of documents, not every customer). */
export function watchStaffAccounts(callback, onError) {
  return onSnapshot(query(usersRef, where('role', 'in', STAFF_ROLES)), snapshot => callback(snapshot.docs.map(fromDoc).sort(byName)), onError);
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
