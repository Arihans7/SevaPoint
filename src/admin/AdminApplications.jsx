import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, FileCheck2, Lock, Plus, Search, UserCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { addInternalNote, assignApplication, nextStatusesForAdmin, watchApplication, STATUSES, STATUSES_NEEDING_MESSAGE, updateApplicationByAdmin, watchInternalNotes } from '../services/applicationService';
import { formatDateTime } from '../services/helpers';
import { friendlyError } from '../services/helpers';
import StatusTimeline from '../components/StatusTimeline';
import { ApplicationDocuments } from './AdminPages';
import { formatRupees } from '../lib/format';
import useOverdue from './useOverdue';
import Skeleton from '../components/Skeleton';
import useStaff from './useStaff';
import { answerText } from '../lib/formFields';

const statusClass = (status) => `application-status status-${String(status).toLowerCase().replaceAll(' ', '-')}`;
const PAGE_SIZE = 25;

// Quick views: the work that is waiting for the team, for the customer, or finished.
const VIEWS = {
  // Customers' unsent drafts are hidden unless the Status filter asks for them.
  all: { label: 'All', match: s => s !== 'Draft' },
  new: { label: 'New', match: s => s === 'Submitted' },
  review: { label: 'Under review', match: s => s === 'Under review' },
  customer: { label: 'Waiting for customer', match: s => s === 'Action required' },
  working: { label: 'In progress', match: s => ['Accepted for processing', 'In progress'].includes(s) },
  done: { label: 'Completed', match: s => ['Completed', 'Closed'].includes(s) },
  ended: { label: 'Rejected / cancelled', match: s => ['Rejected', 'Cancelled'].includes(s) },
  overdue: { label: 'Overdue', match: null }, // worked out per application below
};

const dayStart = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
/** "Sat, 12 Dec 2026 (7 working days)", or why there is no due date. */
const dueText = (item, clock) => {
  if (clock.paused(item)) return 'Paused: waiting for the customer';
  const days = clock.daysFor(item);
  if (!Number.isFinite(days) || days <= 0) return 'No processing time set for this service';
  const due = clock.dueFor(item);
  return due ? `${due.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} (${days} working days)` : '—';
};

const submittedDate = (item) => item.submittedAt || item.createdAt || null;

