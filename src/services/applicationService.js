// Applications: applications/{id} with statusHistory and documents subcollections.
import {
  addDoc, collection, doc, onSnapshot, orderBy, query, runTransaction, serverTimestamp, updateDoc, where,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { logAction } from './auditService';
import { uploadDocuments } from './documentService';
import { formatDateTime, fromDoc } from './helpers';

// Statuses the admin can choose today. PRD §7 workflow rules arrive with task A-11.
export const ADMIN_STATUS_OPTIONS = ['Submitted', 'Under review', 'Information required', 'In progress', 'Completed', 'Cancelled'];
export const CUSTOMER_CANCELLABLE = ['Draft', 'Submitted', 'Action required', 'Information required'];
export const CLOSED_STATUSES = ['Completed', 'Cancelled', 'Rejected', 'Closed'];

const applicationsRef = collection(db, 'applications');

/** Firestore record → the flat shape the pages use. */
const toApplication = (snapshot) => {
  const data = fromDoc(snapshot);
  const form = data.formData || {};
  return {
    ...data,
    reference: data.referenceNo || data.id,
    service: data.serviceName,
    applicantName: form.applicantName || data.customerName || '',
    mobile: form.mobile || data.customerMobile || '',
    contactEmail: form.email || '',
    address: form.address || '',
    notes: form.notes || '',
    submittedAtText: formatDateTime(data.submittedAt || data.createdAt),
    updatedAtText: formatDateTime(data.updatedAt),
  };
};

const newestFirst = (a, b) => (b.createdAt?.getTime?.() || 0) - (a.createdAt?.getTime?.() || 0);

const addHistory = (applicationId, { from, to, user, reason = '' }) => addDoc(collection(db, 'applications', applicationId, 'statusHistory'), {
  from: from || null,
  to,
  changedBy: user.uid,
  changedByRole: user.role || 'customer',
  reason,
  at: serverTimestamp(),
});

/**
 * Creates an application: reserves a reference number, saves it as Draft, uploads documents,
 * then marks it Submitted. Returns { id, referenceNo }.
 */
export async function submitApplication({ user, service, formData, files }) {
  const counterRef = doc(db, 'counters', 'applications');
  const applicationRef = doc(applicationsRef);
  const year = new Date().getFullYear();

  const referenceNo = await runTransaction(db, async (transaction) => {
    const counter = await transaction.get(counterRef);
    const next = (counter.exists() ? counter.data().lastNumber : 0) + 1;
    if (counter.exists()) transaction.update(counterRef, { lastNumber: next });
    else transaction.set(counterRef, { lastNumber: next });
    const reference = `SP-${year}-${String(next).padStart(6, '0')}`;
    transaction.set(applicationRef, {
      referenceNo: reference,
      customerId: user.uid,
      customerName: user.fullName || formData.applicantName,
      customerMobile: user.mobile || formData.mobile,
      customerEmail: user.email,
      serviceId: service.id || null,
      serviceName: service.name,
      // Price at the time of applying (PRD §6.5); null until service charges are configured.
      serviceCharge: service.serviceCharge ?? null,
      governmentFee: service.governmentFee ?? null,
      status: 'Draft',
      formData,
      customerRemark: '',
      cancelReason: '',
      documentCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return reference;
  });

  const documents = await uploadDocuments(applicationRef.id, files, user.uid);
  await updateDoc(applicationRef, {
    status: 'Submitted',
    documentCount: documents.length,
    submittedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await addHistory(applicationRef.id, { from: 'Draft', to: 'Submitted', user });
  return { id: applicationRef.id, referenceNo, documentCount: documents.length };
}

/** Live list of one customer's applications, newest first. */
export function watchCustomerApplications(uid, callback, onError) {
  return onSnapshot(query(applicationsRef, where('customerId', '==', uid)),
    snapshot => callback(snapshot.docs.map(toApplication).sort(newestFirst)), onError);
}

/** Live list of all applications (admin), newest first. */
export function watchAllApplications(callback, onError) {
  return onSnapshot(query(applicationsRef, orderBy('createdAt', 'desc')),
    snapshot => callback(snapshot.docs.map(toApplication)), onError);
}

export async function cancelApplication(application, user, reason = 'Cancelled by customer') {
  await updateDoc(doc(db, 'applications', application.id), { status: 'Cancelled', cancelReason: reason, updatedAt: serverTimestamp() });
  await addHistory(application.id, { from: application.status, to: 'Cancelled', user, reason });
}

/** Admin: change status and/or the remark the customer sees. */
export async function updateApplicationByAdmin(application, { status, customerRemark }, user) {
  await updateDoc(doc(db, 'applications', application.id), { status, customerRemark, updatedAt: serverTimestamp() });
  if (status !== application.status) {
    await addHistory(application.id, { from: application.status, to: status, user, reason: customerRemark });
    await logAction(user, 'application.status_changed', { type: 'application', id: application.id }, { from: application.status, to: status });
  }
}
