// Accounts: register, login, logout, password changes, and the signed-in user's profile.
import {
  createUserWithEmailAndPassword, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential,
  sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updatePassword, updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { fromDoc } from './helpers';

// Profile fields a customer may edit themselves. role, status and email are managed elsewhere.
export const PROFILE_FIELDS = ['fullName', 'mobile', 'fatherName', 'dateOfBirth', 'gender', 'address', 'city', 'district', 'state', 'pincode', 'education', 'occupation'];

const userRef = (uid) => doc(db, 'users', uid);

/** Loads users/{uid} and merges it with the auth account into one plain object. */
export async function loadUser(firebaseUser) {
  const profile = fromDoc(await getDoc(userRef(firebaseUser.uid)));
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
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
      callback(await loadUser(firebaseUser));
    } catch (error) {
      console.error('Could not load the user profile', error);
      callback({ uid: firebaseUser.uid, email: firebaseUser.email, fullName: firebaseUser.displayName || '', role: 'customer', status: 'active', profile: {} });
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
    acceptedTermsAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return loadUser(user);
}

export async function login(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return loadUser(user);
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
  await updateDoc(userRef(uid), { ...update, updatedAt: serverTimestamp() });
  if (auth.currentUser && update.fullName) await updateProfile(auth.currentUser, { displayName: update.fullName });
  return update;
}
