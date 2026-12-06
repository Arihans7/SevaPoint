// Uploaded application documents.
// File details (name, size, status) are always saved in Firestore: applications/{id}/documents.
// The file itself goes to one of two places, chosen by VITE_DOCUMENT_STORAGE in .env.local:
//   "local"    → this browser's IndexedDB (no Blaze plan needed; admin can only open it on the same browser)
//   "firebase" → Cloud Storage (needs the Blaze plan and a Storage bucket)
import { collection, doc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, firebaseApp } from '../firebase/config';
import { getStoredApplicationDocument, saveApplicationDocuments } from '../lib/documentStore';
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

/**
 * Checks the type, shrinks photos, then checks the size. Returns { files } or { error }.
 * Use it when the customer picks files, so they see the final size before saving.
 */
export async function prepareFiles(list) {
  const files = Array.from(list || []);
  const invalid = files.find(file => !isAllowedType(file));
  if (invalid) return { error: `${invalid.name} is not a supported file. Please upload PDF, JPG or PNG files only.` };
  const ready = await Promise.all(files.map(shrinkImage));
  const error = validateFiles(ready);
  return error ? { error } : { files: ready };
}

const safeName = (name) => name.replace(/[^\w.\-]+/g, '_').slice(-80);

/**
 * Stores the files and records each one under applications/{applicationId}/documents.
 * `items` are Files or { file, docType } (docType = which required document it is, e.g. "Identity proof").
 */
export async function uploadDocuments(applicationId, items, uploadedBy) {
  if (!items.length) return [];
  const files = items.map(item => (item instanceof File ? item : item.file));
  const error = validateFiles(files); // last check, whoever calls this
  if (error) throw new Error(error);
  const docTypes = items.map(item => (item instanceof File ? '' : item.docType || ''));
  const documentsRef = collection(db, 'applications', applicationId, 'documents');
  let localCopies = [];
  if (DOCUMENT_STORAGE === 'local') localCopies = await saveApplicationDocuments(applicationId, files);

  const records = [];
  for (const [index, file] of files.entries()) {
    const ref = doc(documentsRef);
    let location;
    if (DOCUMENT_STORAGE === 'firebase') {
      const { getStorage, ref: storageRef, uploadBytes } = await import('firebase/storage');
      const path = `applications/${applicationId}/${ref.id}-${safeName(file.name)}`;
      await uploadBytes(storageRef(getStorage(firebaseApp), path), file, { contentType: file.type });
      location = { storage: 'firebase', storagePath: path };
    } else {
      location = { storage: 'local', localId: localCopies[index].id };
    }
    const record = {
      name: file.name,
      docType: docTypes[index],
      type: file.type || 'application/octet-stream',
      size: file.size,
      ...location,
      status: 'Uploaded',
      kind: 'customer',
      uploadedBy,
      uploadedAt: serverTimestamp(),
    };
    await setDoc(ref, record);
    records.push({ id: ref.id, ...record });
  }
  return records;
}

export async function listDocuments(applicationId) {
  const snapshot = await getDocs(collection(db, 'applications', applicationId, 'documents'));
  return snapshot.docs.map(fromDoc);
}

/** Downloads (local) or opens (Cloud Storage) a document. Throws a readable error if unavailable. */
export async function openDocument(documentInfo) {
  if (documentInfo.storage === 'firebase') {
    const { getDownloadURL, getStorage, ref: storageRef } = await import('firebase/storage');
    const url = await getDownloadURL(storageRef(getStorage(firebaseApp), documentInfo.storagePath));
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  const stored = await getStoredApplicationDocument(documentInfo.localId);
  if (!stored?.blob) {
    throw new Error('This file is stored only in the browser it was uploaded from. Open the admin panel on that browser, or enable Cloud Storage to share files across devices.');
  }
  const url = URL.createObjectURL(stored.blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = stored.fileName || documentInfo.name || 'application-document';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