/** /admin/applications — table with search, quick views and filters kept in the URL. */
export function AdminApplicationList() {
  const { applications, currentUser, dataError, hasOlderApplications, loadOlderApplications } = useApp();
  const { staff, nameOf } = useStaff();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [shown, setShown] = useState(PAGE_SIZE);
  const clock = useOverdue();
  const overdueIds = useMemo(() => new Set(applications.filter(item => clock.overdue(item)).map(item => item.id)), [applications, clock]);
  const inView = (key, item) => (key === 'overdue' ? overdueIds.has(item.id) : VIEWS[key].match(item.status));

  const q = params.get('q') || '';
  const view = VIEWS[params.get('view')] ? params.get('view') : 'all';
  const service = params.get('service') || '';
  const status = params.get('status') || '';
  const from = params.get('from') || '';
  const to = params.get('to') || '';
  // Handled by: '' anyone, 'me', 'none' (unassigned) or a staff id.
  const handler = params.get('handler') || '';
  const handlerId = handler === 'me' ? currentUser?.uid : handler;

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key === 'view') next.delete('status');
    setParams(next, { replace: true });
    setShown(PAGE_SIZE);
  };
  const clearAll = () => { setParams({}, { replace: true }); setShown(PAGE_SIZE); };

  const services = useMemo(() => [...new Set(applications.map(item => item.service).filter(Boolean))].sort(), [applications]);
  const viewCounts = useMemo(() => Object.fromEntries(Object.entries(VIEWS).map(([key, v]) => [key, applications.filter(item => inView(key, item)).length])), [applications, overdueIds]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const digits = needle.replace(/\D/g, '');
    const fromDate = from ? dayStart(from) : null;
    const toDate = to ? new Date(dayStart(to).getTime() + 86400000) : null;
    return applications.filter(item => {
      if (!(view === 'all' && status === 'Draft') && !inView(view, item)) return false;
      if (status && item.status !== status) return false;
      if (service && item.service !== service) return false;
      if (handler === 'none' && item.assignedTo) return false;
      if (handler && handler !== 'none' && item.assignedTo !== handlerId) return false;
      const date = submittedDate(item);
      if (fromDate && (!date || date < fromDate)) return false;
      if (toDate && (!date || date >= toDate)) return false;
      if (!needle) return true;
      const text = `${item.reference} ${item.applicantName} ${item.customerName || ''} ${item.customerEmail || ''} ${item.service}`.toLowerCase();
      const phone = String(item.mobile || '').replace(/\D/g, '');
      return text.includes(needle) || (digits.length >= 3 && phone.includes(digits));
    });
  }, [applications, q, view, status, service, from, to, handler, handlerId, overdueIds]); // eslint-disable-line react-hooks/exhaustive-deps

  const anyFilter = q || view !== 'all' || service || status || from || to || handler;

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><span className="eyebrow">Customer requests</span><h2>Applications</h2><p>Search by reference, name or mobile. Open a row to see details, documents and history, and to update the status.</p></div><div className="admin-heading-actions"><span className="admin-count-pill">{viewCounts.all} submitted</span><Link className="button button-primary" to="/admin/applications/new"><Plus size={15}/> New walk-in application</Link></div></div>
      {dataError && <div className="application-error" role="alert">{dataError}</div>}

      <div className="filter-row admin-filter-row" role="group" aria-label="Quick views">
        {Object.entries(VIEWS).map(([key, v]) => (
          <button type="button" key={key} className={`${view === key ? 'filter-chip active' : 'filter-chip'}${key === 'overdue' && viewCounts[key] ? ' filter-chip-alert' : ''}`} onClick={() => setParam('view', key === 'all' ? '' : key)} aria-pressed={view === key}>{v.label} ({viewCounts[key]})</button>
        ))}
      </div>

      <div className="admin-app-filters">
        <label className="search-box admin-service-search"><Search size={15}/><span className="sr-only">Search applications</span><input type="search" value={q} onChange={event => setParam('q', event.target.value)} placeholder="Reference, name or mobile"/></label>
        <label>Service<select value={service} onChange={event => setParam('service', event.target.value)}><option value="">All services</option>{services.map(name => <option key={name}>{name}</option>)}</select></label>
        <label>Status<select value={status} onChange={event => setParam('status', event.target.value)}><option value="">Any status</option>{STATUSES.map(name => <option key={name}>{name}</option>)}</select></label>
        <label>Handled by<select value={handler} onChange={event => setParam('handler', event.target.value)}><option value="">Anyone</option><option value="me">Me</option><option value="none">Not assigned</option>{staff.filter(user => user.id !== currentUser?.uid).map(user => <option key={user.id} value={user.id}>{user.fullName || user.email}</option>)}</select></label>
        <label>From<input type="date" value={from} max={to || undefined} onChange={event => setParam('from', event.target.value)}/></label>
        <label>To<input type="date" value={to} min={from || undefined} onChange={event => setParam('to', event.target.value)}/></label>
        {anyFilter && <button type="button" className="admin-icon-button" onClick={clearAll}><X size={14}/> Clear filters</button>}
      </div>

      {!applications.length
        ? <div className="admin-empty"><FileCheck2 size={24}/><strong>No applications yet</strong><p>Submitted customer requests will be listed here.</p></div>
        : !filtered.length
          ? <div className="admin-empty"><Search size={24}/><strong>No applications match these filters</strong><button type="button" className="admin-text-button" onClick={clearAll}>Clear filters</button></div>
          : <>
            <p className="admin-result-count">Showing {Math.min(shown, filtered.length)} of {filtered.length}</p>
            <div className="admin-table-wrap"><table className="admin-table admin-app-table is-stack is-apps"><thead><tr><th>Reference</th><th>Customer</th><th>Service</th><th>Submitted</th><th>Status</th><th>Handled by</th><th><span className="sr-only">Open</span></th></tr></thead><tbody>
              {filtered.slice(0, shown).map(item => (
                <tr key={item.id} className="admin-app-row" onClick={() => navigate(`/admin/applications/${item.id}`)}>
                  <td><Link to={`/admin/applications/${item.id}`} onClick={event => event.stopPropagation()}><strong>{item.reference}</strong></Link></td>
                  <td>{item.applicantName || item.customerName || '—'}<small>{item.mobile || item.customerEmail || ''}</small></td>
                  <td>{item.service}</td>
                  <td>{item.submittedAtText}</td>
                  <td><span className={statusClass(item.status)}>{item.status}</span>{overdueIds.has(item.id) && <span className="overdue-badge"><AlertTriangle size={11}/> Overdue</span>}{item.source === 'walk-in' && <small>Walk-in</small>}</td>
                  <td>{item.assignedTo ? (item.assignedTo === currentUser?.uid ? 'You' : nameOf(item.assignedTo)) : <span className="admin-missing">Not assigned</span>}</td>
                  <td><ArrowRight size={15} aria-hidden="true"/></td>
                </tr>
              ))}
            </tbody></table></div>
            {shown < filtered.length && <button type="button" className="button button-outline admin-show-more" onClick={() => setShown(value => value + PAGE_SIZE)}>Show {Math.min(PAGE_SIZE, filtered.length - shown)} more</button>}
          </>}
      {hasOlderApplications && <p className="admin-result-count">All open applications are listed. Older finished ones load on request; filters and search cover only what is loaded.</p>}
      {hasOlderApplications && <button type="button" className="button button-outline admin-show-more" onClick={loadOlderApplications}>Load older applications</button>}
    </section>
  );
}

