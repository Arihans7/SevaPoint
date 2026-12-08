// Final result documents (T-24): files the centre gives back to the customer, such as the certificate
// or the department's acknowledgement receipt. Stored with the application's documents as kind "result".

/** Suggested names; staff may type any other. */
export const RESULT_LABELS = ['Certificate', 'Acknowledgement receipt', 'Application copy', 'Payment receipt'];

/** From when staff can add one: once the work has really started, and after it is done. */
export const RESULT_STATUSES = ['Accepted for processing', 'In progress', 'Completed', 'Closed'];

export const isResultDocument = (file) => file?.kind === 'result';
export const canAddResult = (status) => RESULT_STATUSES.includes(status);

/** Splits an application's files into what the customer sent and what the centre gives back. */
export function splitDocuments(list = []) {
  return { submitted: list.filter(file => !isResultDocument(file)), results: list.filter(isResultDocument) };
}
