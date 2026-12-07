// Links typed in by staff (notice links, map link) open only if they are plain web addresses.

/** Returns the trimmed URL when it is an absolute http(s) address, otherwise ''. Blocks javascript:, data: and the like. */
export function safeExternalUrl(value) {
  const text = String(value ?? '').trim();
  if (!/^https?:\/\//i.test(text)) return '';
  try {
    const url = new URL(text);
    return url.protocol === 'https:' || url.protocol === 'http:' ? text : '';
  } catch {
    return '';
  }
}
