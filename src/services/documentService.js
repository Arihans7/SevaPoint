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

export const MAX_FILES = 5;
export const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png'];
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

/** Returns an error message for the first invalid file, or null when all files are acceptable. */
export function validateFiles(files) {
  if (files.length > MAX_FILES) return `Please select no more than ${MAX_FILES} documents per application.`;
  const oversized = files.find(file => file.size > MAX_FILE_SIZE);
  if (oversized) return `${oversized.name} is larger than the 10 MB limit. Please choose a smaller file.`;
  const invalid = files.find(file => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    return !ALLOWED_EXTENSIONS.includes(extension) || (file.type && !ALLOWED_TYPES.includes(file.type));
  });
  if (invalid) return `${invalid.name} is not a supported file. Please upload PDF, JPG or PNG files only.`;
  return null;
}

const safeName = (name) => name.replace(/[^\w.\-]+/g, '_').slice(-80);

/** Stores the files and records each one under applications/{applicationId}/documents. */
export async function uploadDocuments(applicationId, files, uploadedBy) {
  if (!files.length) return [];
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
