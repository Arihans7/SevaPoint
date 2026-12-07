// Upload safety: the real file type is read from the first bytes, not trusted from the name or the browser.
// A web page or script renamed to "aadhaar.pdf" is refused before it is stored.

const startsWith = (bytes, signature, at = 0) => signature.every((value, index) => bytes[at + index] === value);
const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-

/** 'application/pdf' | 'image/jpeg' | 'image/png' from the file's first bytes, or null for anything else. */
export function sniffFileType(bytes) {
  if (!bytes || bytes.length < 4) return null;
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  // The PDF header may follow a few stray bytes (allowed within the first 1024).
  const limit = Math.min(bytes.length - PDF.length, 1024);
  for (let at = 0; at <= limit; at += 1) if (startsWith(bytes, PDF, at)) return 'application/pdf';
  return null;
}

/** A plain storage/download file name: letters, digits, dot, dash, underscore; no folders; at most 80 characters. */
export function safeFileName(name) {
  const base = String(name || '').split(/[\/]/).filter(Boolean).slice(-2).join('_');
  const clean = base.replace(/[^\w.-]+/g, '_').replace(/^[._]+/, '').slice(-80);
  return clean || 'document';
}
