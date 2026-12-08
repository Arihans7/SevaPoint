// Contact-form enquiries: enquiries/{id} (PRD R1-07, R1-08). Anyone can create; only admins read and update.
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { fromDoc, watchOpenAndRecent } from './helpers';
import { logAction } from './auditService';

export const ENQUIRY_STATUSES = ['New', 'Replied', 'Closed'];

/** 10-digit Indian mobile number from what the visitor typed ("+91 98765-43210" → "9876543210"), or null. */
export const normalisePhone = (value) => {
  const digits = String(value || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
};

/** Public: saves an enquiry. Only these fields are allowed by the security rules. */
export function createEnquiry({ name, phone, serviceInterest, message }) {
  return addDoc(collection(db, 'enquiries'), {
    name: name.trim().slice(0, 100),
    phone,
    serviceInterest: (serviceInterest || '').slice(0, 120),
    message: (message || '').trim().slice(0, 1000),
    status: 'New',
    createdAt: serverTimestamp(),
  });
}

/** Admin, live: every New or Replied enquiry plus the newest `pageSize`, newest first. Calls back with (list, hasOlder). */
export function watchEnquiries(callback, onError, pageSize = 100) {
  return watchOpenAndRecent(collection(db, 'enquiries'), ['New', 'Replied'], pageSize, fromDoc, callback, onError);
}

/** Admin: changes status and/or the private note. */
export async function updateEnquiry(enquiry, { status, adminNote }, actor) {
  const changes = { status, adminNote, updatedAt: serverTimestamp(), updatedBy: actor?.uid || '' };
  if (status === 'Replied' && enquiry.status !== 'Replied') changes.repliedAt = serverTimestamp();
  await updateDoc(doc(db, 'enquiries', enquiry.id), changes);
  if (status !== enquiry.status) logAction(actor, 'enquiry.status_changed', { type: 'enquiry', id: enquiry.id }, { from: enquiry.status, to: status });
}
