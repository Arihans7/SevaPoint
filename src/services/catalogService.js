// Service catalogue: categories/{id} and services/{id} in Firestore.
// Services are never deleted (PRD §6.5); "remove" sets isVisible: false.
import { collection, doc, getDoc, getDocs, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';
import { getRequiredDocuments, services as defaultCategories, slugify } from '../data/services';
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
  let categoryDocs = null;
  let serviceDocs = null;
  const emit = () => {
    if (!categoryDocs || !serviceDocs) return;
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
  const stopCategories = onSnapshot(collection(db, 'categories'), snapshot => { categoryDocs = snapshot.docs.map(fromDoc); emit(); }, onError);
  const stopServices = onSnapshot(collection(db, 'services'), snapshot => { serviceDocs = snapshot.docs.map(fromDoc); emit(); }, onError);
  return () => { stopCategories(); stopServices(); };
}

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
  await batch.commit();
  return usedServiceIds.size;
}

/** Admin: adds a service to a category. Re-shows it if a hidden service with the same id exists. */
export async function addService(category, name) {
  const id = slugify(name);
  const ref = doc(db, 'services', id);
  const existing = await getDoc(ref);
  if (existing.exists() && existing.data().isVisible !== false) throw new Error('This service already exists.');
  if (existing.exists()) {
    await updateDoc(ref, { isVisible: true, categoryId: category.id, categoryTitle: category.title, updatedAt: serverTimestamp() });
    return id;
  }
  await setDoc(ref, newServiceRecord({ name, category, order: (category.services?.length || 0) + 1 }));
  return id;
}

/** Admin: creates a category with its first service. */
export async function addCategory({ title, description, tag, firstService }, existingCount) {
  const category = { id: slugify(title), title };
  const ref = doc(db, 'categories', category.id);
  if ((await getDoc(ref)).exists()) throw new Error('A category with this name already exists.');
  await setDoc(ref, {
    slug: category.id, title, description, tag: tag || 'Custom', iconName: 'FileText',
    order: existingCount + 1, isVisible: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  await addService({ ...category, services: [] }, firstService);
}

/** Admin: hides a service from the public site (it is kept for existing applications). */
export const hideService = (serviceId) => updateDoc(doc(db, 'services', serviceId), { isVisible: false, updatedAt: serverTimestamp() });

/** Admin: hides a category and its services from the public site. */
export async function hideCategory(category) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'categories', category.id), { isVisible: false, updatedAt: serverTimestamp() });
  category.services.forEach(service => batch.update(doc(db, 'services', service.id), { isVisible: false, updatedAt: serverTimestamp() }));
  await batch.commit();
}

// ---------- Admin: full service details (T-02) ----------

/** Admin: every service and category, hidden ones included. Calls callback({ services, categories }). */
export function watchCatalogForAdmin(callback, onError) {
  let services = null;
  let categories = null;
  const emit = () => { if (services && categories) callback({ services: [...services].sort(byOrder), categories: [...categories].sort(byOrder) }); };
  const stopServices = onSnapshot(collection(db, 'services'), snapshot => { services = snapshot.docs.map(fromDoc); emit(); }, onError);
  const stopCategories = onSnapshot(collection(db, 'categories'), snapshot => { categories = snapshot.docs.map(fromDoc); emit(); }, onError);
  return () => { stopServices(); stopCategories(); };
}

/** Admin: one service, hidden or not. */
export const getService = async (id) => fromDoc(await getDoc(doc(db, 'services', id)));

/** Editable service fields; anything else in `values` is ignored. */
const SERVICE_FIELDS = ['code', 'name', 'slug', 'categoryId', 'categoryTitle', 'shortDescription', 'fullDescription', 'serviceCharge', 'governmentFee',
  'documents', 'eligibility', 'instructions', 'processingTime', 'processingDays', 'dependsOnGovtOffice', 'isOpen', 'isVisible', 'popular', 'order'];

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
  await batch.commit();
  logAction(actor, 'category.updated', { type: 'category', id: category.id });
}

/** Admin: shows a hidden service on the website again. */
export const showService = (serviceId) => updateDoc(doc(db, 'services', serviceId), { isVisible: true, updatedAt: serverTimestamp() });
