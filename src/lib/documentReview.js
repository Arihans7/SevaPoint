// Document review (T-22) and replacement (T-23). A customer file is
//   Uploaded → Accepted | Rejected → (customer uploads a new copy) → Replaced (the old record, kept for history).

export const REVIEW_STATUSES = ['Uploaded', 'Accepted', 'Rejected', 'Replaced'];
export const REJECT_REASONS = ['Not readable / blurry', 'Wrong document', 'Name or details do not match', 'Expired', 'Pages missing'];

/** What the customer sees for each status. */
export const CUSTOMER_DOC_STATUS = { Uploaded: 'Received', Accepted: 'Accepted', Rejected: 'New copy needed', Replaced: 'Replaced' };

/** Files still in use (an old copy that was replaced is history only). */
export const currentDocuments = (list = []) => list.filter(file => file.status !== 'Replaced');
export const rejectedDocuments = (list = []) => list.filter(file => file.status === 'Rejected');

/** The message for the customer listing every file that needs a new copy. */
export function rejectedMessage(list) {
  const rejected = rejectedDocuments(list);
  if (!rejected.length) return '';
  const lines = rejected.map(file => `${file.docType || file.name}${file.reviewNote ? ` (${file.reviewNote})` : ''}`);
  return `Please upload a new copy of: ${lines.join('; ')}. Open this request, press “Replace” next to each one, then send your reply.`.slice(0, 1000);
}

/**
 * Statuses an application moves through when staff reject a file, so the customer is asked for a new copy.
 * Later in the work (accepted, in progress…) the status stays and the customer only gets a message.
 */
export function rejectionSteps(status) {
  if (status === 'Submitted') return ['Under review', 'Action required'];
  if (status === 'Under review') return ['Action required'];
  if (status === 'Action required') return ['Action required'];
  return [];
}
