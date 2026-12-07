/**
 * Browser copy of the public service catalogue, so a page load costs 1 Firestore read
 * (settings/catalog → version) instead of reading every category and service again.
 * The copy is used only while its version matches and it is younger than CATALOG_MAX_AGE_MS.
 * Only public data goes here (no customer data), so it is safe on a shared computer.
 */
export const CATALOG_CACHE_KEY = 'sp:catalog:v1';
// Safety net for changes made outside the admin panel (e.g. in the Firebase Console), which do not bump the version.
export const CATALOG_MAX_AGE_MS = 12 * 60 * 60 * 1000;

const DATE_FIELDS = ['createdAt', 'updatedAt'];
const withoutDates = (item) => Object.fromEntries(Object.entries(item).filter(([key]) => !DATE_FIELDS.includes(key)));

/** The saved { categories, services } if it is for `version` and still fresh, otherwise null. */
export function readCatalogCache(storage, version, now = Date.now()) {
  try {
    const saved = JSON.parse(storage?.getItem(CATALOG_CACHE_KEY) || 'null');
    if (!saved || saved.version !== version || !(now - saved.savedAt <= CATALOG_MAX_AGE_MS)) return null;
    if (!Array.isArray(saved.categories) || !Array.isArray(saved.services)) return null;
    return { categories: saved.categories, services: saved.services };
  } catch {
    return null;
  }
}

/** Saves { categories, services } for `version`. Never throws (private mode or a full storage just means no copy). */
export function writeCatalogCache(storage, version, { categories, services }, now = Date.now()) {
  try {
    storage?.setItem(CATALOG_CACHE_KEY, JSON.stringify({
      version, savedAt: now, categories: categories.map(withoutDates), services: services.map(withoutDates),
    }));
  } catch {
    // ignore
  }
}
