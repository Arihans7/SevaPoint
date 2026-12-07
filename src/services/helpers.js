// Shared helpers for the services layer. Converts Firestore values to plain JavaScript
// so pages never see Firebase-specific objects.
import { Timestamp } from 'firebase/firestore';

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

/** Readable Indian date-time for display, e.g. "5/12/2026, 4:12:09 pm". */
export const formatDateTime = (date) => (date instanceof Date ? date.toLocaleString('en-IN') : '—');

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
    'auth/weak-password': 'Please choose a stronger password (at least 6 characters).',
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