/** /admin/applications/:id — one application: details, documents, status update and history. */
export function AdminApplicationDetail() {
  const { id } = useParams();
  const { applications, currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const listed = applications.find(app => app.id === id);
  // An older application outside the loaded list (e.g. opened from a customer's page): read just that one.
  const [single, setSingle] = useState(undefined);
  const isListed = Boolean(listed);
  useEffect(() => (isListed ? undefined : watchApplication(id, setSingle, () => setSingle(null))), [id, isListed]);
  const item = listed || single;
  const clock = useOverdue();
  const { staff, nameOf } = useStaff();
  const [assigning, setAssigning] = useState(false);

  if (!item && single === undefined) return <Skeleton label="Loading application…" />;
  if (!item) {
    return <section className="admin-panel"><h2>Application not found</h2><p className="admin-no-documents">It may still be loading, or the link is wrong.</p><Link className="admin-text-button" to="/admin/applications"><ArrowLeft size={15}/> Back to applications</Link></section>;
  }

  const next = nextStatusesForAdmin(item.status);
  const save = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const status = String(form.get('status') || item.status);
    const customerRemark = String(form.get('customerRemark') || '').trim();
    if (status !== item.status && STATUSES_NEEDING_MESSAGE.includes(status) && !customerRemark) {
      setFormError(`Write a message for the customer before marking this application as “${status}”.`);
      event.currentTarget.elements.customerRemark?.focus();
      return;
    }
    setFormError('');
    setSaving(true);
    try {
      await updateApplicationByAdmin(item, { status, customerRemark }, currentUser);
      setAdminMessage(status !== item.status ? `${item.reference} moved to “${status}”.` : `${item.reference} has been updated.`);
    } catch (error) {
      setFormError(friendlyError(error));
    } finally {
      setSaving(false);
    }
  };

  const assign = async (staffId) => {
    if ((staffId || null) === (item.assignedTo || null)) return;
    setAssigning(true);
    try {
      await assignApplication(item, staffId, currentUser);
      setAdminMessage(staffId ? `${item.reference} is now handled by ${staffId === currentUser.uid ? 'you' : nameOf(staffId)}.` : `${item.reference} is no longer assigned.`);
    } catch (error) {
      setAdminMessage({ type: 'error', text: friendlyError(error) });
    } finally {
      setAssigning(false);
    }
  };

  const fee = (value) => (value === null || value === undefined ? 'Not set' : formatRupees(value));

  return (
    <>
      <Link className="admin-text-button admin-back-link" to="/admin/applications"><ArrowLeft size={15}/> All applications</Link>
      <section className="admin-panel">
        <div className="admin-application-head"><div><span className="admin-reference">{item.reference}</span><h2>{item.service}</h2><p>Submitted {item.submittedAtText} · Last updated {item.updatedAtText}{item.source === 'walk-in' ? ' · Walk-in at the counter' : ''}</p></div><div className="admin-detail-status"><span className={statusClass(item.status)}>{item.status}</span>{clock.overdue(item) && <span className="overdue-badge"><AlertTriangle size={11}/> Overdue by {clock.lateBy(item)} working day{clock.lateBy(item) === 1 ? '' : 's'}</span>}</div></div>
        <div className="admin-application-meta">
          <span><small>Applicant</small><strong>{item.applicantName || '—'}</strong></span>
          <span><small>Mobile</small><strong>{item.mobile ? <a href={`tel:${item.mobile}`}>{item.mobile}</a> : '—'}</strong></span>
          <span><small>Account</small><strong>{item.customerEmail || '—'}</strong></span>
          <span><small>Address</small><strong>{item.address || 'Not provided'}</strong></span>
          <span><small>Service charge (at applying)</small><strong>{fee(item.serviceCharge)}</strong></span>
          <span><small>Government fee (at applying)</small><strong>{fee(item.governmentFee)}</strong></span>
          <span><small>Due by</small><strong>{dueText(item, clock)}</strong></span>
          {!item.customerId && <span><small>Customer account</small><strong>None (walk-in only)</strong></span>}
          {item.lastStaffId && <span><small>Last updated by</small><strong>{item.lastStaffId === currentUser.uid ? 'You' : nameOf(item.lastStaffId)}</strong></span>}
        </div>
        <div className="admin-assign-row">
          <label><UserCheck size={15} aria-hidden="true"/> Handled by
            <select value={item.assignedTo || ''} disabled={assigning} onChange={event => assign(event.target.value || null)}>
              <option value="">Not assigned</option>
              {item.assignedTo && !staff.some(user => user.id === item.assignedTo) && <option value={item.assignedTo}>{nameOf(item.assignedTo)}</option>}
              {staff.map(user => <option key={user.id} value={user.id}>{user.id === currentUser.uid ? `Me (${user.fullName || user.email})` : user.fullName || user.email}</option>)}
            </select>
          </label>
          {item.assignedTo !== currentUser.uid && <button type="button" className="admin-icon-button" disabled={assigning} onClick={() => assign(currentUser.uid)}>Assign to me</button>}
        </div>
        {item.formData?.answers?.length > 0 && <dl className="admin-answers" aria-label="Answers to the service's questions">{item.formData.answers.map(answer => <div key={answer.id}><dt>{answer.label}</dt><dd>{answerText(answer.value)}</dd></div>)}</dl>}
        {item.notes && <div className="admin-existing-remark"><strong>Customer’s notes:</strong> {item.notes}</div>}
        {item.formData?.bringToCentre?.length > 0 && <div className="admin-existing-remark"><strong>Customer will bring:</strong> {item.formData.bringToCentre.join('; ')}</div>}
        {item.formData?.documentsSeen?.length > 0 && <div className="admin-existing-remark"><strong>Seen at the counter:</strong> {item.formData.documentsSeen.join('; ')}</div>}
        {item.customerReply && <div className="admin-existing-remark"><strong>Customer’s latest reply:</strong> {item.customerReply}</div>}
        {['Rejected', 'Cancelled'].includes(item.status) && (item.statusReason || item.cancelReason) && <div className="admin-existing-remark"><strong>{item.status === 'Rejected' ? 'Reason for rejection' : 'Cancellation reason'}:</strong> {item.statusReason || item.cancelReason}</div>}
      </section>

      <div className="admin-detail-grid">
        <section className="admin-panel">
          <h3 className="admin-detail-title">Update status</h3>
          <form className="admin-review-form admin-review-form-stacked" onSubmit={save} key={`${item.status}-${item.customerRemark}`}>
            <label>Status
              <select name="status" defaultValue={item.status} disabled={!next.length}>
                <option value={item.status}>{item.status} (current)</option>
                {next.map(option => <option key={option} value={option}>Move to: {option}</option>)}
              </select>
              {!next.length && <small className="admin-status-final">{item.status === 'Draft' ? 'Not submitted yet' : 'Final status, no further changes'}</small>}
            </label>
            <label className="admin-remarks-field">Message to customer<textarea name="customerRemark" rows="3" maxLength="1000" defaultValue={item.customerRemark || ''} placeholder="Required for Action required, Rejected or Cancelled. The customer sees this."/></label>
            {formError && <div className="application-error" role="alert">{formError}</div>}
            <button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save update'} <ArrowRight size={15}/></button>
          </form>
          <ApplicationDocuments application={item} />
        </section>
        <section className="admin-panel">
          <h3 className="admin-detail-title">Status history</h3>
          <StatusTimeline applicationId={item.id} viewer="admin" refreshKey={item.status}/>
          <InternalNotes applicationId={item.id} />
        </section>
      </div>
    </>
  );
}

