// Firebase initialisation. Only files in src/services/ (and this file) may import Firebase,
// so the backend can be swapped later without touching the pages.
import { initializeApp } from 'firebase/app';
import { getAuth, inMemoryPersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  throw new Error('Firebase is not configured. Copy .env.example to .env.local and fill in the Firebase web config.');
}

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

let accountCreatorAuth = null;
/**
 * A second, in-memory Firebase Auth instance. Creating an account with it does not sign the admin out
 * of the main app (the client SDK signs in as any account it creates).
 */
export function getAccountCreatorAuth() {
  if (!accountCreatorAuth) {
    const app = initializeApp(firebaseConfig, 'account-creator');
    accountCreatorAuth = initializeAuth(app, { persistence: inMemoryPersistence });
  }
  return accountCreatorAuth;
}
