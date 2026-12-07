// Notices / jobs & forms updates: notices/{id} in Firestore (PRD R1-09).
// Dates are stored as 'YYYY-MM-DD' strings, so they never shift with time zones.
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { fromDoc } from './helpers';
import { logAction } from './auditService';

export const NOTICE_CATEGORIES = ['Recruitment', 'Banking', 'Examination', 'Scholarship', 'Government scheme', 'Other'];

/** Today's date as 'YYYY-MM-DD' in the visitor's time zone. */
export const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

/** 'Live' | 'Scheduled' | 'Expired' | 'Hidden' for a notice on a given day. */
export function noticeState(notice, today = todayISO()) {
  if (notice.isVisible === false) return 'Hidden';
  if (notice.startDate && notice.startDate > today) return 'Scheduled';
  if (notice.endDate && notice.endDate < today) return 'Expired';
  return 'Live';
}

const byOrderThenNewest = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(b.startDate || '').localeCompare(String(a.startDate || ''));

/** Public: notices that are visible and inside their start/end dates. */
export function watchPublicNotices(callback, onError) {
  // The `isVisible == true` filter is required by the security rules for public reads.
  return onSnapshot(query(collection(db, 'notices'), where('isVisible', '==', true)), snapshot => {
    const today = todayISO();
    callback(snapshot.docs.map(fromDoc).filter(notice => noticeState(notice, today) === 'Live').sort(byOrderThenNewest));
  }, onError);
}

/** Admin: every notice, including hidden, scheduled and expired ones. */
export function watchAllNotices(callback, onError) {
  return onSnapshot(collection(db, 'notices'), snapshot => callback(snapshot.docs.map(fromDoc).sort(byOrderThenNewest)), onError);
}

const NOTICE_FIELDS = ['title', 'category', 'summary', 'link', 'lastDate', 'startDate', 'endDate', 'isVisible', 'order'];
const pick = (values) => Object.fromEntries(NOTICE_FIELDS.filter(key => key in values).map(key => [key, values[key]]));

/** Admin: creates (no id) or updates a notice. Returns its id. */
export async function saveNotice(id, values, actor) {
  if (id) {
    await updateDoc(doc(db, 'notices', id), { ...pick(values), updatedAt: serverTimestamp() });
    logAction(actor, 'notice.updated', { type: 'notice', id });
    return id;
  }
  const ref = await addDoc(collection(db, 'notices'), { ...pick(values), createdBy: actor?.uid || '', createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  logAction(actor, 'notice.created', { type: 'notice', id: ref.id });
  return ref.id;
}

/** Admin: show or hide a notice. */
export async function setNoticeVisible(id, isVisible, actor) {
  await updateDoc(doc(db, 'notices', id), { isVisible, updatedAt: serverTimestamp() });
  logAction(actor, isVisible ? 'notice.shown' : 'notice.hidden', { type: 'notice', id });
}

/** Admin: delete a notice for good (Hide keeps it for later). */
export async function deleteNotice(id, actor) {
  await deleteDoc(doc(db, 'notices', id));
  logAction(actor, 'notice.deleted', { type: 'notice', id });
}
