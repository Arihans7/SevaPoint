import React, { useEffect, useRef, useState } from 'react';
import { FileText, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DOCUMENT_STORAGE, formatFileSize, listSavedDocuments, MAX_FILE_SIZE_TEXT, prepareFiles, removeSavedDocument, saveProfileDocument } from '../services/documentService';
import { formatDateTime, friendlyError } from '../services/helpers';
import { DOCUMENT_KINDS, kindLabel } from '../lib/documentKinds';
import DocumentButtons from '../components/DocumentButtons';
import Skeleton from '../components/Skeleton';

/**
 * My profile → My documents. Common papers saved once and attached automatically when applying.
 * Replacing or removing one never touches requests already sent: they keep the file they used.
 */
export default function MyDocuments() {
  const { currentUser } = useApp();
  const uid = currentUser?.uid;
  const [list, setList] = useState(null);
  const [kind, setKind] = useState('');
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState(null);
  const fileInput = useRef(null);

  const load = (fresh) => listSavedDocuments(uid, { fresh })
    .then(setList)
    .catch(error => { setList([]); setMessage({ type: 'error', text: friendlyError(error) }); });
  useEffect(() => { if (uid) load(false); }, [uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const showError = (text) => setMessage(text ? { type: 'error', text } : null);

  const upload = async (event) => {
    event.preventDefault();
    const picked = fileInput.current?.files?.[0];
    if (!kind) { showError('Choose which document you are saving.'); return; }
    if (!picked) { showError('Choose a file to upload.'); return; }
    const current = list?.find(item => item.kind === kind);
    if (current && !window.confirm(`Replace your saved ${kindLabel(kind)} (${current.name})? Requests you have already sent keep the old file.`)) return;
    setBusy('upload');
    setMessage(null);
    try {
      const { files, error } = await prepareFiles([picked]);
      if (error) { showError(error); return; }
      await saveProfileDocument(uid, kind, files[0]);
      await load(true);
      setKind('');
      if (fileInput.current) fileInput.current.value = '';
      setMessage({ type: 'success', text: `${kindLabel(kind)} saved. It will be attached for you when you apply.` });
    } catch (error) {
      showError(friendlyError(error));
    } finally {
      setBusy('');
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Remove ${item.label} from My documents? Requests you have already sent keep it.`)) return;
    setBusy(item.id);
    setMessage(null);
    try {
      await removeSavedDocument(uid, item.id);
      await load(true);
      setMessage({ type: 'success', text: `${item.label} removed from My documents.` });
    } catch (error) {
      showError(friendlyError(error));
    } finally {
      setBusy('');
    }
  };

  return (
    <section className="cust-card cust-mydocs" id="documents" aria-labelledby="mydocs-title">
      <h3 id="mydocs-title">My documents</h3>
      <p className="cust-empty-line">Save your common papers once: Aadhaar, PAN, photo, signature and more. When you apply for a service, they are attached for you.</p>
      <p className="cust-mydocs-private"><ShieldCheck size={15} aria-hidden="true"/> Private: only you and SevaPoint staff can open them.{DOCUMENT_STORAGE === 'local' ? ' Development mode: files are kept in this browser only.' : ''}</p>

      {list === null && <Skeleton lines={2} label="Loading your documents…"/>}
      {list?.length === 0 && <p className="cust-empty-line">No saved documents yet.</p>}
      {list?.length > 0 && (
        <ul className="cust-doc-list cust-mydocs-list">
          {list.map(item => (
            <li key={item.id}>
              <FileText size={16} aria-hidden="true"/>
              <span><strong>{item.label}</strong><small>{item.name} · {formatFileSize(item.size)} · {formatDateTime(item.uploadedAt)}</small></span>
              <span className="cust-mydocs-actions">
                <DocumentButtons file={item} onError={showError}/>
                <button type="button" className="doc-button is-danger" disabled={Boolean(busy)} onClick={() => remove(item)} aria-label={`Remove ${item.label}`}>{busy === item.id ? 'Removing…' : 'Remove'}</button>
              </span>
            </li>
          ))}
        </ul>
      )}

      <form className="cust-mydocs-add" onSubmit={upload} noValidate>
        <label>Document
          <select value={kind} onChange={event => setKind(event.target.value)}>
            <option value="">Choose…</option>
            {DOCUMENT_KINDS.map(item => <option key={item.id} value={item.id}>{item.label}{list?.some(saved => saved.kind === item.id) ? ' (saved: replace)' : ''}</option>)}
          </select>
        </label>
        <label>File (PDF, JPG or PNG, up to {MAX_FILE_SIZE_TEXT})
          <input ref={fileInput} type="file" accept=".pdf,.jpg,.jpeg,.png"/>
        </label>
        <div className="cust-form-actions"><button className="button button-primary" type="submit" disabled={Boolean(busy) || !uid}>{busy === 'upload' ? 'Saving…' : 'Save document'}</button></div>
      </form>
      {message && <div className={message.type === 'error' ? 'application-error' : 'application-success'} role={message.type === 'error' ? 'alert' : 'status'}>{message.text}</div>}
    </section>
  );
}
