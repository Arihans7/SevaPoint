// Applications: applications/{id} with statusHistory and documents subcollections.
import {
  addDoc, collection, doc, getCountFromServer, getDocs, increment, onSnapshot, orderBy, query, runTransaction, serverTimestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { logAction } from './auditService';
import { uploadDocuments } from './documentService';
import { rejectedMessage, rejectionSteps } from '../lib/documentReview';
import { notify, notifyApplicationUpdate } from './notificationService';
import { formatDateTime, fromDoc, watchOpenAndRecent } from './helpers';
import { addWorkingDays, endOfDay, pausesOf, workingDaysBetween } from '../lib/workingDays';

// Application workflow (PRD §7). The same rules are enforced in firestore.rules (adminCanMove / customerCanMove).
//   Draft → Submitted → Under review → Accepted for processing → In progress → Completed → Closed
//   Under review ⇄ Action required;  any open status → Rejected or Cancelled (with a reason)
// "Completed" means SevaPoint finished its work; it never means the government approved anything.
export const STATUSES = ['Draft', 'Submitted', 'Under review', 'Action required', 'Accepted for processing', 'In progress', 'Completed', 'Closed', 'Rejected', 'Cancelled'];

/** Old records used "Information required"; it is the same step as "Action required". */
export const normaliseStatus = (status) => (status === 'Information required' ? 'Action required' : status);

const END = ['Rejected', 'Cancelled'];
/** Where the admin may move an application from each status. */
export const ADMIN_TRANSITIONS = {
  Draft: [],
  Submitted: ['Under review', ...END],
  'Under review': ['Action required', 'Accepted for processing', ...END],
  'Action required': ['Under review', ...END],
  'Accepted for processing': ['In progress', ...END],
  'In progress': ['Completed', ...END],
  Completed: ['Closed'],
  Closed: [],
  Rejected: [],
  Cancelled: [],
};
/** Statuses that need a message for the customer when the admin chooses them. */
export const STATUSES_NEEDING_MESSAGE = ['Action required', 'Rejected', 'Cancelled'];
export const nextStatusesForAdmin = (status) => ADMIN_TRANSITIONS[normaliseStatus(status)] || [];

export const CUSTOMER_CANCELLABLE = ['Draft', 'Submitted', 'Action required'];
export const CLOSED_STATUSES = ['Completed', 'Closed', 'Rejected', 'Cancelled'];
/** Submitted and not finished: always loaded in full for the admin. */
export const OPEN_STATUSES = STATUSES.filter(status => status !== 'Draft' && !CLOSED_STATUSES.includes(status));
export const ADMIN_PAGE_SIZE = 100;
/** Statuses where SevaPoint is working on the request (for counts). */
export const ACTIVE_STATUSES = ['Submitted', 'Under review', 'Action required', 'Accepted for processing', 'In progress'];

const applicationsRef = collection(db, 'applications');

/** Firestore record → the flat shape the pages use. */
const toApplication = (snapshot) => {
  const data = fromDoc(snapshot);
  const form = data.formData || {};
  return {
    ...data,
    status: normaliseStatus(data.status),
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

const historyEntry = ({ from, to, user, reason = '' }) => ({
  from: from || null,
  to,
  changedBy: user.uid,
  changedByRole: user.role || 'customer',
  reason,
  at: serverTimestamp(),
});
const addHistory = (applicationId, change) => addDoc(collection(db, 'applications', applicationId, 'statusHistory'), historyEntry(change));

/** The status change and its history line in one write, so a screen that reloads the history when
 *  the status changes never sees the new status without its history line. */
const commitStatusChange = (applicationId, update, change) => {
  const batch = writeBatch(db);
  batch.update(doc(db, 'applications', applicationId), update);
  batch.set(doc(collection(db, 'applications', applicationId, 'statusHistory')), historyEntry(change));
  return batch.commit();
};

// `owner` is the customer the application belongs to; `extra` adds fields (walk-in source, staff id).
const reserveReference = async ({ owner, service, formData, extra = {} }) => {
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
      customerId: owner.uid || null,
      customerName: owner.fullName || formData.applicantName || '',
      customerMobile: owner.mobile || formData.mobile || '',
      customerEmail: owner.email || '',
      source: 'online',
      ...extra,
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
  return { id: applicationRef.id, referenceNo };
};

/**
 * Saves a new or existing Draft (PRD C-10), and submits it when `submit` is true.
 * A new application gets its reference number straight away, also as a draft.
 * `documents` are { file, docType } to add. Returns { id, referenceNo, documentCount }.
 */
export async function saveApplication({ user, service, draft = null, formData, documents = [], submit = false }) {
  if (draft && draft.status !== 'Draft') throw new Error('This application has already been submitted and can no longer be edited.');
  const { id, referenceNo } = draft ? { id: draft.id, referenceNo: draft.referenceNo || draft.reference } : await reserveReference({ owner: user, service, formData });
  const uploaded = await uploadDocuments(id, documents, user.uid);
  const documentCount = (draft?.documentCount || 0) + uploaded.length;
  const update = { formData, documentCount, updatedAt: serverTimestamp() };
  if (submit) Object.assign(update, { status: 'Submitted', submittedAt: serverTimestamp() });
  await updateDoc(doc(db, 'applications', id), update);
  if (submit) {
    await addHistory(id, { from: 'Draft', to: 'Submitted', user });
    await notify(user.uid, { type: 'submitted', title: `${referenceNo}: request received`, body: `We have received your ${service.name} request. You will be notified at every step.`, applicationId: id });
  }
  return { id, referenceNo, documentCount };
}

/**
 * Admin: an application for a customer at the counter (PRD A-14).
 * `customer` is a registered customer ({ id, fullName, mobile, email }) or, without an account, { fullName, mobile, email }.
 * Walk-in applications without an account are not linked to any login yet; that needs mobile OTP (T-12).
 */
export async function createWalkInApplication({ staff, customer, service, formData, documents = [] }) {
  const owner = { uid: customer.id || null, fullName: customer.fullName, mobile: customer.mobile, email: customer.email };
  const { id, referenceNo } = await reserveReference({ owner, service, formData, extra: { source: 'walk-in', createdBy: staff.uid } });
  const uploaded = await uploadDocuments(id, documents, staff.uid);
  await updateDoc(doc(db, 'applications', id), { status: 'Submitted', documentCount: uploaded.length, submittedAt: serverTimestamp(), updatedAt: serverTimestamp() });
  await addHistory(id, { from: 'Draft', to: 'Submitted', user: staff, reason: 'Created at the counter' });
  await logAction(staff, 'application.walk_in_created', { type: 'application', id }, { referenceNo, customerId: owner.uid });
  await notify(owner.uid, { type: 'submitted', title: `${referenceNo}: request received`, body: `Your ${service.name} request was created at the SevaPoint counter.`, applicationId: id });
  return { id, referenceNo };
}

// ---- Overdue (PRD A-15) ----
// Statuses where the centre is expected to be working. "Action required" waits for the customer, so it never counts.
const CLOCK_RUNNING = ['Submitted', 'Under review', 'Accepted for processing', 'In progress'];

/**
 * Last day to finish the work: submitted date + the service's processing days, counted in working days
 * (Monday–Saturday, minus holidays), not counting days spent waiting for the customer.
 * Null when the service has no processing days, or while the application waits for the customer.
 * `holidays` is parseHolidays(business.holidays).
 */
export function dueDate(application, processingDays, holidays) {
  const start = application.submittedAt || application.createdAt;
  if (!(start instanceof Date) || !Number.isFinite(processingDays) || processingDays <= 0) return null;
  if (isPaused(application)) return null;
  return addWorkingDays(start, processingDays, { holidays, pauses: pausesOf(application) });
}
/** Waiting for the customer: the overdue clock is stopped. */
export const isPaused = (application) => normaliseStatus(application.status) === 'Action required';
export function isOverdue(application, processingDays, holidays, now = new Date()) {
  const due = dueDate(application, processingDays, holidays);
  return Boolean(due && CLOCK_RUNNING.includes(normaliseStatus(application.status)) && now > endOfDay(due));
}
/** Working days past the due date (0 when not late). */
export function workingDaysLate(application, processingDays, holidays, now = new Date()) {
  const due = dueDate(application, processingDays, holidays);
  return due && now > endOfDay(due) ? workingDaysBetween(due, now, { holidays, pauses: pausesOf(application) }) : 0;
}

/**
 * Fields that start or end a pause when the status changes. Entering "Action required" opens a pause;
 * leaving it closes the pause and keeps it in `pauses` (at most the last 50).
 */
function pauseFields(application, nextStatus) {
  const from = normaliseStatus(application.status);
  if (from !== 'Action required' && nextStatus === 'Action required') return { pausedAt: new Date() };
  if (from === 'Action required' && nextStatus !== 'Action required') {
    const closed = (application.pauses || []).filter(item => item?.from instanceof Date && item?.to instanceof Date);
    const opened = application.pausedAt instanceof Date ? [{ from: application.pausedAt, to: new Date() }] : [];
    return { pausedAt: null, pauses: [...closed, ...opened].slice(-50) };
  }
  return {};
}

// ---- Internal notes (staff only, never shown to the customer) ----
export function watchInternalNotes(applicationId, callback, onError) {
  return onSnapshot(query(collection(db, 'applications', applicationId, 'internalNotes'), orderBy('at', 'asc')),
    snapshot => callback(snapshot.docs.map(fromDoc)), onError);
}
export async function addInternalNote(applicationId, text, user) {
  const note = String(text || '').trim();
  if (!note) throw new Error('Write the note first.');
  await addDoc(collection(db, 'applications', applicationId, 'internalNotes'), {
    text: note.slice(0, 2000), authorId: user.uid, authorName: user.fullName || user.email || 'Staff', at: serverTimestamp(),
  });
}

/** Live list of one customer's applications, newest first. */
export function watchCustomerApplications(uid, callback, onError) {
  return onSnapshot(query(applicationsRef, where('customerId', '==', uid)),
    snapshot => callback(snapshot.docs.map(toApplication).sort(newestFirst)), onError);
}

/** Admin, live: every open application plus the newest `pageSize`, newest first. Calls back with (list, hasOlder). */
export function watchAllApplications(callback, onError, pageSize = ADMIN_PAGE_SIZE) {
  return watchOpenAndRecent(applicationsRef, OPEN_STATUSES, pageSize, toApplication, callback, onError);
}

/** Admin, live: one application by id (for an old one outside the loaded list). Calls back with null if it does not exist. */
export function watchApplication(id, callback, onError) {
  return onSnapshot(doc(db, 'applications', id), snapshot => callback(snapshot.exists() ? toApplication(snapshot) : null), onError);
}

/** Admin: how many applications were ever submitted (a count query: 1 read per 1,000). */
export async function countSubmittedApplications() {
  const snapshot = await getCountFromServer(query(applicationsRef, where('status', '!=', 'Draft')));
  return snapshot.data().count;
}

/** Admin: applications submitted since `date` (count query; drafts have no submittedAt). */
export async function countSubmittedSince(date) {
  const snapshot = await getCountFromServer(query(applicationsRef, where('submittedAt', '>=', date)));
  return snapshot.data().count;
}

export async function cancelApplication(application, user, reason = 'Cancelled by customer') {
  if (!CUSTOMER_CANCELLABLE.includes(application.status)) throw new Error('This request can no longer be cancelled from your account. Please contact the centre.');
  await commitStatusChange(application.id,
    { status: 'Cancelled', cancelReason: reason, ...pauseFields(application, 'Cancelled'), updatedAt: serverTimestamp() },
    { from: application.status, to: 'Cancelled', user, reason });
}

/** Customer: answers an "Action required" request and sends the application back for review. */
export async function respondToActionRequired(application, reply, user) {
  const text = String(reply || '').trim();
  if (application.status !== 'Action required') throw new Error('This request is not waiting for your reply.');
  if (!text) throw new Error('Please write what you have done or attached, so the team can continue.');
  await commitStatusChange(application.id,
    { status: 'Under review', customerReply: text.slice(0, 1000), ...pauseFields(application, 'Under review'), updatedAt: serverTimestamp() },
    { from: 'Action required', to: 'Under review', user, reason: text.slice(0, 1000) });
}

/** Admin: change status (only to an allowed next status) and/or the message the customer sees. */
export async function updateApplicationByAdmin(application, { status, customerRemark }, user) {
  const from = normaliseStatus(application.status);
  const message = String(customerRemark || '').trim();
  const changing = status !== from;
  if (changing && !nextStatusesForAdmin(from).includes(status)) throw new Error(`An application cannot move from “${from}” to “${status}”.`);
  if (changing && STATUSES_NEEDING_MESSAGE.includes(status) && !message) throw new Error(`Please write a message for the customer explaining “${status}”.`);
  // Who handled it (T-31): the last staff member to update it, and the first one becomes the handler if nobody is assigned.
  const update = { status, customerRemark: message, ...(changing ? pauseFields(application, status) : {}), lastStaffId: user.uid, updatedAt: serverTimestamp() };
  if (!application.assignedTo) update.assignedTo = user.uid;
  if (changing && END.includes(status)) update.statusReason = message;
  if (changing) await commitStatusChange(application.id, update, { from, to: status, user, reason: message });
  else await updateDoc(doc(db, 'applications', application.id), update);
  if (changing) {
    await logAction(user, 'application.status_changed', { type: 'application', id: application.id }, { from, to: status });
  }
  if (changing || (message && message !== (application.customerRemark || ''))) {
    await notifyApplicationUpdate(application, { status, message, statusChanged: changing });
  }
}

/**
 * Staff: who is handling this application (T-31). `staffId` null = unassigned. Only the id is stored:
 * the customer can read the application, and staff names are looked up on the admin side.
 */
export async function assignApplication(application, staffId, user) {
  await updateDoc(doc(db, 'applications', application.id), { assignedTo: staffId || null, updatedAt: serverTimestamp() });
  await logAction(user, 'application.assigned', { type: 'application', id: application.id }, { from: application.assignedTo || null, to: staffId || null });
}

/**
 * Staff: accept or reject one customer file (T-22). Rejecting needs a reason; the customer is then asked for a
 * new copy: the application moves to "Action required" when it is still being checked (through "Under review"
 * if it was only submitted), otherwise they get a message. `documents` is the application's current file list.
 */
export async function reviewDocument(application, file, { decision, note = '' }, documents, user) {
  if (!['Accepted', 'Rejected'].includes(decision)) throw new Error('Choose Accept or Reject.');
  const reason = String(note || '').trim().slice(0, 300);
  if (decision === 'Rejected' && !reason) throw new Error('Choose or write why this file is not OK, so the customer knows what to fix.');
  await updateDoc(doc(db, 'applications', application.id, 'documents', file.id), {
    status: decision, reviewNote: decision === 'Rejected' ? reason : '', reviewedBy: user.uid, reviewedAt: serverTimestamp(),
  });
  await logAction(user, decision === 'Accepted' ? 'document.accepted' : 'document.rejected', { type: 'application', id: application.id }, { document: file.docType || file.name, reason: reason || null });
  if (decision !== 'Rejected') return;

  const message = rejectedMessage(documents.map(item => (item.id === file.id ? { ...item, status: 'Rejected', reviewNote: reason } : item)));
  const steps = rejectionSteps(normaliseStatus(application.status));
  let current = application;
  for (const status of steps) {
    await updateApplicationByAdmin(current, { status, customerRemark: status === 'Action required' ? message : current.customerRemark || '' }, user);
    current = { ...current, status, customerRemark: status === 'Action required' ? message : current.customerRemark, assignedTo: current.assignedTo || user.uid, pausedAt: status === 'Action required' ? new Date() : current.pausedAt };
  }
  if (!steps.length) {
    await notify(application.customerId, { type: 'document', title: `${application.reference}: new copy needed`, body: message, applicationId: application.id });
  }
}

/**
 * Customer: a new copy of a file the centre rejected (T-23). The old record stays as "Replaced" (history,
 * never deleted) and points at the new one. The customer then sends their reply to go back for review.
 */
export async function replaceDocument(application, oldFile, file, user) {
  if (oldFile.status !== 'Rejected') throw new Error('Only a file marked “New copy needed” can be replaced.');
  const [record] = await uploadDocuments(application.id, [{ file, docType: oldFile.docType || oldFile.name, replaces: oldFile.id }], user.uid);
  await updateDoc(doc(db, 'applications', application.id, 'documents', oldFile.id), { status: 'Replaced', replacedBy: record.id, replacedAt: serverTimestamp() });
  await logAction(user, 'document.replaced', { type: 'application', id: application.id }, { document: oldFile.docType || oldFile.name });
  return record;
}

/** Staff added a final file: count it on the application (so open screens reload) and tell the customer. */
export async function announceResultDocument(application, label, user) {
  // increment(): two files added quickly still count as two (no stale number from this screen).
  await updateDoc(doc(db, 'applications', application.id), { resultCount: increment(1), updatedAt: serverTimestamp() });
  await logAction(user, 'document.result_added', { type: 'application', id: application.id }, { label });
  await notify(application.customerId, {
    type: 'document',
    title: `${application.reference}: ${label} ready`,
    body: `Your ${label.toLowerCase()} for ${application.service} is ready. Open the request in My Account to view or download it.`,
    applicationId: application.id,
  });
}

/** Status history of one application, oldest first. Staff names are never stored here (customers can read it). */
export async function listStatusHistory(applicationId) {
  const snapshot = await getDocs(query(collection(db, 'applications', applicationId, 'statusHistory'), orderBy('at', 'asc')));
  return snapshot.docs.map(fromDoc).map(entry => ({ ...entry, from: normaliseStatus(entry.from), to: normaliseStatus(entry.to) }));
}
