// Demo-only document storage. IndexedDB stores the actual file blobs in this browser.
const DOCUMENT_DB_NAME = 'sevapoint_demo_documents';
const DOCUMENT_STORE_NAME = 'application_documents';

const openDocumentDatabase = () => new Promise((resolve, reject) => {
  if (!('indexedDB' in window)) {
    reject(new Error('This browser does not support local document storage.'));
    return;
  }
  const request = indexedDB.open(DOCUMENT_DB_NAME, 1);
  request.onupgradeneeded = () => {
    const database = request.result;
    if (!database.objectStoreNames.contains(DOCUMENT_STORE_NAME)) {
      database.createObjectStore(DOCUMENT_STORE_NAME, { keyPath: 'id' });
    }
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error || new Error('Could not open local document storage.'));
});

export const saveApplicationDocuments = async (applicationId, files) => {
  if (!files.length) return [];
  const database = await openDocumentDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DOCUMENT_STORE_NAME, 'readwrite');
    const store = transaction.objectStore(DOCUMENT_STORE_NAME);
    const batch = Date.now().toString(36);
    const metadata = files.map((file, index) => {
      // Unique per upload, so adding files to a draft later never overwrites earlier ones.
      const id = `${applicationId}-DOC-${batch}-${index + 1}`;
      store.put({ id, applicationId, fileName: file.name, fileType: file.type || 'application/octet-stream', fileSize: file.size, blob: file });
      return { id, name: file.name, type: file.type || 'application/octet-stream', size: file.size };
    });
    transaction.oncomplete = () => { database.close(); resolve(metadata); };
    transaction.onerror = () => { database.close(); reject(transaction.error || new Error('Could not save the selected documents.')); };
    transaction.onabort = () => { database.close(); reject(transaction.error || new Error('Document storage was interrupted.')); };
  });
};

export const getStoredApplicationDocument = async (documentId) => {
  const database = await openDocumentDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DOCUMENT_STORE_NAME, 'readonly');
    const request = transaction.objectStore(DOCUMENT_STORE_NAME).get(documentId);
    request.onsuccess = () => { database.close(); resolve(request.result || null); };
    request.onerror = () => { database.close(); reject(request.error || new Error('Could not retrieve this document.')); };
  });
};
