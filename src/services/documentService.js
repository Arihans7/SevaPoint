// Uploaded application documents.
// File details (name, size, status) are always saved in Firestore: applications/{id}/documents.
// The file itself goes to one of two places, chosen by VITE_DOCUMENT_STORAGE in .env.local:
//   "local"    → this browser's IndexedDB (no Blaze plan needed; admin can only open it on the same browser)
//   "firebase" → Cloud Storage (needs the Blaze plan and a Storage bucket)
import { collection, doc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { db, firebaseApp } from '../firebase/config';
import { getStoredApplicationDocument, saveLocalDocument } from '../lib/documentStore';
import { DOCUMENT_KINDS, kindLabel } from '../lib/documentKinds';
import { safeFileName, sniffFileType } from '../lib/fileSignature';
import { fromDoc } from './helpers';

export const DOCUMENT_STORAGE = import.meta.env.VITE_DOCUMENT_STORAGE === 'firebase' ? 'firebase' : 'local';

// Limits, kept small so storage and bandwidth stay light (T-18):
// - 10 files per application (one per required document plus a few extra);
// - 5 MB per file: enough for a clear scanned PDF; photos are shrunk in the browser before upload;
// - 20 MB for the whole application, so even 10 files cannot add up to a heavy request.
export const MAX_FILES = 10;
export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const MAX_FILE_SIZE_TEXT = '5 MB';
export const MAX_TOTAL_SIZE = 20 * 1024 * 1024;
export const MAX_TOTAL_SIZE_TEXT = '20 MB';
const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png'];
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

/** "1.4 MB", "320 KB". */
export const formatFileSize = (bytes = 0) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

const isAllowedType = (file) => {
  const extension = file.name.split('.').pop()?.toLowerCase();
  return ALLOWED_EXTENSIONS.includes(extension) && (!file.type || ALLOWED_TYPES.includes(file.type));
};

/** Returns an error message for the first invalid file, or null when all files are acceptable. */
export function validateFiles(files) {
  if (files.length > MAX_FILES) return `Please select no more than ${MAX_FILES} documents per application.`;
  const invalid = files.find(file => !isAllowedType(file));
  if (invalid) return `${invalid.name} is not a supported file. Please upload PDF, JPG or PNG files only.`;
  const oversized = files.find(file => file.size > MAX_FILE_SIZE);
  if (oversized) {
    return oversized.type === 'application/pdf'
      ? `${oversized.name} is ${formatFileSize(oversized.size)}. PDFs can be up to ${MAX_FILE_SIZE_TEXT}: scan it again in black and white or at a lower quality, or bring it to the centre.`
      : `${oversized.name} is larger than ${MAX_FILE_SIZE_TEXT}. Please choose a smaller file.`;
  }
  const total = files.reduce((sum, file) => sum + (file.size || 0), 0);
  if (total > MAX_TOTAL_SIZE) return `All files together are ${formatFileSize(total)}. One application can have up to ${MAX_TOTAL_SIZE_TEXT} in total.`;
  return null;
}

// Photos from a phone camera are often 3–8 MB. They are redrawn in the browser at most 2000 px on the
// long side as a JPEG: still sharp enough to read every word, usually 300 KB–1 MB.
const MAX_IMAGE_SIDE = 2000;
const SHRINK_ABOVE = 700 * 1024;

async function shrinkImage(file) {
  if (!['image/jpeg', 'image/png'].includes(file.type) || typeof document === 'undefined') return file;
  let bitmap;
  try { bitmap = await createImageBitmap(file); } catch { return file; }
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= SHRINK_ABOVE) { bitmap.close?.(); return file; }
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff'; // a transparent PNG would otherwise turn black as a JPEG
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.82));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/.(png|jpe?g)$/i, '') + '.jpg', { type: 'image/jpeg', lastModified: Date.now() });
}

// Every file is checked by its first bytes: a web page or program renamed to ".pdf" is refused,
// and the stored type is the real one (never what the browser or the name claims).
async function verifyContent(files) {
  const checked = [];
  for (const file of files) {
    const head = new Uint8Array(await file.slice(0, 1100).arrayBuffer());
    const type = sniffFileType(head);
    if (!type) return { error: `${file.name} does not look like a real PDF, JPG or PNG file. Please scan or save it again.` };
    checked.push(file.type === type ? file : new File([file], file.name, { type, lastModified: file.lastModified }));
  }
  return { files: checked };
}

/**
 * Checks the type, shrinks photos, then checks the size. Returns { files } or { error }.
 * Use it when the customer picks files, so they see the final size before saving.
 */
