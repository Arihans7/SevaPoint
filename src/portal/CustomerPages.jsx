import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Bell, CheckCheck, CheckCircle2, FileCheck2, FilePen, FileText, Paperclip, RefreshCw, Search, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { changePassword, saveProfile as saveProfileToServer } from '../services/authService';
import { ACTIVE_STATUSES, cancelApplication, CUSTOMER_CANCELLABLE, replaceDocument, respondToActionRequired } from '../services/applicationService';
import { listDocuments, MAX_FILE_SIZE_TEXT, prepareFiles } from '../services/documentService';
import { CUSTOMER_DOC_STATUS, currentDocuments, rejectedDocuments } from '../lib/documentReview';
import { answerText } from '../lib/formFields';
import { splitDocuments } from '../lib/resultDocuments';
import { markAllNotificationsRead, markNotificationRead } from '../services/notificationService';
import { formatDateTime, friendlyError } from '../services/helpers';
import { formatRupees } from '../lib/format';
import { progressNote, SHORT, STEPS, stepIndex } from '../lib/progress';
import { fieldErrors } from '../lib/formErrors';
import StatusTimeline from '../components/StatusTimeline';
import InstallAppCard from '../components/InstallAppCard';
import Skeleton from '../components/Skeleton';
import DocumentButtons from '../components/DocumentButtons';
import MyDocuments from './MyDocuments';
import { MIN_PASSWORD, passwordProblem } from '../lib/password';

// ---------- shared ----------
const statusClass = (status) => `application-status status-${String(status).toLowerCase().replaceAll(' ', '-')}`;
const firstName = (name) => (name || '').split(' ')[0] || 'there';
const fee = (value) => (value === null || value === undefined ? 'Confirmed at the centre' : value === 0 ? 'No charge' : formatRupees(value));

/** Five-step progress bar. Ended requests (Rejected / Cancelled) and drafts show no progress. */
function Progress({ status, compact = false }) {
  const index = stepIndex(status);
  if (index < 0) return null;
  return (
    <>
    <ol className={`cust-progress${compact ? ' is-compact' : ''}`} aria-label={`Progress: ${status}`}>
      {STEPS.map((step, i) => (
        <li key={step} className={i < index ? 'is-done' : i === index ? (status === 'Action required' ? 'is-waiting' : 'is-current') : ''}>
          <i aria-hidden="true"/><span>{SHORT[step] || step}</span>
        </li>
      ))}
    </ol>
    {compact && <small className={`cust-progress-note${status === 'Action required' ? ' is-waiting' : ''}`}>{progressNote(status)}</small>}
    </>
  );
}

function ApplicationRow({ item }) {
  return (
    <Link className="cust-app-row" to={item.status === 'Draft' ? `/customer/applications/${item.id}/edit` : `/customer/applications/${item.id}`}>
      <span className="cust-app-icon">{item.status === 'Draft' ? <FilePen size={17}/> : <FileText size={17}/>}</span>
      <span className="cust-app-main">
        <strong>{item.service}</strong>
        <small>{item.reference} · {item.status === 'Draft' ? `Draft saved ${item.updatedAtText}` : `Submitted ${item.submittedAtText}`}</small>
        {item.status === 'Action required' && <em className="cust-app-alert"><AlertCircle size={13}/> {item.customerRemark || 'SevaPoint needs something from you.'}</em>}
      </span>
      <span className="cust-app-side"><span className={statusClass(item.status)}>{item.status}</span><ArrowRight size={15} aria-hidden="true"/></span>
      <span className="cust-app-progress"><Progress status={item.status} compact/>{item.resultCount > 0 && <small className="cust-result-note"><FileCheck2 size={13} aria-hidden="true"/> Document ready to download</small>}</span>
    </Link>
  );
}

const completionFields = ['fullName', 'mobile', 'email', 'fatherName', 'dateOfBirth', 'gender', 'address', 'city', 'district', 'state', 'pincode', 'education', 'occupation'];
const useProfileCompletion = () => {
  const { profile } = useApp();
  const done = completionFields.filter(field => String(profile[field] || '').trim()).length;
  return { done, total: completionFields.length, percent: Math.round((done / completionFields.length) * 100) };
};

