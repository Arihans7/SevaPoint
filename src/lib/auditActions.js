// Readable names for audit log actions (T-32). Keep in step with the logAction() calls in src/services.
export const AUDIT_ACTIONS = {
  'auth.login': 'Customer logged in',
  'auth.admin_login': 'Staff logged in',
  'application.walk_in_created': 'Walk-in application created',
  'application.status_changed': 'Application status changed',
  'application.assigned': 'Application assigned',
  'document.viewed': 'Document viewed',
  'document.downloaded': 'Document downloaded',
  'document.accepted': 'Document accepted',
  'document.rejected': 'Document rejected',
  'document.replaced': 'Document replaced by customer',
  'document.result_added': 'Final document added',
  'service.updated': 'Service edited',
  'service.price_changed': 'Service price changed',
  'category.updated': 'Category edited',
  'notice.created': 'Notice created',
  'notice.updated': 'Notice edited',
  'notice.shown': 'Notice shown',
  'notice.hidden': 'Notice hidden',
  'notice.deleted': 'Notice deleted',
  'enquiry.status_changed': 'Enquiry status changed',
  'settings.business_updated': 'Business details changed',
  'settings.policies_updated': 'Policies edited',
  'settings.policies_approved': 'Policies approved',
  'user.role_changed': 'Role changed',
  'user.suspended': 'Account suspended',
  'user.activated': 'Account activated',
};

export const auditActionLabel = (action) => AUDIT_ACTIONS[action] || action;

const show = (value) => (value === null || value === undefined || value === '' ? '—' : Array.isArray(value) ? value.join(', ') : typeof value === 'object' ? JSON.stringify(value) : String(value));

/** "from: Submitted · to: Under review". Ids that only a database person would read are left out. */
export function auditDetailsText(details) {
  if (!details || typeof details !== 'object') return '';
  return Object.entries(details)
    .filter(([key]) => !/Id$/.test(key))
    .map(([key, value]) => `${key}: ${show(value)}`)
    .join(' · ')
    .slice(0, 300);
}
