// Customer records for the admin console.
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { fromDoc } from './helpers';

/** Admin: all customer accounts (users with role "customer"). */
export async function listCustomers() {
  const snapshot = await getDocs(query(collection(db, 'users'), where('role', '==', 'customer')));
  return snapshot.docs.map(fromDoc).sort((a, b) => String(a.fullName).localeCompare(String(b.fullName)));
}
