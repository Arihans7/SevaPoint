// Small URL helper used by the login pages.

/** Only allow same-site relative paths as post-login redirect targets. */
export const safeNextPath = (value) => {
  const path = String(value || '');
  // Must be one path on this site: no "//host", no backslashes (browsers read "/\host" as "//host"),
  // no spaces or control characters (tabs and newlines are stripped by browsers), nothing encoded to hide them.
  if (!path.startsWith('/') || path.startsWith('//') || /[\\\s]|%5c|%2f%2f|%09|%0a|%0d/i.test(path)) return null;
  try {
    return new URL(path, 'https://sevapoint.invalid').origin === 'https://sevapoint.invalid' ? path : null;
  } catch {
    return null;
  }
};
