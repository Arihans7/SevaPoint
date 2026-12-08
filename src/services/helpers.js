// Shared helpers for the services layer. Converts Firestore values to plain JavaScript
// so pages never see Firebase-specific objects.
import { Timestamp, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { mergeNewestFirst } from '../lib/mergeLists.js';

const toPlain = (value) => {
  if (value instanceof Timestamp) return value.toDate();
  if (Array.isArray(value)) return value.map(toPlain);
  if (value && typeof value === 'object' && value.constructor === Object) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, toPlain(item)]));
  }
  return value;
};

/** Firestore document snapshot → plain object with `id`. */
export const fromDoc = (snapshot) => (snapshot.exists() ? { id: snapshot.id, ...toPlain(snapshot.data()) } : null);

/** Readable date-time, e.g. 'Today, 10:15 am' (src/lib/dates.js). */
export { formatDateTime } from '../lib/dates.js';

/**
 * Admin lists: every item whose status is in `openStatuses` (so counts stay right) plus the newest
 * `pageSize` items. Calls back with (list, hasOlder). Reads only these, not the whole collection.
 */
export function watchOpenAndRecent(ref, openStatuses, pageSize, mapDoc, callback, onError) {
  let open = null;
  let recent = null;
  const emit = () => { if (open && recent) callback(mergeNewestFirst(open, recent), recent.length >= pageSize); };
  const stopOpen = onSnapshot(query(ref, where('status', 'in', openStatuses)), snapshot => { open = snapshot.docs.map(mapDoc); emit(); }, onError);
  const stopRecent = onSnapshot(query(ref, orderBy('createdAt', 'desc'), limit(pageSize)), snapshot => { recent = snapshot.docs.map(mapDoc); emit(); }, onError);
  return () => { stopOpen(); stopRecent(); };
}

/** Maps Firebase error codes to messages a customer can act on. */
export const friendlyError = (error) => {
  // Firestore codes sometimes arrive as "firestore/<code>"
  const code = String(error?.code || '').replace(/^firestore\//, '');
  const messages = {
    'auth/email-already-in-use': 'An account with this email already exists. Please log in.',
    'auth/invalid-credential': 'Email or password is incorrect. If you are new, create an account first.',
    'auth/invalid-login-credentials': 'Email or password is incorrect. If you are new, create an account first.',
    'auth/wrong-password': 'The password is incorrect.',
    'auth/user-not-found': 'No account was found with this email.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password': 'Please choose a stronger password (at least 8 characters).',
    'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
    'auth/network-request-failed': 'Network problem. Please check your internet connection and try again.',
    'auth/requires-recent-login': 'For your security, please log out and log in again before doing this.',
    'auth/operation-not-allowed': 'Email/password sign-in is not enabled for this project.',
    'permission-denied': 'You do not have permission to do this.',
    'app/account-suspended': 'This account has been suspended. Please contact the SevaPoint centre.',
    unavailable: 'The service is temporarily unavailable. Please check your connection and try again.',
    // Daily database limit reached (Firebase free plan). Nothing the customer did wrong.
    'resource-exhausted': 'SevaPoint is very busy right now and could not save this. Please try again in a few hours, or visit the centre.',
  };
  return messages[code] || error?.message || 'Something went wrong. Please try again.';
};
