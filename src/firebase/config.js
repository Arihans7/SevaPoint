// Firebase initialisation. Only files in src/services/ (and this file) may import Firebase,
// so the backend can be swapped later without touching the pages.
import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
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

// Bot protection (Firebase App Check, reCAPTCHA v3). Only real visitors of this site get a token; once
// "Enforce" is on in the Firebase console, scripts and bots calling Firestore/Auth directly are refused.
// Off until VITE_RECAPTCHA_SITE_KEY is set. Started before Auth and Firestore, so their first calls carry a token.
const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
if (recaptchaSiteKey && typeof window !== 'undefined') {
  // On localhost the console prints a debug token; add it under App Check → Manage debug tokens.
  if (import.meta.env.DEV) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  initializeAppCheck(firebaseApp, { provider: new ReCaptchaV3Provider(recaptchaSiteKey), isTokenAutoRefreshEnabled: true });
}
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