export async function prepareFiles(list) {
  const files = Array.from(list || []);
  const invalid = files.find(file => !isAllowedType(file));
  if (invalid) return { error: `${invalid.name} is not a supported file. Please upload PDF, JPG or PNG files only.` };
  const real = await verifyContent(files);
  if (real.error) return real;
  const ready = await Promise.all(real.files.map(shrinkImage));
  const error = validateFiles(ready);
  return error ? { error } : { files: ready };
}

/** Last check before anything is stored, whoever calls the upload. Returns the verified files or throws. */
async function checkBeforeStoring(files) {
  const error = validateFiles(files);
  if (error) throw new Error(error);
  const real = await verifyContent(files);
  if (real.error) throw new Error(real.error);
  return real.files;
}

async function putInCloudStorage(path, file) {
  const { getStorage, ref: storageRef, uploadBytes } = await import('firebase/storage');
  await uploadBytes(storageRef(getStorage(firebaseApp), path), file, { contentType: file.type });
}

// ---- Saved documents (My profile → My documents): users/{uid}/documents ----
// Uploaded once, reused on every application. Replacing or removing one only hides it here: applications
// that already used the file keep it, so the centre's work is never broken. Files are never overwritten.

const savedCache = new Map(); // uid → Promise<list>, so the profile and apply pages share one read

/** The customer's current saved documents, newest first. */
export function listSavedDocuments(uid, { fresh = false } = {}) {
  if (!uid) return Promise.resolve([]);
  if (fresh || !savedCache.has(uid)) {
    const request = getDocs(query(collection(db, 'users', uid, 'documents'), where('status', '==', 'active')))
      .then(snapshot => snapshot.docs.map(fromDoc).sort((a, b) => (b.uploadedAt?.getTime?.() || 0) - (a.uploadedAt?.getTime?.() || 0)));
    request.catch(() => savedCache.delete(uid));
    savedCache.set(uid, request);
  }
  return savedCache.get(uid);
}

/** Saves one file as the customer's document of this kind; an older one of the same kind is replaced. */
export async function saveProfileDocument(uid, kind, file) {
  if (!uid) throw new Error('Please sign in again.');
  if (!DOCUMENT_KINDS.some(item => item.id === kind)) throw new Error('Choose which document this is.');
  const [checked] = await checkBeforeStoring([file]);
  const ref = doc(collection(db, 'users', uid, 'documents'));
  let location;
  if (DOCUMENT_STORAGE === 'firebase') {
    const path = `users/${uid}/documents/${ref.id}-${safeFileName(checked.name)}`;
    await putInCloudStorage(path, checked);
    location = { storage: 'firebase', storagePath: path };
  } else {
    location = { storage: 'local', localId: await saveLocalDocument(`USER-${uid}-${ref.id}`, checked, uid) };
  }
  const record = { kind, label: kindLabel(kind), name: checked.name.slice(0, 200), type: checked.type, size: checked.size, ...location, status: 'active', uploadedAt: serverTimestamp() };
  const previous = (await listSavedDocuments(uid)).filter(item => item.kind === kind);
  await setDoc(ref, record);
  await Promise.all(previous.map(item => removeSavedDocument(uid, item.id, { keepCache: true })));
  savedCache.delete(uid);
  return { id: ref.id, ...record, uploadedAt: new Date() };
}

/** Hides a saved document from My documents (applications that used it keep their copy of the link). */
export async function removeSavedDocument(uid, id, { keepCache = false } = {}) {
  await updateDoc(doc(db, 'users', uid, 'documents', id), { status: 'removed', removedAt: serverTimestamp() });
  if (!keepCache) savedCache.delete(uid);
}

// ---- Application documents: applications/{id}/documents ----

/**
 * Stores the files and records each one under applications/{applicationId}/documents.
 * `items` are Files or
 *   { file, docType }               a file for this application only;
 *   { file, docType, saveAs: kind } also saved to the customer's My documents (stored once, linked here);
 *   { saved, docType }              a saved document reused (only a link is written, no new upload).
 * Any item may carry `replaces`: the id of the rejected file it is a new copy of (T-23).
 */
