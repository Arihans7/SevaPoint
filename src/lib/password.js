// One rule for every new password (register, change password, staff accounts).
// Long beats complicated: 8+ characters, and not one of the passwords attackers try first.

export const MIN_PASSWORD = 8;
const MAX_PASSWORD = 4096; // Firebase Auth limit

const COMMON = new Set(['password', 'password1', 'password123', '12345678', '123456789', '1234567890', '87654321', 'qwerty123',
  'qwertyuiop', 'abcd1234', 'abc12345', '11223344', 'iloveyou', 'welcome1', 'admin123', 'sevapoint', 'sevapoint1', 'india123']);

/** A message explaining what is wrong with the password, or null when it is acceptable. */
export function passwordProblem(password) {
  const text = String(password || '');
  if (text.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters for your password.`;
  if (text.length > MAX_PASSWORD) return 'This password is too long.';
  if (COMMON.has(text.toLowerCase()) || /^(.)\1+$/.test(text)) return 'This password is too easy to guess. Try a short phrase, for example three words with a number.';
  return null;
}
