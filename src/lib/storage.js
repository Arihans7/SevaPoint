// Small URL helper used by the login pages.

/** Only allow same-site relative paths as post-login redirect targets. */
export const safeNextPath = (value) => {
  const path = String(value || '');
  return path.startsWith('/') && !path.startsWith('//') ? path : null;
};
