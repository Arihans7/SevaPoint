import React, { useState } from 'react';
import { Download, Eye } from 'lucide-react';
import { openDocument } from '../services/documentService';
import { friendlyError } from '../services/helpers';

/** View (new tab) and Download buttons for one stored document. Errors go to `onError(text)`. */
export default function DocumentButtons({ file, onError, onOpened }) {
  const [busy, setBusy] = useState('');
  const run = (download) => async () => {
    setBusy(download ? 'download' : 'view');
    onError?.('');
    try {
      await openDocument(file, { download });
      onOpened?.(download);
    } catch (error) {
      onError?.(friendlyError(error));
    } finally {
      setBusy('');
    }
  };
  return (
    <span className="doc-buttons">
      <button type="button" className="doc-button" onClick={run(false)} disabled={Boolean(busy)} aria-label={`View ${file.name}`}><Eye size={14} aria-hidden="true"/> {busy === 'view' ? 'Opening…' : 'View'}</button>
      <button type="button" className="doc-button" onClick={run(true)} disabled={Boolean(busy)} aria-label={`Download ${file.name}`}><Download size={14} aria-hidden="true"/> {busy === 'download' ? 'Saving…' : 'Download'}</button>
    </span>
  );
}
