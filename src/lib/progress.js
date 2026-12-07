// Customer progress bar: the five steps a request moves through.
export const STEPS = ['Submitted', 'Under review', 'Accepted for processing', 'In progress', 'Completed'];
export const SHORT = { 'Accepted for processing': 'Accepted' };

/** Position of `status` on the bar, or -1 for drafts and ended requests (no bar). */
export const stepIndex = (status) => {
  if (['Cancelled', 'Rejected', 'Draft'].includes(status)) return -1;
  if (status === 'Action required') return STEPS.indexOf('Under review');
  if (status === 'Closed') return STEPS.length - 1;
  return Math.max(0, STEPS.indexOf(status));
};

/** One line for the small bar in lists, e.g. "Step 2 of 5 · Under review · Next: Accepted". */
export function progressNote(status) {
  const index = stepIndex(status);
  if (index < 0) return '';
  const head = `Step ${index + 1} of ${STEPS.length}`;
  if (status === 'Action required') return `${head} · Waiting for your reply`;
  const next = STEPS[index + 1];
  return `${head} · ${STEPS[index]}${next ? ` · Next: ${SHORT[next] || next}` : ''}`;
}
