// In-app notifications (PRD P-06): notifications/{id} = { userId, type, title, body, applicationId, readAt, createdAt }.
// Today they are written by the app when an action happens; in production a Cloud Function should write them.
import {
  addDoc, collection, doc, limit, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { fromDoc } from './helpers';

const notificationsRef = collection(db, 'notifications');

/** Live list of a user's latest 50 notifications, newest first. */
export function watchNotifications(uid, callback, onError) {
  return onSnapshot(query(notificationsRef, where('userId', '==', uid), orderBy('createdAt', 'desc'), limit(50)),
    snapshot => callback(snapshot.docs.map(fromDoc)), onError);
}

/** Sends a notification. Never throws: a failed notification must not undo the action that caused it. */
export async function notify(userId, { type, title, body = '', applicationId = null }) {
  if (!userId) return;
  try {
    await addDoc(notificationsRef, {
      userId, type, title: String(title).slice(0, 140), body: String(body).slice(0, 500), applicationId, readAt: null, createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Notification could not be saved.', error);
  }
}

export const markNotificationRead = (id) => updateDoc(doc(db, 'notifications', id), { readAt: serverTimestamp() });

export async function markAllNotificationsRead(notifications) {
  const unread = notifications.filter(item => !item.readAt);
  if (!unread.length) return;
  const batch = writeBatch(db);
  unread.slice(0, 450).forEach(item => batch.update(doc(db, 'notifications', item.id), { readAt: serverTimestamp() }));
  await batch.commit();
}

// What the customer is told when an application moves to a status. "Completed" never claims government approval.
const STATUS_TEXT = {
  'Under review': 'SevaPoint has started checking your request.',
  'Action required': 'SevaPoint needs something from you to continue.',
  'Accepted for processing': 'Your request has been accepted and will be processed.',
  'In progress': 'Work on your request has started.',
  Completed: 'SevaPoint has finished its work on your request.',
  Closed: 'Your request is now closed.',
  Rejected: 'Your request could not be taken forward.',
  Cancelled: 'Your request has been cancelled.',
};

/** Notification for a status change or a new message from the team. */
export function notifyApplicationUpdate(application, { status, message, statusChanged }) {
  const reference = application.referenceNo || application.reference;
  return notify(application.customerId, statusChanged
    ? { type: 'status', title: `${reference}: ${status}`, body: message || STATUS_TEXT[status] || '', applicationId: application.id }
    : { type: 'message', title: `${reference}: new message from SevaPoint`, body: message, applicationId: application.id });
}