/** Staff-only notes on an application. The customer never sees these. */
function InternalNotes({ applicationId }) {
  const { currentUser } = useApp();
  const [notes, setNotes] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => watchInternalNotes(applicationId, setNotes, err => { setNotes([]); setError(friendlyError(err)); }), [applicationId]);

  const add = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await addInternalNote(applicationId, text, currentUser);
      setText('');
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-internal-notes">
      <h3 className="admin-detail-title"><Lock size={14}/> Internal notes <small>Staff only. The customer does not see these.</small></h3>
      {notes === null && <Skeleton label="Loading notes…" />}
      {notes?.length === 0 && <p className="status-timeline-empty">No notes yet.</p>}
      {notes?.length > 0 && <ul>{notes.map(note => <li key={note.id}><p>{note.text}</p><small>{note.authorName} · {formatDateTime(note.at)}</small></li>)}</ul>}
      <form onSubmit={add}>
        <label className="sr-only" htmlFor={`note-${applicationId}`}>New internal note</label>
        <textarea id={`note-${applicationId}`} rows="2" maxLength="2000" value={text} onChange={event => setText(event.target.value)} placeholder="For example: called the customer, original Aadhaar seen, waiting for the portal" required/>
        {error && <div className="application-error" role="alert">{error}</div>}
        <button type="submit" className="button button-outline" disabled={saving || !text.trim()}>{saving ? 'Saving…' : 'Add note'}</button>
      </form>
    </div>
  );
}
