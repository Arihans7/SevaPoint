import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { ArrowRight, Check, Database, Eye, EyeOff, FileCheck2, FileText, Pencil, ShieldCheck, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { announceResultDocument, CLOSED_STATUSES, countSubmittedApplications, countSubmittedSince, OPEN_STATUSES, reviewDocument } from '../services/applicationService';
import { startOfToday, startOfWeek, topServices } from '../lib/overviewStats';
import { currentDocuments, REJECT_REASONS } from '../lib/documentReview';
import useOverdue from './useOverdue';
import { addCategory, addService, hideCategory, hideService, importDefaultCatalog, showService, syncDefaultCatalog } from '../services/catalogService';
import { useAdminCatalog } from './AdminServiceEdit';
import { formatRupees } from '../lib/format';
import { DOCUMENT_STORAGE, listDocuments, MAX_FILE_SIZE_TEXT, uploadResultDocument } from '../services/documentService';
import { canAddResult, RESULT_LABELS, splitDocuments } from '../lib/resultDocuments';
import DocumentButtons from '../components/DocumentButtons';
import { logAction } from '../services/auditService';
import { countCustomers, countCustomersSince } from '../services/userService';
import { friendlyError } from '../services/helpers';
import Skeleton from '../components/Skeleton';

const statusClass = (status) => `application-status status-${String(status).toLowerCase().replaceAll(' ', '-')}`;

/** Total submitted applications, counted on the server (the loaded list holds open ones plus the newest page). */
function useSubmittedCount() {
  const [count, setCount] = useState(null);
  useEffect(() => {
    let active = true;
    countSubmittedApplications().then(value => active && setCount(value)).catch(() => active && setCount(null));
    return () => { active = false; };
  }, []);
  return count;
}

/** A number from a count query (1 read); null while loading or if it fails. */
function useCount(load) {
  const [count, setCount] = useState(null);
  useEffect(() => {
    let active = true;
    load().then(value => active && setCount(value)).catch(() => active && setCount(null));
    return () => { active = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return count;
}

/** Number of customer accounts (a count query, not the whole list); returns { count, loading, error }. */
function useCustomerCount() {
  const [state, setState] = useState({ count: 0, loading: true, error: '' });
  useEffect(() => {
    let active = true;
    countCustomers()
      .then(count => active && setState({ count, loading: false, error: '' }))
      .catch(error => active && setState({ count: 0, loading: false, error: friendlyError(error) }));
    return () => { active = false; };
  }, []);
  return state;
}

export function AdminOverview() {
  const { applications, currentUser, dataError } = useApp();
  const { count: customerCount, loading } = useCustomerCount();
  const submitted = applications.filter(item => item.status !== 'Draft');
  const submittedCount = useSubmittedCount();
  const pendingApplications = applications.filter(item => !CLOSED_STATUSES.includes(item.status) && item.status !== 'Draft');
  const clock = useOverdue();
  const overdueCount = applications.filter(item => clock.overdue(item)).length;
  const waitingCount = applications.filter(item => item.status === 'Action required').length;
  const todayCount = useCount(() => countSubmittedSince(startOfToday()));
  const newCustomers = useCount(() => countCustomersSince(startOfWeek()));
  const open = applications.filter(item => OPEN_STATUSES.includes(item.status));
  const mine = open.filter(item => item.assignedTo === currentUser?.uid).length;
  const unassigned = open.filter(item => !item.assignedTo).length;
  const monthAgo = new Date(Date.now() - 30 * 86400000);
  const top = topServices(applications, monthAgo);
  return (
    <>
      <section className="admin-welcome-panel"><div><span className="admin-welcome-kicker">Good to see you</span><h2>Welcome to your workspace.</h2><p>Manage customer service requests and keep the SevaPoint service catalogue up to date.</p></div><div className="admin-welcome-art"><ShieldCheck size={42}/></div></section>
      {dataError && <div className="application-error" role="alert">{dataError}</div>}
      <div className="admin-stat-grid">
        <article><span>Total applications</span><strong>{submittedCount ?? submitted.length}</strong><small>All customer requests</small></article>
        <article><span>Awaiting action</span><strong>{pendingApplications.length}</strong><small>Requests not yet completed</small></article>
        <article><span>Registered customers</span><strong>{loading ? '…' : customerCount}</strong><small>Customer accounts</small></article>
        <Link className={`admin-stat-link${overdueCount ? ' is-alert' : ''}`} to="/admin/applications?view=overdue"><span>Overdue</span><strong>{overdueCount}</strong><small>{waitingCount ? `${waitingCount} waiting for the customer` : 'Past the processing time'}</small></Link>
      </div>
      <div className="admin-stat-grid">
        <Link className="admin-stat-link" to={`/admin/applications?from=${startOfToday().toLocaleDateString('en-CA')}`}><span>Received today</span><strong>{todayCount ?? '…'}</strong><small>Submitted online or at the counter</small></Link>
        <Link className="admin-stat-link" to="/admin/applications?handler=me"><span>Handled by you</span><strong>{mine}</strong><small>Open requests assigned to you</small></Link>
        <Link className={`admin-stat-link${unassigned ? ' is-alert' : ''}`} to="/admin/applications?handler=none"><span>Not assigned</span><strong>{unassigned}</strong><small>Open requests nobody has taken</small></Link>
        <article><span>New customers</span><strong>{newCustomers ?? '…'}</strong><small>Registered this week (from Monday)</small></article>
      </div>
      <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Last 30 days</span><h2>Top services</h2><p>Most requested services among the applications loaded here (every open one and the newest 100).</p></div></div>
        {top.length
          ? <ol className="admin-top-services">{top.map(row => <li key={row.name}><Link to={`/admin/applications?service=${encodeURIComponent(row.name)}`}>{row.name}</Link><span className="admin-top-bar" style={{ '--share': `${Math.round((row.count / top[0].count) * 100)}%` }} aria-hidden="true"/><strong>{row.count}</strong></li>)}</ol>
          : <p className="admin-no-documents">No requests in the last 30 days yet.</p>}
      </section>
      <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Latest activity</span><h2>Recent applications</h2></div><Link className="admin-text-button" to="/admin/applications">View all <ArrowRight size={15}/></Link></div>
        {submitted.length
          ? <div className="admin-table-wrap"><table className="admin-table is-stack is-apps"><thead><tr><th>Reference</th><th>Customer</th><th>Service</th><th>Submitted</th><th>Status</th></tr></thead><tbody>{submitted.slice(0, 5).map(item => <tr key={item.id}><td><Link to={`/admin/applications/${item.id}`}><strong>{item.reference}</strong></Link></td><td>{item.applicantName || item.customerEmail}<small>{item.customerEmail}</small></td><td>{item.service}</td><td>{item.submittedAtText}</td><td><span className={statusClass(item.status)}>{item.status}</span></td></tr>)}</tbody></table></div>
          : <div className="admin-empty"><FileCheck2 size={24}/><strong>No applications received yet</strong><p>Customer requests will appear here after they submit a service application.</p></div>}
      </section>
    </>
  );
}

/** Documents of one application, loaded when shown. */
export function ApplicationDocuments({ application }) {
  const { currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [documents, setDocuments] = useState(null);

  useEffect(() => {
    let active = true;
    listDocuments(application.id)
      .then(list => active && setDocuments(list))
      .catch(error => active && (setDocuments([]), setAdminMessage(friendlyError(error))));
    return () => { active = false; };
    // The status is a dependency too: a customer's reply (after replacing files) moves it back to Under review.
  }, [application.id, application.documentCount, application.resultCount, application.status, setAdminMessage]);

  // Every staff view or download is recorded (who opened which customer's file), so a leak can be traced.
  const logOpened = (file) => (download) => logAction(currentUser, download ? 'document.downloaded' : 'document.viewed', { type: 'application', id: application.id }, { documentId: file.id });

  const { submitted, results } = splitDocuments(documents || []);
  const current = currentDocuments(submitted);
  const replaced = submitted.filter(file => file.status === 'Replaced');
  const showMessage = text => setAdminMessage(text ? { type: 'error', text } : '');
  const reviewed = (file, changes) => setDocuments(list => list.map(item => (item.id === file.id ? { ...item, ...changes } : item)));

  return (
    <>
    <section className="admin-document-panel">
      <div className="admin-document-heading"><div><strong>Customer documents</strong><small>View each file, then Accept it or Reject it with a reason. Rejecting asks the customer for a new copy.</small></div><span>{documents ? current.length : application.documentCount || 0} file(s)</span></div>
      {documents === null && <Skeleton label="Loading documents…" />}
      {current.length > 0 && <div className="admin-document-list">{current.map(file => <ReviewRow key={file.id} file={file} application={application} documents={current} onReviewed={reviewed} onError={showMessage} onOpened={logOpened(file)}/>)}</div>}
      {documents && current.length === 0 && <p className="admin-no-documents">No documents were attached to this application.</p>}
      {replaced.length > 0 && (
        <details className="admin-replaced-docs"><summary>{replaced.length} earlier cop{replaced.length === 1 ? 'y' : 'ies'} replaced by the customer</summary>
          <div className="admin-document-list">{replaced.map(file => <div className="admin-document-row is-replaced" key={file.id}><span className="admin-document-icon"><FileText size={16}/></span><div className="admin-document-info"><strong>{file.docType || file.name}</strong><small>{file.name} · rejected: {file.reviewNote || '—'}</small></div><DocumentButtons file={file} onError={showMessage} onOpened={logOpened(file)}/></div>)}</div>
        </details>
      )}
    </section>
    {documents && (canAddResult(application.status) || results.length > 0) && (
      <ResultDocuments application={application} results={results} onAdded={record => setDocuments(list => [...(list || []).filter(file => file.id !== record.id), record])} onError={showMessage} logOpened={logOpened} />
    )}
    </>
  );
}

const REVIEW_TAGS = { Accepted: 'admin-open-tag', Rejected: 'admin-closed-tag', Uploaded: 'admin-hidden-tag' };

/** One customer file with View / Download and Accept / Reject (T-22). */
function ReviewRow({ file, application, documents, onReviewed, onError, onOpened }) {
  const { currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [other, setOther] = useState('');
  const [busy, setBusy] = useState(false);
  const note = reason === 'Other' ? other.trim() : reason;

  const decide = async (decision) => {
    setBusy(true);
    try {
      await reviewDocument(application, file, { decision, note }, documents, currentUser);
      onReviewed(file, { status: decision, reviewNote: decision === 'Rejected' ? note : '' });
      setRejecting(false);
      setAdminMessage(decision === 'Accepted' ? `${file.docType || file.name} accepted.` : `${file.docType || file.name} rejected. The customer has been asked for a new copy.`);
    } catch (error) {
      setAdminMessage({ type: 'error', text: friendlyError(error) });
    } finally {
      setBusy(false);
    }
  };

  const label = file.docType || file.name;
  return (
    <div className={`admin-document-row is-review${file.status === 'Rejected' ? ' is-rejected' : ''}`}>
      <span className="admin-document-icon"><FileText size={16}/></span>
      <div className="admin-document-info">
        <strong>{label} <span className={REVIEW_TAGS[file.status] || 'admin-hidden-tag'}>{file.status || 'Uploaded'}</span></strong>
        <small>{file.docType ? `${file.name} · ` : ''}{file.type || 'File'} · {file.size ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Size unavailable'}{file.savedDocId ? ' · from the customer’s My documents' : ''}{file.replaces ? ' · new copy' : ''}</small>
        {file.status === 'Rejected' && file.reviewNote && <small className="admin-review-note">Reason: {file.reviewNote}</small>}
      </div>
      <DocumentButtons file={file} onError={onError} onOpened={onOpened}/>
      <span className="admin-review-actions">
        {file.status !== 'Accepted' && <button type="button" className="doc-button" disabled={busy} onClick={() => decide('Accepted')} aria-label={`Accept ${label}`}><Check size={14} aria-hidden="true"/> Accept</button>}
        {file.status !== 'Rejected' && !rejecting && <button type="button" className="doc-button is-danger" disabled={busy} onClick={() => setRejecting(true)} aria-label={`Reject ${label}`}><X size={14} aria-hidden="true"/> Reject</button>}
      </span>
      {rejecting && (
        <form className="admin-reject-form" onSubmit={event => { event.preventDefault(); decide('Rejected'); }}>
          <label>Why is it not OK?<select value={reason} onChange={event => setReason(event.target.value)} required autoFocus><option value="" disabled>Choose a reason</option>{REJECT_REASONS.map(text => <option key={text}>{text}</option>)}<option>Other</option></select></label>
          {reason === 'Other' && <label>Reason for the customer<input value={other} onChange={event => setOther(event.target.value)} maxLength="300" required/></label>}
          <span className="admin-reject-buttons">
            <button type="submit" className="button admin-danger-button" disabled={busy || !note}>{busy ? 'Saving…' : 'Reject and ask for a new copy'}</button>
            <button type="button" className="button button-outline" disabled={busy} onClick={() => { setRejecting(false); setReason(''); setOther(''); }}>Cancel</button>
          </span>
        </form>
      )}
    </div>
  );
}

/** Final files for the customer (certificate, receipt). The customer sees them on their request and gets a notification. */
function ResultDocuments({ application, results, onAdded, onError, logOpened }) {
  const { currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [label, setLabel] = useState(RESULT_LABELS[0]);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [inputKey, setInputKey] = useState(0);

  const upload = async (event) => {
    event.preventDefault();
    if (!file || !label.trim()) return;
    setBusy(true);
    try {
      const record = await uploadResultDocument(application.id, file, label, currentUser.uid);
      onAdded(record);
      setFile(null);
      setInputKey(key => key + 1);
      try {
        await announceResultDocument(application, record.docType, currentUser);
        setAdminMessage({ type: 'success', text: `${record.docType} added. The customer has been notified.` });
      } catch {
        setAdminMessage({ type: 'error', text: `${record.docType} was added, but the customer could not be notified. Please tell them by phone.` });
      }
    } catch (error) {
      setAdminMessage({ type: 'error', text: friendlyError(error) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="admin-document-panel admin-result-panel" aria-labelledby={`result-title-${application.id}`}>
      <div className="admin-document-heading"><div><strong id={`result-title-${application.id}`}>Final documents for the customer</strong><small>The certificate, receipt or copy the customer should keep. They can view and download it from their request.</small></div><span>{results.length} file(s)</span></div>
      {results.length > 0 && <div className="admin-document-list">{results.map(file => <div className="admin-document-row" key={file.id}><span className="admin-document-icon"><FileCheck2 size={16}/></span><div className="admin-document-info"><strong>{file.docType}</strong><small>{file.name} · {file.size ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Size unavailable'}</small></div><DocumentButtons file={file} onError={onError} onOpened={logOpened(file)}/></div>)}</div>}
      {canAddResult(application.status) && (
        <form className="admin-result-form" onSubmit={upload}>
          <label>Document name
            <input list={`result-labels-${application.id}`} value={label} onChange={event => setLabel(event.target.value)} maxLength="80" required />
            <datalist id={`result-labels-${application.id}`}>{RESULT_LABELS.map(item => <option key={item} value={item} />)}</datalist>
          </label>
          <label>File <small>PDF, JPG or PNG, up to {MAX_FILE_SIZE_TEXT}</small>
            <input key={inputKey} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={event => setFile(event.target.files?.[0] || null)} required />
          </label>
          <button className="button button-primary" type="submit" disabled={busy || !file}><Upload size={15}/> {busy ? 'Uploading…' : 'Add for customer'}</button>
          {DOCUMENT_STORAGE === 'local' && <p className="admin-result-note">This file is saved only in this browser, so the customer cannot open it yet. It will reach the customer once online file storage is switched on.</p>}
        </form>
      )}
    </section>
  );
}

export function AdminServices() {
  const { serviceCatalog, catalogSeeded } = useApp();
  const { setAdminMessage } = useOutletContext();
  const navigate = useNavigate();
  const adminCatalog = useAdminCatalog();
  const [busy, setBusy] = useState(false);
  const [serviceFilter, setServiceFilter] = useState('');

  const run = async (action, successMessage, form) => {
    setBusy(true);
    try {
      const result = await action();
      setAdminMessage(typeof successMessage === 'function' ? successMessage(result) : successMessage);
      form?.reset();
    } catch (error) {
      setAdminMessage(friendlyError(error));
    } finally {
      setBusy(false);
    }
  };

  const importCatalog = () => run(importDefaultCatalog, (count) => `The default catalogue (${count} services) has been imported into the database.`);

  const syncCatalog = () => {
    if (!window.confirm('Add the new built-in services and categories, and hide the retired ones? Existing services, prices and edits are not changed.')) return;
    run(syncDefaultCatalog, ({ categories, services, hidden }) => (categories || services || hidden
      ? `Catalogue updated: ${services} services and ${categories} categories added, ${hidden} retired services hidden.`
      : 'The catalogue already has every built-in service.'));
  };

  const addServiceToCategory = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const category = serviceCatalog.find(item => item.id === data.get('categoryId'));
    const serviceName = String(data.get('serviceName') || '').trim();
    if (!category || !serviceName) { setAdminMessage('Please choose a category and enter a service name.'); return; }
    if (category.items.some(item => item.toLowerCase() === serviceName.toLowerCase())) { setAdminMessage('This service already exists in the selected category.'); return; }
    run(() => addService(category, serviceName), (id) => { navigate(`/admin/services/${id}/edit`); return `${serviceName} was added to ${category.title}. Fill in its details below.`; }, form);
  };

  const addServiceCategory = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get('newCategoryTitle') || '').trim();
    const description = String(data.get('newCategoryDescription') || '').trim();
    const firstService = String(data.get('firstCategoryService') || '').trim();
    const tag = String(data.get('newCategoryTag') || '').trim();
    if (!title || !description || !firstService) return;
    run(() => addCategory({ title, description, tag, firstService }, serviceCatalog.length), `The ${title} category has been created.`, form);
  };

  const restoreService = (service) => run(() => showService(service.id), `${service.name} is visible on the website again.`);

  const removeService = (category, service) => {
    if (!window.confirm(`Hide ${service.name} from the public website? Existing applications are kept.`)) return;
    run(() => hideService(service.id), `${service.name} is now hidden from the website.`);
  };

  const removeCategory = (category) => {
    if (!window.confirm(`Hide the ${category.title} category and its services from the public website?`)) return;
    run(() => hideCategory(category), `${category.title} is now hidden from the website.`);
  };

  return (
    <>
      {!catalogSeeded && <section className="admin-panel admin-import-panel"><div className="admin-panel-heading"><div><span className="eyebrow">One-time setup</span><h2>Import the service catalogue</h2><p>The database has no services yet, so the website is showing the built-in list. Import it once to manage services from here.</p></div><button type="button" className="button button-primary" onClick={importCatalog} disabled={busy}><Database size={15}/> {busy ? 'Importing…' : 'Import default catalogue'}</button></div></section>}
      <section className="admin-panel admin-service-intro"><div className="admin-panel-heading"><div><span className="eyebrow">Manage public catalogue</span><h2>Add and organise services</h2><p>New services added here become visible in the public Services section and can be selected by customers.</p></div><div className="admin-category-actions"><span className="admin-count-pill">{serviceCatalog.reduce((sum, group) => sum + group.items.length, 0)} services</span>{catalogSeeded && <button type="button" className="button button-outline" onClick={syncCatalog} disabled={busy}><Database size={15}/> {busy ? 'Updating…' : 'Add new built-in services'}</button>}</div></div>
        <fieldset className="admin-service-forms" disabled={!catalogSeeded || busy}>
          <form className="admin-form-card" onSubmit={addServiceToCategory}><h3>Add service to an existing category</h3><label>Choose category<select name="categoryId" required defaultValue=""><option value="" disabled>Select category</option>{serviceCatalog.map(group => <option key={group.id} value={group.id}>{group.title}</option>)}</select></label><label>New service name<input name="serviceName" placeholder="e.g. Residence Certificate Assistance" required maxLength="90"/></label><button type="submit" className="button button-primary">Add service <ArrowRight size={15}/></button></form>
          <form className="admin-form-card" onSubmit={addServiceCategory}><h3>Create a new category</h3><label>Category name<input name="newCategoryTitle" placeholder="e.g. Business Services" required maxLength="60"/></label><label>Short description<input name="newCategoryDescription" placeholder="Describe the services in this category" required maxLength="140"/></label><label>First service name<input name="firstCategoryService" placeholder="e.g. Business registration assistance" required maxLength="90"/></label><label>Category label<input name="newCategoryTag" placeholder="e.g. Business" maxLength="24"/></label><button type="submit" className="button button-outline">Create category <ArrowRight size={15}/></button></form>
        </fieldset>
      </section>
      <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Current services</span><h2>Services and prices</h2><p>Edit a service to set its charges, documents and processing time. Hiding keeps it for existing applications; nothing is ever deleted.</p></div><div className="search-box admin-service-search"><input value={serviceFilter} onChange={event => setServiceFilter(event.target.value)} placeholder="Find a service..." aria-label="Find a service"/></div></div>
        {adminCatalog.error && <div className="application-error" role="alert">{adminCatalog.error}</div>}
        {!catalogSeeded && <p className="admin-no-documents">Import the catalogue first to edit services.</p>}
        <div className="admin-category-list">{adminCatalog.categories.map(group => {
          const groupServices = adminCatalog.services.filter(service => service.categoryId === group.id && (!serviceFilter.trim() || service.name.toLowerCase().includes(serviceFilter.trim().toLowerCase())));
          if (serviceFilter.trim() && !groupServices.length) return null;
          return <article className={group.isVisible === false ? 'admin-category-card is-hidden' : 'admin-category-card'} key={group.id}>
            <div className="admin-category-head"><div><strong>{group.title}{group.isVisible === false && <em className="admin-hidden-tag">Hidden</em>}</strong><small>{group.description}</small></div><div className="admin-category-actions"><Link className="admin-text-button" to={`/admin/categories/${group.id}/edit`}><Pencil size={13}/> Edit category</Link>{group.isVisible !== false && <button type="button" className="admin-remove-category" disabled={busy} onClick={() => removeCategory({ ...group, services: groupServices })}>Hide category</button>}</div></div>
            <div className="admin-table-wrap"><table className="admin-table admin-service-table is-stack is-services"><thead><tr><th>Service</th><th>Charge</th><th>Govt fee</th><th>Status</th><th></th></tr></thead><tbody>{groupServices.map(service => (
              <tr key={service.id} className={service.isVisible === false ? 'is-hidden' : ''}>
                <td><strong>{service.name}</strong><small>/services/{service.slug || service.id}</small></td>
                <td>{formatRupees(service.serviceCharge) || <span className="admin-missing">Not set</span>}</td>
                <td>{formatRupees(service.governmentFee) || <span className="admin-missing">Not set</span>}</td>
                <td>{service.isVisible === false ? <span className="admin-hidden-tag">Hidden</span> : service.isOpen === false ? <span className="admin-closed-tag">Closed</span> : <span className="admin-open-tag">Open</span>}{service.popular && <span className="admin-popular-tag">Popular</span>}</td>
                <td className="admin-row-actions"><Link className="admin-icon-button" to={`/admin/services/${service.id}/edit`} aria-label={`Edit ${service.name}`}><Pencil size={14}/> Edit</Link>{service.isVisible === false
                  ? <button type="button" className="admin-icon-button" disabled={busy} onClick={() => restoreService(service)} aria-label={`Show ${service.name}`}><Eye size={14}/> Show</button>
                  : <button type="button" className="admin-icon-button" disabled={busy} onClick={() => removeService(group, service)} aria-label={`Hide ${service.name}`}><EyeOff size={14}/> Hide</button>}</td>
              </tr>
            ))}</tbody></table></div>
            {!groupServices.length && <small className="admin-no-documents">No services in this category yet.</small>}
          </article>;
        })}</div>
      </section>
    </>
  );
}
