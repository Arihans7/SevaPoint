// Light spam protection for the public enquiry form (no login, no reCAPTCHA yet).
// Stops accidental double sends and simple bots; real protection comes with App Check.

export const COOLDOWN_SECONDS = 60;
const MIN_FILL_MS = 3000;

/** Seconds to wait before this browser can send another enquiry (0 = can send). */
export function cooldownLeft(lastSentAt, now = Date.now()) {
  const last = Number(lastSentAt);
  if (!Number.isFinite(last) || last <= 0 || last > now) return 0;
  return Math.max(0, Math.ceil((last + COOLDOWN_SECONDS * 1000 - now) / 1000));
}

/** True when the form was sent faster than a person can fill it in. */
export function looksAutomated(openedAt, sentAt = Date.now()) {
  return Number.isFinite(openedAt) && sentAt - openedAt < MIN_FILL_MS;
}