export async function uploadDocuments(applicationId, items, uploadedBy) {
  if (!items.length) return [];
  const normalised = items.map(item => (item instanceof File ? { file: item, docType: '' } : item));
  const plain = normalised.filter(item => item.file);
  const verified = await checkBeforeStoring(plain.map(item => item.file));
  plain.forEach((item, index) => { item.file = verified[index]; });
  const documentsRef = collection(db, 'applications', applicationId, 'documents');

  const records = [];
  for (const item of normalised) {
    let saved = item.saved || null;
    if (item.file && item.saveAs) saved = await saveProfileDocument(uploadedBy, item.saveAs, item.file);
    const ref = doc(documentsRef);
    let location;
    let file = item.file;
    if (saved) {
      location = saved.storage === 'firebase' ? { storage: 'firebase', storagePath: saved.storagePath } : { storage: 'local', localId: saved.localId };
      location.savedDocId = saved.id;
      file = { name: saved.name, type: saved.type, size: saved.size };
    } else if (DOCUMENT_STORAGE === 'firebase') {
      const path = `applications/${applicationId}/${ref.id}-${safeFileName(file.name)}`;
      await putInCloudStorage(path, file);
      location = { storage: 'firebase', storagePath: path };
    } else {
      location = { storage: 'local', localId: await saveLocalDocument(`${applicationId}-DOC-${ref.id}`, file, uploadedBy) };
    }
    const record = {
      name: String(file.name).slice(0, 200),
      docType: String(item.docType || '').slice(0, 300),
      type: file.type,
      size: file.size,
      ...location,
      status: 'Uploaded',
      kind: 'customer',
      ...(item.replaces ? { replaces: String(item.replaces) } : {}),
      uploadedBy,
      uploadedAt: serverTimestamp(),
    };
    await setDoc(ref, record);
    records.push({ id: ref.id, ...record });
  }
  return records;
}

/**
 * Staff: a final file for the customer (certificate, receipt), kind "result". Cloud Storage keeps it under
 * final/{appId}/ (storage.rules already let only staff write there and only staff or the owner read it).
 * In "local" mode it stays in this browser, so the customer can open it only after the switch to Cloud Storage.
 */
export async function uploadResultDocument(applicationId, file, label, uploadedBy) {
  const [verified] = await checkBeforeStoring([file]);
  const ref = doc(collection(db, 'applications', applicationId, 'documents'));
  let location;
  if (DOCUMENT_STORAGE === 'firebase') {
    const path = `final/${applicationId}/${ref.id}-${safeFileName(verified.name)}`;
    await putInCloudStorage(path, verified);
    location = { storage: 'firebase', storagePath: path };
  } else {
    location = { storage: 'local', localId: await saveLocalDocument(`${applicationId}-RES-${ref.id}`, verified, uploadedBy) };
  }
  const record = {
    name: String(verified.name).slice(0, 200),
    docType: String(label || '').trim().slice(0, 300) || 'Result document',
    type: verified.type,
    size: verified.size,
    ...location,
    status: 'Uploaded',
    kind: 'result',
    uploadedBy,
    uploadedAt: serverTimestamp(),
  };
  await setDoc(ref, record);
  return { id: ref.id, ...record };
}

export async function listDocuments(applicationId) {
  const snapshot = await getDocs(collection(db, 'applications', applicationId, 'documents'));
  return snapshot.docs.map(fromDoc);
}

const ALLOWED_VIEW_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

async function fetchFile(info) {
  if (info.storage === 'firebase') {
    // getBlob goes through storage.rules on every read. No public download link (with a token anyone
    // could reuse) is ever created.
    const { getBlob, getStorage, ref: storageRef } = await import('firebase/storage');
    return getBlob(storageRef(getStorage(firebaseApp), info.storagePath));
  }
  const stored = await getStoredApplicationDocument(info.localId);
  if (!stored?.blob) throw new Error('This file was uploaded from another browser or device. In development mode a file stays in the browser it was uploaded from (a different browser, Chrome profile or Incognito window cannot see it). It will open everywhere once Cloud Storage is turned on.');
  return stored.blob;
}

/**
 * Opens a document in a new tab (`download: false`) or saves it (`download: true`).
 * Call it straight from a click: the tab is opened first so pop-up blockers allow it.
 */
export async function openDocument(info, { download = false } = {}) {
  const tab = download ? null : window.open('', '_blank');
  if (tab) tab.opener = null;
  try {
    const blob = await fetchFile(info);
    // Shown only as PDF or image, whatever the stored record says.
    const type = ALLOWED_VIEW_TYPES.includes(info.type) ? info.type : 'application/octet-stream';
    const url = URL.createObjectURL(new Blob([blob], { type }));
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    if (tab && type !== 'application/octet-stream') { tab.location.href = url; return; }
    tab?.close();
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = safeFileName(info.name || 'document');
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } catch (error) {
    tab?.close();
    throw error;
  }
}
