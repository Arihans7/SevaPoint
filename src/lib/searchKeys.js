// Search keys for user accounts, so staff can find a customer with one small Firestore query
// (users where searchKeys array-contains <key>) instead of loading every account.
// Pure functions: also used by tests/searchKeys.test.mjs. The rules cap the list at MAX_SEARCH_KEYS.

export const MAX_SEARCH_KEYS = 80;
const MIN_PREFIX = 2;
const MAX_PREFIX = 15;

/** Last 10 digits of an Indian mobile ("+91 98765-43210" → "9876543210"), or the digits if shorter. */
export const mobileDigits = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
};

const nameWords = (value) => String(value || '').toLowerCase().split(/[\s.,'’()-]+/).filter(Boolean);

/** Every key a user can be found by: name-word prefixes, email (whole and before the @), mobile prefixes. */
export function buildSearchKeys({ fullName, email, mobile } = {}) {
  const keys = new Set();
  nameWords(fullName).forEach(word => {
    for (let end = MIN_PREFIX; end <= Math.min(word.length, MAX_PREFIX); end += 1) keys.add(word.slice(0, end));
  });
  const mail = String(email || '').trim().toLowerCase();
  if (mail) { keys.add(mail); keys.add(mail.split('@')[0]); }
  const phone = mobileDigits(mobile);
  if (phone.length >= 4) for (let end = 4; end <= phone.length; end += 1) keys.add(phone.slice(0, end));
  return [...keys].slice(0, MAX_SEARCH_KEYS);
}

/** The one key to ask Firestore for, from what staff typed. Empty when too short to search. */
export function searchKeyFor(text) {
  const needle = String(text || '').trim().toLowerCase();
  if (/^[\d\s+()-]+$/.test(needle)) {
    const raw = needle.replace(/\D/g, '');
    // A full number with +91 or 0 in front: keep the 10-digit mobile.
    const digits = raw.length > 10 ? raw.slice(-10) : raw;
    return digits.length >= 4 ? digits : '';
  }
  if (needle.includes('@')) return needle;
  const longest = nameWords(needle).sort((a, b) => b.length - a.length)[0] || '';
  return longest.length >= MIN_PREFIX ? longest.slice(0, MAX_PREFIX) : '';
}

/** After the query: keep only accounts that match everything typed (all words, any order). */
export function matchesSearch(user, text) {
  const needle = String(text || '').trim().toLowerCase();
  if (!needle) return true;
  if (/^[\d\s+()-]+$/.test(needle)) return mobileDigits(user.mobile).startsWith(searchKeyFor(needle));
  if (needle.includes('@')) return String(user.email || '').toLowerCase() === needle;
  const keys = new Set(buildSearchKeys(user));
  return nameWords(needle).every(word => keys.has(word.slice(0, MAX_PREFIX)));
}

/** True when the stored keys are missing or out of date (old accounts, or a changed name/mobile). */
export function searchKeysStale(user) {
  const stored = Array.isArray(user?.searchKeys) ? user.searchKeys : null;
  if (!stored) return true;
  const fresh = buildSearchKeys(user);
  return fresh.length !== stored.length || fresh.some((key, index) => key !== stored[index]);
}
