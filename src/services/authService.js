// Accounts: register, login, logout, password changes, and the signed-in user's profile.
import {
  createUserWithEmailAndPassword, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential,
  sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updatePassword, updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, getAccountCreatorAuth } from '../firebase/config';
import { fromDoc } from './helpers';
import { buildSearchKeys, searchKeysStale } from '../lib/searchKeys.js';

// Profile fields a customer may edit themselves. role, status and email are managed elsewhere.
export const PROFILE_FIELDS = ['fullName', 'mobile', 'alternateMobile', 'fatherName', 'motherName', 'dateOfBirth', 'gender', 'maritalStatus', 'socialCategory', 'address', 'city', 'taluka', 'district', 'state', 'pincode', 'education', 'occupation'];

const userRef = (uid) => doc(db, 'users', uid);

/** Loads users/{uid} and merges it with the auth account into one plain object. */
export async function loadUser(firebaseUser) {
  const profile = fromDoc(await getDoc(userRef(firebaseUser.uid)));
  // Accounts made before search keys existed get them on their next login: one small write, once.
  if (profile && profile.status !== 'suspended' && searchKeysStale(profile)) {
    updateDoc(userRef(firebaseUser.uid), { searchKeys: buildSearchKeys(profile) }).catch(() => {});
  }
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    emailVerified: Boolean(firebaseUser.emailVerified),
    fullName: profile?.fullName || firebaseUser.displayName || '',
    mobile: profile?.mobile || '',
    role: profile?.role || 'customer',
    status: profile?.status || 'active',
    profile: profile || {},
  };
}

/** Calls `callback(user | null)` whenever the login state changes. Returns an unsubscribe function. */
export function watchAuth(callback) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) { callback(null); return; }
    try {
      const user = await loadUser(firebaseUser);
      // A suspended account is signed out even if it was already logged in.
      if (user.status === 'suspended') { await signOut(auth); callback(null); return; }
      callback(user);
    } catch (error) {
      console.error('Could not load the user profile', error);
      callback({ uid: firebaseUser.uid, email: firebaseUser.email, emailVerified: Boolean(firebaseUser.emailVerified), fullName: firebaseUser.displayName || '', role: 'customer', status: 'active', profile: {} });
    }
  });
}

export async function register({ fullName, mobile, email, password }) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName: fullName });
  await setDoc(userRef(user.uid), {
    role: 'customer',
    status: 'active',
    fullName,
    mobile,
    email,
    searchKeys: buildSearchKeys({ fullName, email, mobile }),
    acceptedTermsAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return loadUser(user);
}

/** An error with a code that friendlyError() understands. */
const appError = (code, message) => Object.assign(new Error(message), { code });

export async function login(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  const loaded = await loadUser(user);
  if (loaded.status === 'suspended') {
    await signOut(auth);
    throw appError('app/account-suspended', 'This account has been suspended.');
  }
  return loaded;
}

export const logout = () => signOut(auth);

export const sendPasswordReset = (email) => sendPasswordResetEmail(auth, email);

export async function changePassword(currentPassword, newPassword) {
  const user = auth.currentUser;
  if (!user) throw new Error('Please log in again.');
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
  await updatePassword(user, newPassword);
}

/** Saves the editable profile fields of the signed-in user. */
export async function saveProfile(uid, values) {
  const update = Object.fromEntries(PROFILE_FIELDS.map(field => [field, String(values[field] ?? '').trim()]));
  // The email is not a profile field: take it from the login (customers can only use their own account).
  const email = auth.currentUser?.uid === uid ? auth.currentUser.email : '';
  await updateDoc(userRef(uid), { ...update, searchKeys: buildSearchKeys({ ...update, email }), updatedAt: serverTimestamp() });
  if (auth.currentUser && update.fullName) await updateProfile(auth.currentUser, { displayName: update.fullName });
  return update;
}

/**
 * Admin: creates a login for someone else (customer or admin) without signing the admin out.
 * The users/{uid} record is written with the admin's own session, so the security rules check that it is an admin.
 */
export async function createAccountByAdmin({ fullName, mobile, email, password, role }, actor) {
  const creatorAuth = getAccountCreatorAuth();
  const { user } = await createUserWithEmailAndPassword(creatorAuth, email, password);
  try {
    await updateProfile(user, { displayName: fullName });
  } finally {
    await signOut(creatorAuth);
  }
  await setDoc(userRef(user.uid), {
    role,
    status: 'active',
    fullName,
    mobile,
    email,
    searchKeys: buildSearchKeys({ fullName, email, mobile }),
    createdBy: actor?.uid || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return user.uid;
}
