// Business settings: settings/business (address, phone, hours, holidays, About text). Public read, admin write.
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { site } from '../data/site';
import { POLICY_FIELDS } from '../data/policies';
import { fromDoc } from './helpers';
import { logAction } from './auditService';

export const BUSINESS_FIELDS = Object.keys(site);

/** Defaults overlaid with the saved values; empty saved strings fall back to the default. */
const withDefaults = (saved) => {
  const merged = { ...site };
  if (!saved) return merged;
  BUSINESS_FIELDS.forEach(key => {
    const value = saved[key];
    if (Array.isArray(site[key])) merged[key] = Array.isArray(value) ? value : site[key];
    else if (value !== undefined && value !== null && value !== '') merged[key] = value;
    // Fields that are optional by default (empty) may be saved empty on purpose.
    else if (site[key] === '') merged[key] = '';
  });
  merged.updatedAt = saved.updatedAt || null;
  return merged;
};

/** Live business details, always complete (defaults fill gaps). */
export function watchBusinessSettings(callback, onError) {
  return onSnapshot(doc(db, 'settings', 'business'), snapshot => callback(withDefaults(fromDoc(snapshot))), onError);
}

/** Admin: saves business details. */
export async function saveBusinessSettings(values, actor) {
  const clean = Object.fromEntries(BUSINESS_FIELDS.filter(key => key in values).map(key => [key, values[key]]));
  await setDoc(doc(db, 'settings', 'business'), { ...clean, updatedAt: serverTimestamp(), updatedBy: actor?.uid || '' }, { merge: true });
  logAction(actor, 'settings.business_updated', { type: 'settings', id: 'business' });
}

// ---------- Policy details: settings/policies (T-10) ----------

/** Live policy details: { values, approved, updatedAt }. */
export function watchPolicySettings(callback, onError) {
  return onSnapshot(doc(db, 'settings', 'policies'), snapshot => {
    const data = fromDoc(snapshot) || {};
    const values = Object.fromEntries(Object.keys(POLICY_FIELDS).map(key => [key, String(data[key] || '')]));
    callback({ values, approved: data.approved === true, updatedAt: data.updatedAt || null });
  }, onError);
}

/** Admin: saves policy details and the approval flag. */
export async function savePolicySettings(values, approved, actor) {
  const clean = Object.fromEntries(Object.keys(POLICY_FIELDS).map(key => [key, String(values[key] || '').trim()]));
  await setDoc(doc(db, 'settings', 'policies'), { ...clean, approved: !!approved, updatedAt: serverTimestamp(), updatedBy: actor?.uid || '' });
  logAction(actor, approved ? 'settings.policies_approved' : 'settings.policies_updated', { type: 'settings', id: 'policies' });
}

/**
 * The final value for each policy field: saved value, else the business detail it falls back to.
 * Placeholder business values ("[Add …]") do not count as filled.
 */
export function resolvePolicyValues(values, business) {
  return Object.fromEntries(Object.entries(POLICY_FIELDS).map(([key, field]) => {
    const own = values?.[key];
    const fallback = field.from ? business?.[field.from] : '';
    const value = own || (fallback && !/\[[^\]]+\]/.test(fallback) ? fallback : '');
    return [key, value];
  }));
}
