// Append-only audit log (PRD §6.10). Never put passwords, OTPs or document contents in `details`.
// DEV NOTE: written from the browser for now; in production this should move to Cloud Functions.
import { addDoc, collection, getDocs, limit, orderBy, query, serverTimestamp, startAfter, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { fromDoc } from './helpers';

export const AUDIT_PAGE_SIZE = 50;

/**
 * Superadmin: one page of the audit log, newest first (T-32). Filters: action, actorId, from/to (Dates, `to` exclusive).
 * Pass the returned `cursor` as `after` for the next page. Reads only one page, never the whole log.
 */
export async function listAuditLogs({ action = '', actorId = '', from = null, to = null, after = null } = {}) {
  const parts = [];
  if (action) parts.push(where('action', '==', action));
  if (actorId) parts.push(where('actorId', '==', actorId));
  if (from) parts.push(where('at', '>=', from));
  if (to) parts.push(where('at', '<', to));
  parts.push(orderBy('at', 'desc'));
  if (after) parts.push(startAfter(after));
  parts.push(limit(AUDIT_PAGE_SIZE));
  const snapshot = await getDocs(query(collection(db, 'auditLogs'), ...parts));
  return { items: snapshot.docs.map(fromDoc), cursor: snapshot.docs.at(-1) || null, hasMore: snapshot.size === AUDIT_PAGE_SIZE };
}

/** Records an action. Failures are logged but never block the user's action. */
export async function logAction(actor, action, target = {}, details = {}) {
  if (!actor?.uid) return;
  try {
    await addDoc(collection(db, 'auditLogs'), {
      action,
      actorId: actor.uid,
      actorRole: actor.role || 'customer',
      targetType: target.type || '',
      targetId: target.id || '',
      details,
      at: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Audit log entry failed', action, error);
  }
}
