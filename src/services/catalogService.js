// Service catalogue: categories/{id} and services/{id} in Firestore.
// Services are never deleted (PRD §6.5); "remove" sets isVisible: false.
import { collection, doc, getDoc, getDocs, increment, onSnapshot, query, serverTimestamp, where, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';
import { readCatalogCache, writeCatalogCache } from '../lib/catalogCache';
import { getRequiredDocuments, retiredServices, services as defaultCategories, slugify } from '../data/services';
import { fromDoc } from './helpers';
import { logAction } from './auditService';

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.title || a.name).localeCompare(String(b.title || b.name));

/** Full service record for a new service name (Task 2 data model). Prices stay null until the client confirms them. */
const newServiceRecord = ({ name, category, order }) => ({
  code: '',
  slug: slugify(name),
  name,
  categoryId: category.id,
  categoryTitle: category.title,
  shortDescription: '',
  fullDescription: '',
  serviceCharge: null,
  governmentFee: null,
  documents: getRequiredDocuments(name),
  eligibility: '',
  instructions: [],
  processingTime: '',
  processingDays: null,
  dependsOnGovtOffice: true,
  isOpen: true,
  isVisible: true,
  popular: false,
  order,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

/** The built-in catalogue in the same shape watchCatalog returns (used before Firestore is seeded). */
export const defaultCatalog = () => defaultCategories.map((category, index) => ({
  id: category.slug,
  slug: category.slug,
  title: category.title,
  text: category.text,
  tag: category.tag,
  iconName: category.iconName,
  order: index + 1,
  items: category.items,
  services: category.items.map((name, order) => ({
    id: slugify(name), slug: slugify(name), name, categoryId: category.slug, categoryTitle: category.title, order: order + 1,
    documents: getRequiredDocuments(name), isOpen: true, dependsOnGovtOffice: true, serviceCharge: null, governmentFee: null,
  })),
}));

/**
 * Live catalogue. Calls callback({ categories, seeded }) on every change.
 * Only visible categories and services are included; `items` is the list of service names.
 */
export function watchCatalog(callback, onError) {
  const emit = ({ categories: categoryDocs, services: serviceDocs }) => {
    if (!categoryDocs.length) { callback({ categories: defaultCatalog(), seeded: false }); return; }
    const visibleServices = serviceDocs.filter(service => service.isVisible !== false).sort(byOrder);
    const categories = categoryDocs
      .filter(category => category.isVisible !== false)
      .sort(byOrder)
      .map(category => {
        const services = visibleServices.filter(service => service.categoryId === category.id);
        return { ...category, text: category.description, services, items: services.map(service => service.name) };
      });
    callback({ categories, seeded: true });
  };
  return watchCatalogDocs(emit, onError);
}

/**
 * Raw category and service docs (hidden ones included), kept up to date.
 * Quota: only settings/catalog is watched (1 read). The full lists are read again only when an admin
 * change bumps its version, or the browser copy is older than CATALOG_MAX_AGE_MS.
 */
function watchCatalogDocs(onData, onError) {
  let stopped = false;
  let shownVersion;
  const stop = onSnapshot(doc(db, 'settings', 'catalog'), snapshot => {
    const version = snapshot.exists() ? Number(snapshot.data().version) || 0 : 0;
    if (version === shownVersion) return;
    shownVersion = version;
    loadCatalog(version)
      .then(data => { if (!stopped && shownVersion === version) onData(data); })
      .catch(error => { if (!stopped) onError?.(error); });
  }, onError);
  return () => { stopped = true; stop(); };
}

const browserStorage = () => (typeof localStorage === 'undefined' ? undefined : localStorage);
// One fetch per version even if several listeners ask at once (React StrictMode mounts twice in development).
const catalogFetches = new Map();
function loadCatalog(version) {
  const cached = readCatalogCache(browserStorage(), version);
  if (cached) return Promise.resolve(cached);
  if (!catalogFetches.has(version)) {
    const fetching = Promise.all([getDocs(collection(db, 'categories')), getDocs(collection(db, 'services'))])
      .then(([categories, services]) => {
        const data = { categories: categories.docs.map(fromDoc), services: services.docs.map(fromDoc) };
        writeCatalogCache(browserStorage(), version, data);
        return data;
      })
      .finally(() => catalogFetches.delete(version));
    catalogFetches.set(version, fetching);
  }
  return catalogFetches.get(version);
}

/** Tells every open browser that the catalogue changed (they re-read it once). Add to each admin catalogue write. */
const bumpCatalogVersion = (batch) => batch.set(doc(db, 'settings', 'catalog'), { version: increment(1), updatedAt: serverTimestamp() }, { merge: true });
/** One catalogue write plus the version bump, saved together. */
const commitWithBump = (write) => { const batch = writeBatch(db); write(batch); bumpCatalogVersion(batch); return batch.commit(); };

/** Admin: copies the built-in catalogue (src/data/services.js) into Firestore. Safe to run once. */
export async function importDefaultCatalog() {
  const batch = writeBatch(db);
  const usedServiceIds = new Set();
  defaultCategories.forEach((category, categoryIndex) => {
    batch.set(doc(db, 'categories', category.slug), {
      slug: category.slug,
      title: category.title,
      description: category.text,
      tag: category.tag,
      iconName: category.iconName,
      order: categoryIndex + 1,
      isVisible: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    category.items.forEach((name, index) => {
      let id = slugify(name);
      if (usedServiceIds.has(id)) id = `${id}-${category.slug}`;
      usedServiceIds.add(id);
      batch.set(doc(db, 'services', id), newServiceRecord({ name, category: { id: category.slug, title: category.title }, order: index + 1 }));
    });
  });
  // Start the application reference counter if it does not exist yet.
  const counterRef = doc(db, 'counters', 'applications');
  if (!(await getDoc(counterRef)).exists()) batch.set(counterRef, { lastNumber: 0 });
  bumpCatalogVersion(batch);
  await batch.commit();
  return usedServiceIds.size;
}

/**
 * Admin: brings an already-imported database up to date with the built-in catalogue.
 * Adds missing categories and services (appended after the existing ones) and hides retired services.
 * Never overwrites an existing category or service, so prices and admin edits are kept.
 * @returns {{ categories: number, services: number, hidden: number }} how many were added / hidden
 */
export async function syncDefaultCatalog() {
  const [categorySnap, serviceSnap] = await Promise.all([getDocs(collection(db, 'categories')), getDocs(collection(db, 'services'))]);
  const categories = new Map(categorySnap.docs.map(item => [item.id, item.data()]));
  const services = new Map(serviceSnap.docs.map(item => [item.id, item.data()]));
  const maxOrder = (values) => values.reduce((max, value) => Math.max(max, Number(value.order) || 0), 0);
  const writes = [];
  const added = { categories: 0, services: 0, hidden: 0 };
  let categoryOrder = maxOrder([...categories.values()]);

  for (const category of defaultCategories) {
    if (!categories.has(category.slug)) {
      categoryOrder += 1;
      writes.push(batch => batch.set(doc(db, 'categories', category.slug), {
        slug: category.slug, title: category.title, description: category.text, tag: category.tag, iconName: category.iconName,
        order: categoryOrder, isVisible: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      }));
      added.categories += 1;
    }
    let serviceOrder = maxOrder([...services.values()].filter(service => service.categoryId === category.slug));
    for (const name of category.items) {
      const id = slugify(name);
      if (services.has(id)) continue;
      serviceOrder += 1;
      services.set(id, { categoryId: category.slug, order: serviceOrder });
      writes.push(batch => batch.set(doc(db, 'services', id), newServiceRecord({ name, category: { id: category.slug, title: category.title }, order: serviceOrder })));
      added.services += 1;
    }
  }
  for (const name of retiredServices) {
    const id = slugify(name);
    if (services.get(id)?.isVisible === false || !serviceSnap.docs.some(item => item.id === id)) continue;
    writes.push(batch => batch.update(doc(db, 'services', id), { isVisible: false, updatedAt: serverTimestamp() }));
    added.hidden += 1;
  }

  if (!writes.length) return added;
  // A Firestore batch takes at most 500 writes; the last one also bumps the catalogue version.
  for (let start = 0; start < writes.length; start += 400) {
    const batch = writeBatch(db);
    writes.slice(start, start + 400).forEach(write => write(batch));
    if (start + 400 >= writes.length) bumpCatalogVersion(batch);
    await batch.commit();
  }
  return added;
}

/** Admin: adds a service to a category. Re-shows it if a hidden service with the same id exists. */
export async function addService(category, name) {
  const id = slugify(name);
  const ref = doc(db, 'services', id);
  const existing = await getDoc(ref);
  if (existing.exists() && existing.data().isVisible !== false) throw new Error('This service already exists.');
  if (existing.exists()) {
    await commitWithBump(batch => batch.update(ref, { isVisible: true, categoryId: category.id, categoryTitle: category.title, updatedAt: serverTimestamp() }));
    return id;
  }
  await commitWithBump(batch => batch.set(ref, newServiceRecord({ name, category, order: (category.services?.length || 0) + 1 })));
  return id;
}

/** Admin: creates a category with its first service. */
export async function addCategory({ title, description, tag, firstService }, existingCount) {
  const category = { id: slugify(title), title };
  const ref = doc(db, 'categories', category.id);
  if ((await getDoc(ref)).exists()) throw new Error('A category with this name already exists.');
  await commitWithBump(batch => batch.set(ref, {
    slug: category.id, title, description, tag: tag || 'Custom', iconName: 'FileText',
    order: existingCount + 1, isVisible: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));
  await addService({ ...category, services: [] }, firstService);
}

/** Admin: hides a service from the public site (it is kept for existing applications). */
export const hideService = (serviceId) => commitWithBump(batch => batch.update(doc(db, 'services', serviceId), { isVisible: false, updatedAt: serverTimestamp() }));

/** Admin: hides a category and its services from the public site. */
export async function hideCategory(category) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'categories', category.id), { isVisible: false, updatedAt: serverTimestamp() });
  category.services.forEach(service => batch.update(doc(db, 'services', service.id), { isVisible: false, updatedAt: serverTimestamp() }));
  bumpCatalogVersion(batch);
  await batch.commit();
}

// ---------- Admin: full service details (T-02) ----------

/** Admin: every service and category, hidden ones included. Calls callback({ services, categories }). */
export function watchCatalogForAdmin(callback, onError) {
  // Same versioned copy as the public site: every admin save bumps the version, so this refreshes after it.
  return watchCatalogDocs(({ services, categories }) => callback({ services: [...services].sort(byOrder), categories: [...categories].sort(byOrder) }), onError);
}

/** Admin: one service, hidden or not. */
export const getService = async (id) => fromDoc(await getDoc(doc(db, 'services', id)));

/** Editable service fields; anything else in `values` is ignored. */
const SERVICE_FIELDS = ['code', 'name', 'slug', 'categoryId', 'categoryTitle', 'shortDescription', 'fullDescription', 'serviceCharge', 'governmentFee',
  'documents', 'eligibility', 'instructions', 'processingTime', 'processingDays', 'dependsOnGovtOffice', 'isOpen', 'isVisible', 'popular', 'order',
  'formFields', 'formVersion'];

/**
 * Admin: saves a service. A changed charge or fee is written to services/{id}/priceHistory, and the change is audit-logged.
 * Old applications keep the price they were submitted with (it is copied into the application).
 */
export async function updateService(service, values, actor) {
  const changes = Object.fromEntries(SERVICE_FIELDS.filter(key => key in values).map(key => [key, values[key]]));
  if (changes.slug && changes.slug !== service.slug) {
    const clash = await getDocs(query(collection(db, 'services'), where('slug', '==', changes.slug)));
    if (clash.docs.some(item => item.id !== service.id)) throw new Error('Another service already uses this web address (slug). Please choose a different one.');
  }
  const priceChanged = (changes.serviceCharge ?? null) !== (service.serviceCharge ?? null) || (changes.governmentFee ?? null) !== (service.governmentFee ?? null);
  const batch = writeBatch(db);
  batch.update(doc(db, 'services', service.id), { ...changes, updatedAt: serverTimestamp() });
  if (priceChanged) {
    batch.set(doc(collection(db, 'services', service.id, 'priceHistory')), {
      oldServiceCharge: service.serviceCharge ?? null,
      newServiceCharge: changes.serviceCharge ?? null,
      oldGovernmentFee: service.governmentFee ?? null,
      newGovernmentFee: changes.governmentFee ?? null,
      changedBy: actor?.uid || '',
      changedAt: serverTimestamp(),
    });
  }
  bumpCatalogVersion(batch);
  await batch.commit();
  logAction(actor, priceChanged ? 'service.price_changed' : 'service.updated', { type: 'service', id: service.id },
    priceChanged ? { serviceCharge: [service.serviceCharge ?? null, changes.serviceCharge ?? null], governmentFee: [service.governmentFee ?? null, changes.governmentFee ?? null] } : {});
}

/** Admin: price changes of a service, newest first. */
export async function listPriceHistory(serviceId) {
  const snapshot = await getDocs(collection(db, 'services', serviceId, 'priceHistory'));
  return snapshot.docs.map(fromDoc).sort((a, b) => (b.changedAt?.getTime?.() || 0) - (a.changedAt?.getTime?.() || 0));
}

/** Admin: saves a category's details. Renaming also updates categoryTitle on its services. */
export async function updateCategory(category, values, services, actor) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'categories', category.id), {
    title: values.title, description: values.description, tag: values.tag, order: values.order, isVisible: values.isVisible, updatedAt: serverTimestamp(),
  });
  if (values.title !== category.title) {
    services.filter(service => service.categoryId === category.id)
      .forEach(service => batch.update(doc(db, 'services', service.id), { categoryTitle: values.title, updatedAt: serverTimestamp() }));
  }
  bumpCatalogVersion(batch);
  await batch.commit();
  logAction(actor, 'category.updated', { type: 'category', id: category.id });
}

/** Admin: shows a hidden service on the website again. */
export const showService = (serviceId) => commitWithBump(batch => batch.update(doc(db, 'services', serviceId), { isVisible: true, updatedAt: serverTimestamp() }));