// ---------- /customer/dashboard ----------
export function CustomerOverview() {
  const { currentUser, applications, dataError } = useApp();
  const { notifications } = useOutletContext();
  const completion = useProfileCompletion();
  const needReply = applications.filter(item => item.status === 'Action required');
  const drafts = applications.filter(item => item.status === 'Draft');
  const active = applications.filter(item => ACTIVE_STATUSES.includes(item.status));
  const completed = applications.filter(item => ['Completed', 'Closed'].includes(item.status));
  const recent = applications.filter(item => item.status !== 'Draft').slice(0, 4);

  const summary = needReply.length
    ? `${needReply.length} request${needReply.length === 1 ? ' needs' : 's need'} your reply.`
    : active.length ? `${active.length} request${active.length === 1 ? ' is' : 's are'} being handled by SevaPoint.`
      : 'Start a new request whenever you are ready.';

  return (
    <div className="cust-stack">
      <section className="cust-hero">
        <div><h2>Hello, {firstName(currentUser.fullName)}</h2><p>{summary}</p></div>
        <Link className="button cust-hero-button" to="/customer/apply">Apply for a service <ArrowRight size={16}/></Link>
      </section>
      {dataError && <div className="application-error" role="alert">{dataError}</div>}
      <InstallAppCard />

      {(needReply.length > 0 || drafts.length > 0) && (
        <section className="cust-card cust-attention" aria-labelledby="attention-title">
          <h3 id="attention-title">Needs your attention</h3>
          <ul>
            {needReply.map(item => <li key={item.id} className="is-alert"><AlertCircle size={17}/><span><strong>{item.service} · {item.reference}</strong><small>{item.customerRemark || 'SevaPoint needs something from you to continue.'}</small></span><Link className="button button-primary" to={`/customer/applications/${item.id}`}>Reply</Link></li>)}
            {drafts.map(item => <li key={item.id}><FilePen size={17}/><span><strong>{item.service} · draft</strong><small>Saved {item.updatedAtText}. Not sent to SevaPoint yet.</small></span><Link className="button button-outline" to={`/customer/applications/${item.id}/edit`}>Continue</Link></li>)}
          </ul>
        </section>
      )}

      <div className="cust-stats">
        <Link to="/customer/applications?show=active"><span>Being handled</span><strong>{active.length}</strong></Link>
        <Link to="/customer/applications?show=reply" className={needReply.length ? 'is-alert' : ''}><span>Need your reply</span><strong>{needReply.length}</strong></Link>
        <Link to="/customer/applications?show=done"><span>Completed</span><strong>{completed.length}</strong></Link>
        <Link to="/customer/profile"><span>Profile</span><strong>{completion.percent}%</strong><i className="cust-mini-bar"><b style={{ width: `${completion.percent}%` }}/></i></Link>
      </div>

      <div className="cust-two-col">
        <section className="cust-card">
          <div className="cust-card-head"><h3>Recent requests</h3>{applications.length > 0 && <Link to="/customer/applications">View all <ArrowRight size={14}/></Link>}</div>
          {recent.length
            ? <div className="cust-app-list">{recent.map(item => <ApplicationRow item={item} key={item.id}/>)}</div>
            : <div className="cust-empty"><FileCheck2 size={24}/><strong>No requests yet</strong><p>Choose a service, fill in your details and attach your documents. You can follow every step here.</p><Link className="button button-primary" to="/customer/apply">Apply for a service</Link></div>}
        </section>
        <aside className="cust-side-col">
          <section className="cust-card">
            <div className="cust-card-head"><h3>Latest updates</h3><Link to="/customer/notifications">All <ArrowRight size={14}/></Link></div>
            {notifications === null && <Skeleton />}
            {notifications?.length === 0 && <p className="cust-empty-line">Updates on your requests will appear here.</p>}
            {notifications?.length > 0 && <ul className="cust-updates">{notifications.slice(0, 4).map(item => (
              <li key={item.id} className={item.readAt ? '' : 'is-unread'}><Link to={item.applicationId ? `/customer/applications/${item.applicationId}` : '/customer/notifications'} onClick={() => { if (!item.readAt) markNotificationRead(item.id).catch(() => {}); }}><strong>{item.title}</strong><small>{formatDateTime(item.createdAt)}</small></Link></li>
            ))}</ul>}
          </section>
          {completion.percent < 100 && (
            <section className="cust-card cust-profile-nudge">
              <UserRound size={20}/>
              <h3>Complete your profile</h3>
              <p>{completion.done} of {completion.total} details added. Saved details are filled into your application forms.</p>
              <div className="cust-mini-bar"><b style={{ width: `${completion.percent}%` }}/></div>
              <Link to="/customer/profile">Add details <ArrowRight size={14}/></Link>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

// ---------- /customer/applications ----------
const FILTERS = {
  all: { label: 'All', match: () => true },
  active: { label: 'Being handled', match: s => ACTIVE_STATUSES.includes(s) && s !== 'Action required' },
  reply: { label: 'Need your reply', match: s => s === 'Action required' },
  draft: { label: 'Drafts', match: s => s === 'Draft' },
  done: { label: 'Completed', match: s => ['Completed', 'Closed'].includes(s) },
  ended: { label: 'Rejected / cancelled', match: s => ['Rejected', 'Cancelled'].includes(s) },
};

export function CustomerApplications() {
  const { applications, dataError } = useApp();
  const [params, setParams] = useSearchParams();
  const show = FILTERS[params.get('show')] ? params.get('show') : 'all';
  const setShow = (key) => setParams(key === 'all' ? {} : { show: key }, { replace: true });
  const [q, setQ] = useState('');
  const counts = useMemo(() => Object.fromEntries(Object.entries(FILTERS).map(([key, f]) => [key, applications.filter(item => f.match(item.status)).length])), [applications]);
  const needle = q.trim().toLowerCase();
  const list = applications.filter(item => FILTERS[show].match(item.status)
    && (!needle || `${item.reference} ${item.service}`.toLowerCase().includes(needle)));

  return (
    <div className="cust-stack">
      {dataError && <div className="application-error" role="alert">{dataError}</div>}
      <section className="cust-card">
        <div className="cust-toolbar">
          <div className="cust-tabs" role="group" aria-label="Show">
            {Object.entries(FILTERS).map(([key, f]) => (counts[key] > 0 || key === 'all' || key === show) && (
              <button type="button" key={key} className={show === key ? 'active' : ''} aria-pressed={show === key} onClick={() => setShow(key)}>{f.label} <span>{counts[key]}</span></button>
            ))}
          </div>
          {applications.length > 4 && <label className="cust-search"><Search size={15}/><span className="sr-only">Search requests</span><input type="search" value={q} onChange={event => setQ(event.target.value)} placeholder="Reference or service"/></label>}
        </div>
        {list.length
          ? <div className="cust-app-list">{list.map(item => <ApplicationRow item={item} key={item.id}/>)}</div>
          : applications.length
            ? <p className="cust-empty-line">No requests here.</p>
            : <div className="cust-empty"><FileCheck2 size={24}/><strong>No requests yet</strong><p>Your service requests will be listed here with their progress.</p><Link className="button button-primary" to="/customer/apply">Apply for a service</Link></div>}
      </section>
    </div>
  );
}

// ---------- /customer/applications/:id ----------
export function CustomerApplicationDetail() {
  const { id } = useParams();
  const { applications, applicationsLoaded, currentUser } = useApp();
  const item = applications.find(app => app.id === id);
  const [reply, setReply] = useState('');
  const [replyState, setReplyState] = useState(null);
  const [sending, setSending] = useState(false);
  const [documents, setDocuments] = useState(null);
  const [docError, setDocError] = useState('');
  const [resultError, setResultError] = useState('');
  const [docsVersion, setDocsVersion] = useState(0); // bumped after a replacement, to reload the list

  useEffect(() => {
    if (!item) return undefined;
    let active = true;
    listDocuments(item.id).then(list => active && setDocuments(list)).catch(() => active && setDocuments([]));
    return () => { active = false; };
  }, [item?.id, item?.documentCount, item?.resultCount, item?.status, docsVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!applicationsLoaded) return <Skeleton />;
  if (!item) return <section className="cust-card"><h2>Request not found</h2><p className="cust-empty-line">The link may be wrong.</p><Link className="text-link" to="/customer/applications"><ArrowLeft size={14}/> My applications</Link></section>;
  if (item.status === 'Draft') return <Navigate to={`/customer/applications/${item.id}/edit`} replace />;

  const sendReply = async (event) => {
    event.preventDefault();
    setSending(true);
    setReplyState(null);
    try {
      await respondToActionRequired(item, reply, currentUser);
      setReply('');
      setReplyState({ type: 'success', text: 'Reply sent. Your request is back with the SevaPoint team.' });
    } catch (error) {
      setReplyState({ type: 'error', text: friendlyError(error) });
    } finally {
      setSending(false);
    }
  };
  const ended = ['Rejected', 'Cancelled'].includes(item.status) && (item.statusReason || item.cancelReason);
  const bring = item.formData?.bringToCentre || [];
  const { submitted: allSubmitted, results } = splitDocuments(documents || []);
  const submitted = currentDocuments(allSubmitted);
  const toReplace = rejectedDocuments(submitted);
  // A new copy can be sent while the centre is still working on the request.
  const canReplace = !['Draft', 'Completed', 'Closed', 'Rejected', 'Cancelled'].includes(item.status);

  return (
    <div className="cust-stack">
      <Link className="cust-back" to="/customer/applications"><ArrowLeft size={14}/> My applications</Link>
      <section className="cust-card cust-detail-head">
        <div><span className="cust-ref">{item.reference}</span><h2>{item.service}</h2><p>Submitted {item.submittedAtText} · Last update {item.updatedAtText}</p></div>
        <span className={statusClass(item.status)}>{item.status}</span>
        <div className="cust-detail-progress"><Progress status={item.status}/></div>
      </section>

      {item.status === 'Action required' && (
        <section className="cust-card cust-action-card" aria-labelledby="action-title">
          <h3 id="action-title"><AlertCircle size={18}/> SevaPoint needs something from you</h3>
          <p className="cust-action-message">{item.customerRemark || 'Please contact the centre.'}</p>
          {toReplace.length > 0 && <p className="cust-replace-hint"><RefreshCw size={14} aria-hidden="true"/> {toReplace.length === 1 ? 'One document needs' : `${toReplace.length} documents need`} a new copy. Use “Replace” in the Documents section below first, then send your reply.</p>}
          <form onSubmit={sendReply}>
            <label htmlFor="reply">Your reply <small>For example, which document you will bring or have corrected.</small></label>
            <textarea id="reply" rows="3" maxLength="1000" value={reply} onChange={event => setReply(event.target.value)} required/>
            <button type="submit" className="button button-primary" disabled={sending || !reply.trim()}>{sending ? 'Sending…' : 'Send reply'}</button>
          </form>
        </section>
      )}
      {replyState && <div className={replyState.type === 'error' ? 'application-error' : 'application-success'} role={replyState.type === 'error' ? 'alert' : 'status'}>{replyState.text}</div>}
      {ended && <div className="cust-card cust-ended"><strong>{item.status === 'Rejected' ? 'Reason for rejection' : 'Cancellation reason'}</strong><p>{item.statusReason || item.cancelReason}</p></div>}
      {results.length > 0 && (
        <section className="cust-card cust-result-card" aria-labelledby="result-title">
          <h3 id="result-title"><FileCheck2 size={18}/> Your documents are ready</h3>
          <p>Keep a copy safe. You can open or download them here at any time.</p>
          <ul className="cust-doc-list">{results.map(file => <li key={file.id}><FileCheck2 size={14}/><span><strong>{file.docType}</strong><small>{file.name}</small></span><DocumentButtons file={file} onError={setResultError}/></li>)}</ul>
          {resultError && <div className="application-error" role="alert">{resultError}</div>}
        </section>
      )}
      {item.customerRemark && item.status !== 'Action required' && <div className="cust-card cust-message"><strong>Latest message from SevaPoint</strong><p>{item.customerRemark}</p></div>}

      <div className="cust-two-col">
        <div className="cust-stack">
          <section className="cust-card">
            <h3>Your details</h3>
            <dl className="cust-dl">
              <div><dt>Applicant</dt><dd>{item.applicantName || '—'}</dd></div>
              <div><dt>Mobile</dt><dd>{item.mobile || '—'}</dd></div>
              <div><dt>Email</dt><dd>{item.contactEmail || '—'}</dd></div>
              <div><dt>Address</dt><dd>{item.address || '—'}</dd></div>
              {(item.formData?.answers || []).map(answer => <div key={answer.id}><dt>{answer.label}</dt><dd>{answerText(answer.value)}</dd></div>)}
              {item.notes && <div><dt>Your notes</dt><dd>{item.notes}</dd></div>}
              {item.customerReply && <div><dt>Your last reply</dt><dd>{item.customerReply}</dd></div>}
            </dl>
          </section>
          <section className="cust-card">
            <h3>Documents</h3>
            {documents === null && <Skeleton />}
            {documents && submitted.length === 0 && !bring.length && <p className="cust-empty-line">No documents attached.</p>}
            {submitted.length > 0 && <ul className="cust-doc-list">{submitted.map(file => (
              <li key={file.id} className={file.status === 'Rejected' ? 'is-rejected' : ''}>
                <Paperclip size={14}/>
                <span><strong>{file.docType || 'Document'}</strong><small>{file.name}{file.savedDocId ? ' · from My documents' : ''}</small>{file.status === 'Rejected' && file.reviewNote && <small className="cust-doc-reason">Reason: {file.reviewNote}</small>}</span>
                <em className={`cust-doc-status is-${String(file.status || 'Uploaded').toLowerCase()}`}>{CUSTOMER_DOC_STATUS[file.status] || 'Received'}</em>
                <DocumentButtons file={file} onError={setDocError}/>
                {file.status === 'Rejected' && canReplace && <ReplaceDocument application={item} file={file} onReplaced={() => setDocsVersion(value => value + 1)} onError={setDocError}/>}
              </li>
            ))}</ul>}
            {docError && <div className="application-error" role="alert">{docError}</div>}
            {bring.length > 0 && <p className="cust-bring">To bring to the centre: {bring.join('; ')}</p>}
          </section>
          <section className="cust-card">
            <h3>Charges</h3>
            <dl className="cust-dl">
              <div><dt>SevaPoint service charge</dt><dd>{fee(item.serviceCharge)}</dd></div>
              <div><dt>Government fee</dt><dd>{fee(item.governmentFee)}</dd></div>
            </dl>
          </section>
        </div>
        <aside className="cust-side-col">
          <section className="cust-card"><h3>History</h3><StatusTimeline applicationId={item.id} viewer="customer" refreshKey={item.status}/></section>
          {CUSTOMER_CANCELLABLE.includes(item.status) && <CancelRequest application={item} />}
        </aside>
      </div>
    </div>
  );
}

/** "Replace" for a file the centre rejected (T-23): picks a new file, checks it, uploads it as a new copy. */
function ReplaceDocument({ application, file, onReplaced, onError }) {
  const { currentUser } = useApp();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const pick = async (event) => {
    const chosen = event.target.files?.[0];
    event.target.value = '';
    if (!chosen) return;
    setBusy(true);
    onError('');
    try {
      const { files, error } = await prepareFiles([chosen]);
      if (error) { onError(error); return; }
      await replaceDocument(application, file, files[0], currentUser);
      setDone(true);
      onReplaced();
    } catch (error) {
      onError(friendlyError(error));
    } finally {
      setBusy(false);
    }
  };
  if (done) return null;
  return (
    <label className={`doc-button cust-replace-button${busy ? ' is-busy' : ''}`}>
      <RefreshCw size={14} aria-hidden="true"/> {busy ? 'Uploading…' : 'Replace'}
      <input type="file" className="sr-only" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={pick} disabled={busy} aria-label={`Replace ${file.docType || file.name} (PDF, JPG or PNG, up to ${MAX_FILE_SIZE_TEXT})`}/>
    </label>
  );
}

const CANCEL_REASONS = ['I don’t need this service any more', 'I applied somewhere else', 'I chose the wrong service', 'I will visit the centre instead', 'Other reason'];

/** Cancel with a reason (PRD C-19). Shown while the customer may still cancel. */
function CancelRequest({ application }) {
  const { currentUser } = useApp();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [other, setOther] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const finalReason = reason === 'Other reason' ? other.trim() : reason;

  const confirm = async (event) => {
    event.preventDefault();
    if (!finalReason) { setError(reason === 'Other reason' ? 'Please write the reason.' : 'Please choose a reason.'); return; }
    setBusy(true);
    setError('');
    try {
      await cancelApplication(application, currentUser, finalReason.slice(0, 300));
    } catch (err) {
      setError(friendlyError(err));
      setBusy(false);
    }
  };

  return (
    <section className="cust-card cust-cancel">
      <h3>Don’t need this any more?</h3>
      {!open && <><p>You can cancel while the request is waiting to be reviewed or waiting for you.</p><button type="button" className="button button-outline" onClick={() => setOpen(true)}>Cancel request</button></>}
      {open && (
        <form onSubmit={confirm}>
          <fieldset className="cust-reasons">
            <legend>Why are you cancelling?</legend>
            {CANCEL_REASONS.map(text => <label key={text}><input type="radio" name="cancel-reason" value={text} checked={reason === text} onChange={() => setReason(text)}/> {text}</label>)}
          </fieldset>
          {reason === 'Other reason' && <label className="cust-reason-other">Your reason<textarea rows="2" maxLength="300" value={other} onChange={event => setOther(event.target.value)} autoFocus/></label>}
          {error && <div className="application-error" role="alert">{error}</div>}
          <p>This cannot be undone. Any fee already paid follows the cancellation policy.</p>
          <div className="cust-cancel-actions">
            <button type="button" className="button button-outline" onClick={() => { setOpen(false); setReason(''); setError(''); }}>Keep request</button>
            <button type="submit" className="button cust-danger" disabled={busy}>{busy ? 'Cancelling…' : 'Cancel request'}</button>
          </div>
        </form>
      )}
    </section>
  );
}

// ---------- /customer/notifications ----------
export function CustomerNotifications() {
  const { notifications, notificationsError } = useOutletContext();
  const navigate = useNavigate();
  const unread = (notifications || []).filter(item => !item.readAt).length;
  const open = (item) => {
    if (!item.readAt) markNotificationRead(item.id).catch(() => {});
    if (item.applicationId) navigate(`/customer/applications/${item.applicationId}`);
  };
  return (
    <section className="cust-card">
      <div className="cust-card-head"><h3>{unread ? `${unread} unread` : 'All caught up'}</h3>{unread > 0 && <button type="button" className="text-link" onClick={() => markAllNotificationsRead(notifications).catch(() => {})}><CheckCheck size={15}/> Mark all as read</button>}</div>
      {notificationsError && <div className="application-error" role="alert">{notificationsError}</div>}
      {notifications === null && <Skeleton />}
      {notifications?.length === 0 && !notificationsError && <div className="cust-empty"><Bell size={24}/><strong>No notifications yet</strong><p>You will be told here when SevaPoint updates one of your requests.</p></div>}
      {notifications?.length > 0 && <ul className="cust-notification-list">{notifications.map(item => (
        <li key={item.id}><button type="button" className={item.readAt ? '' : 'is-unread'} onClick={() => open(item)}>
          <i aria-hidden="true"/>
          <span><strong>{item.title}</strong>{item.body && <span>{item.body}</span>}<small>{formatDateTime(item.createdAt)}{!item.readAt ? ' · New' : ''}</small></span>
          {item.applicationId && <ArrowRight size={15} aria-hidden="true"/>}
        </button></li>
      ))}</ul>}
    </section>
  );
}

// ---------- /customer/profile ----------
const OPTIONS = {
  gender: ['Female', 'Male', 'Other', 'Prefer not to say'],
  maritalStatus: ['Unmarried', 'Married', 'Widowed', 'Divorced'],
  socialCategory: ['General', 'OBC', 'SC', 'ST', 'VJ / NT', 'SBC', 'EWS', 'Other'],
  education: ['Below 10th', '10th pass', '12th pass', 'Diploma / ITI', 'Graduate', 'Post-graduate', 'Other'],
  occupation: ['Student', 'Farmer', 'Salaried job', 'Self-employed / business', 'Daily wage worker', 'Homemaker', 'Looking for work', 'Retired', 'Other'],
};
const MOBILE = { type: 'tel', inputMode: 'numeric', pattern: '[6-9][0-9]{9}', maxLength: 10, title: '10-digit mobile number' };
/** My profile form: [section, help line, fields]. A field: [name, label, type, hint, extra input props]. */
const profileGroups = [
  ['Contact details', 'How SevaPoint reaches you about your requests.', [
    ['fullName', 'Full name', 'text', 'As written on your Aadhaar card.', { required: true, autoComplete: 'name', maxLength: 100 }],
    ['mobile', 'Mobile number', 'tel', '10 digits, without +91.', { ...MOBILE, required: true, autoComplete: 'tel-national' }],
    ['alternateMobile', 'Another mobile number', 'tel', 'Optional. A family member we can call.', MOBILE],
    ['email', 'Email address', 'email', 'Used to log in. Ask the centre to change it.', { readOnly: true }],
  ]],
  ['Personal details', 'Filled into your application forms, so you do not type them every time.', [
    ['dateOfBirth', 'Date of birth', 'date', '', { max: new Date().toISOString().slice(0, 10) }],
    ['gender', 'Gender', 'select'],
    ['maritalStatus', 'Marital status', 'select'],
    ['socialCategory', 'Category', 'select', 'Needed for caste certificate, scholarship and job forms.'],
    ['education', 'Highest education', 'select'],
    ['occupation', 'Occupation', 'select'],
  ]],
  ['Family / guardian details', 'Most government forms ask for these names. Write them as on your documents.', [
    ['fatherName', 'Father’s / husband’s name', 'text', '', { maxLength: 100 }],
    ['motherName', 'Mother’s name', 'text', '', { maxLength: 100 }],
  ]],
  ['Address', 'Your current home address, as on your documents.', [
    ['address', 'House no., street, area / village', 'textarea', '', { autoComplete: 'street-address', maxLength: 500 }],
    ['city', 'City / town / village', 'text', '', { maxLength: 80 }],
    ['taluka', 'Taluka', 'text', '', { maxLength: 80 }],
    ['district', 'District', 'text', '', { maxLength: 80 }],
    ['state', 'State', 'text', '', { placeholder: 'Maharashtra', maxLength: 80 }],
    ['pincode', 'PIN code', 'text', '6 digits.', { inputMode: 'numeric', pattern: '[0-9]{6}', maxLength: 6, title: '6-digit PIN code', autoComplete: 'postal-code' }],
  ]],
];

export function CustomerProfile() {
  const { currentUser, profile, updateCurrentUser } = useApp();
  const completion = useProfileCompletion();
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const save = async (event) => {
    event.preventDefault();
    const found = fieldErrors(event.currentTarget.elements);
    setErrors(found);
    if (Object.keys(found).length) {
      event.currentTarget.elements[Object.keys(found)[0]]?.focus();
      setMessage({ type: 'error', text: 'Please fix the highlighted fields.' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const saved = await saveProfileToServer(currentUser.uid, Object.fromEntries(new FormData(event.currentTarget).entries()));
      updateCurrentUser(saved);
      setMessage({ type: 'success', text: 'Your profile has been saved.' });
    } catch (error) {
      setMessage({ type: 'error', text: friendlyError(error) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cust-stack">
      <section className="cust-card cust-profile-top">
        <span className="cust-avatar is-large">{(currentUser.fullName || 'S').slice(0, 1).toUpperCase()}</span>
        <div><h2>{currentUser.fullName || 'Your profile'}</h2><p>{completion.done} of {completion.total} details added. These are filled into your application forms, and only you and SevaPoint staff can see them.</p><div className="cust-mini-bar"><b style={{ width: `${completion.percent}%` }}/></div></div>
      </section>
      <form className="cust-card cust-profile-form" onSubmit={save} noValidate onInput={event => errors[event.target.name] && setErrors(({ [event.target.name]: _, ...rest }) => rest)}>
        <p className="cust-form-note">Fields marked <b aria-hidden="true">*</b><span className="sr-only">with a star</span> are required. Everything else is optional but saves time when you apply.</p>
        {profileGroups.map(([group, help, fields], index) => (
          <fieldset key={group}>
            <legend><span className="cust-step">{index + 1}</span>{group}</legend>
            <p className="cust-fieldset-help">{help}</p>
            <div className="cust-fields">
              {fields.map(([name, label, type, hint, extra = {}]) => (
                <label key={name} className={type === 'textarea' ? 'is-wide' : ''}>
                  <span>{label}{extra.required && <b className="cust-req" aria-hidden="true"> *</b>}</span>
                  {type === 'select'
                    ? <select name={name} defaultValue={profile[name] || ''}><option value="">Select</option>{OPTIONS[name].map(option => <option key={option}>{option}</option>)}{profile[name] && !OPTIONS[name].includes(profile[name]) && <option>{profile[name]}</option>}</select>
                    : type === 'textarea'
                      ? <textarea name={name} rows="2" defaultValue={profile[name] || ''} {...extra}/>
                      : <input name={name} type={type} defaultValue={profile[name] || ''} aria-readonly={extra.readOnly || undefined} aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${name}-error` : undefined} {...extra}/>}
                  {errors[name] ? <small className="cust-field-error" id={`${name}-error`}>{errors[name]}</small> : hint && <small>{hint}</small>}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        {message && <div className={message.type === 'error' ? 'application-error' : 'application-success'} role={message.type === 'error' ? 'alert' : 'status'}>{message.type === 'success' && <CheckCircle2 size={16}/>}{message.text}</div>}
        <div className="cust-form-actions"><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button></div>
      </form>
      <MyDocuments />
      <ChangePassword />
    </div>
  );
}

// ---------- Change password (bottom of My profile; /customer/security redirects here) ----------
function ChangePassword() {
  const { hash } = useLocation();
  useEffect(() => { if (hash === '#password') document.getElementById('password')?.scrollIntoView({ block: 'start' }); }, [hash]);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const current = String(form.get('currentPassword') || '');
    const next = String(form.get('newPassword') || '');
    const weak = passwordProblem(next);
    if (weak) { setMessage({ type: 'error', text: weak }); return; }
    if (next !== String(form.get('confirmNewPassword') || '')) { setMessage({ type: 'error', text: 'The new passwords do not match.' }); return; }
    setSaving(true);
    setMessage(null);
    try {
      await changePassword(current, next);
      formElement.reset();
      setMessage({ type: 'success', text: 'Your password has been updated.' });
    } catch (error) {
      setMessage({ type: 'error', text: ['auth/invalid-credential', 'auth/wrong-password'].includes(error?.code) ? 'Your current password is incorrect.' : friendlyError(error) });
    } finally {
      setSaving(false);
    }
  };
  return (
    <form id="password" className="cust-card cust-password" onSubmit={submit}>
      <h3>Change password</h3>
      <p className="cust-empty-line">Use at least 8 characters: a short phrase is easy to remember and hard to guess. You stay logged in on this device.</p>
      <label>Current password<input type="password" name="currentPassword" autoComplete="current-password" required/></label>
      <label>New password<input type="password" name="newPassword" autoComplete="new-password" minLength={MIN_PASSWORD} required/></label>
      <label>Confirm new password<input type="password" name="confirmNewPassword" autoComplete="new-password" minLength={MIN_PASSWORD} required/></label>
      {message && <div className={message.type === 'error' ? 'application-error' : 'application-success'} role={message.type === 'error' ? 'alert' : 'status'}>{message.text}</div>}
      <div className="cust-form-actions"><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Updating…' : 'Update password'}</button></div>
      <p className="cust-empty-line">Forgot your current password? Log out and use “Forgot password?” on the login page.</p>
    </form>
  );
}
