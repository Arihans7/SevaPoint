// Append-only audit log (PRD §6.10). Never put passwords, OTPs or document contents in `details`.
// DEV NOTE: written from the browser for now; in production this should move to Cloud Functions.
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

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
