// Home "Jobs & Forms" panel: notices added in the last few days get a "New" tag and go first.
const NEW_DAYS = 7;
const DAY = 24 * 60 * 60 * 1000;

/** True when the notice was added (or, without that, starts showing) within the last 7 days. */
export function isNewNotice(notice, now = new Date()) {
  let added = notice?.createdAt instanceof Date ? notice.createdAt : null;
  if (!added && notice?.startDate) { const [y, m, d] = notice.startDate.split('-').map(Number); added = new Date(y, m - 1, d); }
  if (!added || Number.isNaN(added.getTime())) return false;
  return now - added <= NEW_DAYS * DAY;
}

/** New notices first; within each half the order is unchanged. */
export const newestFirst = (notices, now = new Date()) => [
  ...notices.filter(n => isNewNotice(n, now)),
  ...notices.filter(n => !isNewNotice(n, now)),
];
