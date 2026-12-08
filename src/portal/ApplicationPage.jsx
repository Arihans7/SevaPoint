import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BadgeCheck, CheckCircle2, FileCheck2, Paperclip, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRequiredDocuments } from '../data/services';
import { cancelApplication, CLOSED_STATUSES, saveApplication } from '../services/applicationService';
import { DOCUMENT_STORAGE, formatFileSize, listDocuments, listSavedDocuments, MAX_FILE_SIZE_TEXT, MAX_FILES, MAX_TOTAL_SIZE, MAX_TOTAL_SIZE_TEXT, prepareFiles, validateFiles } from '../services/documentService';
import { friendlyError } from '../services/helpers';
import { formatRupees } from '../lib/format';
import usePageTitle from '../lib/usePageTitle';
import Skeleton from '../components/Skeleton';
import DocumentButtons from '../components/DocumentButtons';
import { documentKind } from '../lib/documentKinds';
import { answerErrors, answersForSaving, answerText, initialAnswers } from '../lib/formFields';

const FIELDS = ['applicantName', 'mobile', 'email', 'address', 'notes'];
const ACCEPT = '.pdf,.jpg,.jpeg,.png';
// Documents worded "if requested", "if applicable", "optional" … are not required; nor are checklist notes
// that are not files (photo size, number of copies). Admins can write "(optional)" in a service's list.
const isOptionalDocument = (name) => /\bif\b|optional|no documents|number of copies|size or format/i.test(name);
const fee = (value) => (value === null || value === undefined ? 'Confirmed at the centre' : value === 0 ? 'No charge' : formatRupees(value));

/**
 * /customer/applications/new?service=…  — a new application
 * /customer/applications/:id/edit       — continue a saved draft
 * Steps: form (with Save as draft) → review → submitted.
 */
export default function ApplicationPage() {
  const { currentUser, profile, findService, catalogLoaded, applications, applicationsLoaded } = useApp();
  const { id: draftId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const draft = draftId ? applications.find(item => item.id === draftId) || null : null;
  const serviceName = draft ? draft.serviceName : searchParams.get('service');
  const service = serviceName ? findService(serviceName) : { id: null, name: '' };

  const [step, setStep] = useState('form');
  const [values, setValues] = useState(null);
  const [files, setFiles] = useState({});          // { [document name]: File }
  const [extraFiles, setExtraFiles] = useState([]); // other supporting files
  const [bring, setBring] = useState([]);           // documents the customer will bring to the centre
  const [existing, setExisting] = useState([]);     // files already saved with the draft
  const [savedDocs, setSavedDocs] = useState([]);   // My documents (Aadhaar, photo…), reused automatically
  const [skipSaved, setSkipSaved] = useState({});   // { [document name]: true } when the customer picks another file instead
  const [checklistOpen, setChecklistOpen] = useState(false); // phones: the checklist starts folded (the Documents section below lists the same items)
  const [saveToProfile, setSaveToProfile] = useState(true); // new files of a known kind also go to My documents
  const [docError, setDocError] = useState('');
  const [consent, setConsent] = useState(false);
  // After the first "Save as draft" the page moves to the draft's own link and shows this message there.
  const [message, setMessage] = useState(location.state?.savedMessage ? { type: 'success', text: location.state.savedMessage } : null);
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState(null);
  const [duplicateOk, setDuplicateOk] = useState(false);
  const [answers, setAnswers] = useState({});       // the service's extra questions (T-40): only what the customer changed
  const [answerProblems, setAnswerProblems] = useState({});
  usePageTitle(serviceName ? `Apply: ${serviceName}` : 'Apply');

  // Fill the form once: from the draft, or from the customer's profile.
  useEffect(() => {
    if (values || (draftId && !draft)) return;
    const saved = draft?.formData || {};
    setValues({
      applicantName: saved.applicantName ?? (profile.fullName || currentUser.fullName || ''),
      mobile: saved.mobile ?? (profile.mobile || currentUser.mobile || ''),
      email: saved.email ?? (profile.email || currentUser.email || ''),
      address: saved.address ?? (profile.address || ''),
      notes: saved.notes ?? '',
    });
    setBring(Array.isArray(saved.bringToCentre) ? saved.bringToCentre : []);
  }, [values, draftId, draft, profile, currentUser]);

  // A draft's files that are already saved.
  useEffect(() => {
    if (!draftId) { setExisting([]); return undefined; }
    let active = true;
    listDocuments(draftId).then(list => active && setExisting(list)).catch(() => active && setExisting([]));
    return () => { active = false; };
  }, [draftId, draft?.documentCount]);

  useEffect(() => {
    let active = true;
    listSavedDocuments(currentUser?.uid).then(list => active && setSavedDocs(list)).catch(() => active && setSavedDocs([]));
    return () => { active = false; };
  }, [currentUser?.uid]);

  const documentList = useMemo(() => {
    const names = service.documents?.length ? service.documents : (serviceName ? getRequiredDocuments(serviceName) : []);
    return names.map(name => ({ name, optional: isOptionalDocument(name) }));
  }, [service.documents, serviceName]);

  const savedFor = (name) => existing.filter(file => file.docType === name);
  const profileDocOf = (doc) => { const kind = documentKind(doc.name); return kind ? savedDocs.find(item => item.kind === kind) || null : null; };
  const profileDocFor = (doc) => (skipSaved[doc.name] ? null : profileDocOf(doc));
  const statusOf = (doc) => {
    if (files[doc.name]) return 'new';
    if (savedFor(doc.name).length) return 'saved';
    if (profileDocFor(doc)) return 'profile';
    if (bring.includes(doc.name)) return 'bring';
    return doc.optional ? 'optional' : 'missing';
  };
  const missing = documentList.filter(doc => statusOf(doc) === 'missing');
  // Extra questions of this service (T-40); a draft's saved answers fill them in.
  const questions = service.formFields || [];
  const answerValues = { ...initialAnswers(questions, draft?.formData?.answers), ...answers };
  const requiredCount = documentList.filter(doc => !doc.optional).length;
  const readyCount = requiredCount - missing.length;
  // Another open request for the same service (PRD C-13). Drafts and finished requests do not count.
  const duplicates = applications.filter(app => app.id !== draftId && app.status !== 'Draft' && !CLOSED_STATUSES.includes(app.status)
    && (service.id && app.serviceId ? app.serviceId === service.id : app.service === service.name));

  // ---- early returns (all hooks are above) ----
  if (!draftId && !serviceName) return <Navigate to="/customer/apply" replace />;
  // A draft saved a moment ago may not be in the live list yet.
  const waitingForDraft = draftId && !draft && location.state?.savedMessage;
  if (!catalogLoaded || (draftId && !applicationsLoaded) || waitingForDraft) return <Skeleton page label="Loading…" lines={4} />;

  // Shown inside the customer portal layout (sidebar and top bar come from CustomerLayout).
  const shell = (children) => <div className="cust-apply">{children}</div>;

  // After submitting a draft the live list already says "Submitted": keep showing the done screen.
  if (draftId && step !== 'done' && (!draft || draft.status !== 'Draft')) {
    return shell(<>
      <Link className="application-back" to="/customer/dashboard">← My Account</Link>
      <div className="application-heading"><div><div className="eyebrow">Service application</div><h1>{draft ? 'This application is already submitted' : 'Draft not found'}</h1>
        <p>{draft ? `${draft.reference} is now “${draft.status}”. You can follow it from My Account.` : 'It may have been removed, or the link is wrong.'}</p></div></div>
      <Link className="button button-primary" to="/customer/dashboard">Go to My Account <ArrowRight size={16}/></Link>
    </>);
  }

  // A link can name a service that does not exist, was hidden, or is closed for applications.
  if (!service.id || service.isOpen === false) {
    return shell(<>
      <Link className="application-back" to="/customer/apply">← Back to services</Link>
      <div className="application-heading"><div><div className="eyebrow">Service application</div><h1>{serviceName}</h1>
        <p>{service.id
          ? 'Applications for this service are closed at the moment. Please check again later or contact the centre.'
          : 'This service is not available for online applications. It may have been renamed or removed.'}</p></div></div>
      <div className="portal-form-actions"><Link className="button button-primary" to="/customer/apply">Choose another service <ArrowRight size={16}/></Link><Link className="button button-outline" to="/contact">Contact the centre</Link></div>
    </>);
  }

  if (!values) return <Skeleton page label="Loading…" lines={4} />;

  const setValue = (name) => (event) => setValues(current => ({ ...current, [name]: event.target.value }));
  const newFiles = () => [
    ...documentList.filter(doc => files[doc.name]).map(doc => ({ file: files[doc.name], docType: doc.name, saveAs: saveToProfile ? documentKind(doc.name) : null })),
    ...documentList.filter(doc => statusOf(doc) === 'profile').map(doc => ({ saved: profileDocFor(doc), docType: doc.name })),
    ...extraFiles.map(file => ({ file, docType: 'Other document' })),
  ];
  const formData = () => ({
    ...Object.fromEntries(FIELDS.map(name => [name, String(values[name] || '').trim()])),
    bringToCentre: bring.filter(name => documentList.some(doc => doc.name === name && statusOf(doc) === 'bring')),
    ...(questions.length ? { answers: answersForSaving(questions, answerValues), formVersion: service.formVersion || 0 } : {}),
  });
  const setAnswer = (id, value) => { setAnswers(current => ({ ...current, [id]: value })); setAnswerProblems(current => ({ ...current, [id]: undefined })); };
  const checkFiles = () => {
    const items = newFiles();
    if (existing.length + items.length > MAX_FILES) return `Please attach no more than ${MAX_FILES} files in total.`;
    const uploads = items.filter(item => item.file).map(item => item.file); // reused saved documents are not uploaded again
    const total = [...existing, ...uploads].reduce((sum, file) => sum + (file.size || 0), 0);
    if (total > MAX_TOTAL_SIZE) return `All files together are ${formatFileSize(total)}. One application can have up to ${MAX_TOTAL_SIZE_TEXT} in total. Remove a file or bring it to the centre.`;
    return validateFiles(uploads);
  };

  // Photos are shrunk in the browser right away, so the customer sees the size that will be saved.
  const pickFile = (name) => async (event) => {
    const input = event.target;
    if (!input.files?.[0]) return;
    const { files: ready, error } = await prepareFiles([input.files[0]]);
    if (error) { setMessage({ type: 'error', text: error }); input.value = ''; return; }
    const file = ready[0];
    setMessage(null);
    setFiles(current => ({ ...current, [name]: file }));
    setBring(current => current.filter(item => item !== name));
  };
  const toggleBring = (name) => (event) => {
    setBring(current => (event.target.checked ? [...new Set([...current, name])] : current.filter(item => item !== name)));
    if (event.target.checked) setFiles(current => { const next = { ...current }; delete next[name]; return next; });
  };

  const persist = async (submit) => {
    const fileError = checkFiles();
    if (fileError) { setMessage({ type: 'error', text: fileError }); return; }
    setBusy(submit ? 'submit' : 'draft');
    setMessage(null);
    try {
      const saved = await saveApplication({ user: currentUser, service, draft, formData: formData(), documents: newFiles(), submit });
      setFiles({});
      listSavedDocuments(currentUser?.uid, { fresh: true }).then(setSavedDocs).catch(() => {});
      setExtraFiles([]);
      if (submit) {
        setResult(saved);
        setStep('done');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const text = `Draft ${saved.referenceNo} saved. You can continue it any time from My Account.`;
        if (draftId) setMessage({ type: 'success', text });
        else navigate(`/customer/applications/${saved.id}/edit`, { replace: true, state: { savedMessage: text } });
      }
    } catch (error) {
      setMessage({ type: 'error', text: friendlyError(error) || 'The application could not be saved. Please try again.' });
    } finally {
      setBusy('');
    }
  };

  const discardDraft = async () => {
    if (!draft || !window.confirm(`Discard draft ${draft.reference}? It will be marked as cancelled.`)) return;
    setBusy('discard');
    try {
      await cancelApplication(draft, currentUser, 'Draft discarded by the customer');
      navigate('/customer/applications', { replace: true });
    } catch (error) {
      setMessage({ type: 'error', text: friendlyError(error) });
      setBusy('');
    }
  };

  const goToReview = (event) => {
    event.preventDefault();
    if (duplicates.length && !duplicateOk) {
      setMessage({ type: 'error', text: 'You already have an open request for this service. Tick the box above if this is a separate, new request.' });
      return;
    }
    const problems = answerErrors(questions, answerValues);
    setAnswerProblems(problems);
    if (Object.keys(problems).length) {
      setMessage({ type: 'error', text: `Please check: ${questions.filter(field => problems[field.id]).map(field => field.label).join('; ')}.` });
      document.getElementById(`answer-${Object.keys(problems)[0]}`)?.focus();
      return;
    }
    if (missing.length) {
      setMessage({ type: 'error', text: `Please attach or mark “I will bring it” for: ${missing.map(doc => doc.name).join('; ')}.` });
      return;
    }
    const fileError = checkFiles();
    if (fileError) { setMessage({ type: 'error', text: fileError }); return; }
    setMessage(null);
    setConsent(false);
    setStep('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const heading = (
    <div className="application-heading"><div><div className="eyebrow">Service application{draft ? ` · Draft ${draft.reference}` : ''}</div><h1>{service.name}</h1>
      <p>{step === 'review' ? 'Check everything once more, then submit your request.' : 'Fill in your details and attach the documents. You can save a draft and finish later.'}</p></div>
      <ol className="application-steps" aria-label="Steps">
        {[['form', 'Details'], ['review', 'Review'], ['done', 'Submitted']].map(([key, label], index) => (
          <li key={key} className={step === key ? 'is-current' : ''} aria-current={step === key ? 'step' : undefined}><span>{index + 1}</span>{label}</li>
        ))}
      </ol>
    </div>
  );

  const flash = message && <div className={message.type === 'error' ? 'application-error' : 'application-success'} role={message.type === 'error' ? 'alert' : 'status'}>{message.type === 'success' && <CheckCircle2 size={17}/>}{message.text}</div>;

  // ---- step 3: submitted ----
  if (step === 'done' && result) {
    return shell(<>
      {heading}
      <section className="application-form-card application-done">
        <CheckCircle2 size={34}/>
        <h2>Request submitted</h2>
        <p>Your reference number is <strong>{result.referenceNo}</strong>. Keep it for any call or visit. You will see every update in My Account.</p>
        {bring.length > 0 && <div className="submitted-bring"><p><strong>Please bring these to the centre:</strong></p><ul>{bring.map(item => <li key={item}>{item}</li>)}</ul></div>}
        <div className="portal-form-actions"><Link className="button button-primary" to="/customer/dashboard">Go to My Account <ArrowRight size={16}/></Link><Link className="button button-outline" to="/customer/apply">Apply for another service</Link></div>
      </section>
    </>);
  }

  // ---- step 2: review ----
  if (step === 'review') {
    const describe = (doc) => {
      const state = statusOf(doc);
      if (state === 'new') return files[doc.name].name;
      if (state === 'saved') return savedFor(doc.name).map(file => file.name).join(', ');
      if (state === 'profile') return `${profileDocFor(doc).name} (from My documents)`;
      if (state === 'bring') return 'I will bring it to the centre';
      return 'Not attached (optional)';
    };
    return shell(<>
      <button type="button" className="application-back" onClick={() => setStep('form')}>← Edit details</button>
      {heading}
      <section className="application-form-card application-review">
        <h2>Your details</h2>
        <dl className="application-review-list">
          <div><dt>Applicant</dt><dd>{values.applicantName || '—'}</dd></div>
          <div><dt>Mobile</dt><dd>{values.mobile || '—'}</dd></div>
          <div><dt>Email</dt><dd>{values.email || '—'}</dd></div>
          <div><dt>Address</dt><dd>{values.address || '—'}</dd></div>
          {values.notes && <div><dt>Additional information</dt><dd>{values.notes}</dd></div>}
        </dl>
        {questions.length > 0 && <><h2>About this request</h2><dl className="application-review-list">{questions.map(field => <div key={field.id}><dt>{field.label}</dt><dd>{answerText(field.type === 'checkbox' ? answerValues[field.id] === true : answerValues[field.id])}</dd></div>)}</dl></>}
        <h2>Documents</h2>
        <dl className="application-review-list">
          {documentList.map(doc => <div key={doc.name}><dt>{doc.name}</dt><dd>{describe(doc)}</dd></div>)}
          {(extraFiles.length > 0 || existing.some(file => file.docType === 'Other document' || !file.docType)) && <div><dt>Other documents</dt><dd>{[...existing.filter(file => file.docType === 'Other document' || !file.docType), ...extraFiles].map(file => file.name).join(', ')}</dd></div>}
        </dl>
        <h2>Charges</h2>
        <dl className="application-review-list">
          <div><dt>SevaPoint service charge</dt><dd>{fee(service.serviceCharge)}</dd></div>
          <div><dt>Government fee (paid to the department)</dt><dd>{fee(service.governmentFee)}</dd></div>
        </dl>
        <p className="application-field-hint">You pay at the centre. Nothing is charged online.</p>
        <label className="application-consent"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)}/> I confirm that the information above is correct to the best of my knowledge, and I agree to SevaPoint using it to process this request.</label>
        {flash}
        <div className="portal-form-actions">
          <button type="button" className="button button-outline" onClick={() => setStep('form')}><ArrowLeft size={16}/> Edit</button>
          <button type="button" className="button button-primary" disabled={!consent || Boolean(busy)} onClick={() => persist(true)}>{busy === 'submit' ? 'Submitting…' : 'Submit service request'} <ArrowRight size={16}/></button>
        </div>
        <p className="application-field-hint">Submitting sends your request to SevaPoint. It does not submit a government application by itself.</p>
      </section>
    </>);
  }

  // ---- step 1: form ----
  return shell(<>
    <Link className="application-back" to={draft ? '/customer/applications' : '/customer/apply'}>← {draft ? 'My applications' : 'Back to services'}</Link>
    {heading}
    <div className="application-layout">
      <aside className={`requirements-card${checklistOpen ? ' is-open' : ''}`}>
        <div className="requirements-title"><span><FileCheck2 size={19}/></span><div><h2>Document checklist</h2><p>{missing.length ? `${missing.length} required item${missing.length === 1 ? '' : 's'} still to attach or mark.` : 'All required items are covered.'}</p></div></div>
        <button type="button" className="requirements-toggle" aria-expanded={checklistOpen} aria-controls="requirements-body" onClick={() => setChecklistOpen(open => !open)}>{checklistOpen ? 'Hide the list' : `Show all ${documentList.length} documents`}</button>
        <div id="requirements-body" className="requirements-body">
        <ul>{documentList.map((doc, index) => <li key={doc.name} className={`doc-check doc-${statusOf(doc)}`}><span>{String(index + 1).padStart(2, '0')}</span>{doc.name}{doc.optional && <small> (optional)</small>}</li>)}</ul>
        <div className="requirements-note"><ShieldCheck size={16}/><p>This is a general guidance checklist. Exact requirements, formats, eligibility and fees can change by department and applicant category. Confirm the latest official requirements with SevaPoint before submitting.</p></div>
        </div>
      </aside>
      <section className="application-form-card">
        <div className="application-form-heading"><div className="eyebrow">Your details</div><h2>Applicant information</h2><p>We have filled in details from your profile where available. You can edit them for this request.</p></div>
        {duplicates.length > 0 && (
          <div className="application-duplicate" role="note">
            <strong>You already have {duplicates.length === 1 ? 'a request' : 'requests'} for this service</strong>
            <ul>{duplicates.map(app => <li key={app.id}><Link to={`/customer/applications/${app.id}`}>{app.reference}</Link>: {app.status}, submitted {app.submittedAtText}</li>)}</ul>
            <label><input type="checkbox" checked={duplicateOk} onChange={event => setDuplicateOk(event.target.checked)}/> Yes, this is a separate, new request (for example, for another family member).</label>
          </div>
        )}
        <form className="portal-profile-form" onSubmit={goToReview}>
          <label className="portal-field">Applicant full name<input name="applicantName" value={values.applicantName} onChange={setValue('applicantName')} required maxLength="100"/></label>
          <label className="portal-field">Mobile number<input name="mobile" type="tel" value={values.mobile} onChange={setValue('mobile')} required maxLength="15"/></label>
          <label className="portal-field">Email address<input name="email" type="email" value={values.email} onChange={setValue('email')}/></label>
          <label className="portal-field portal-field-wide">Current address<textarea name="address" rows="2" value={values.address} onChange={setValue('address')} placeholder="Enter your current address"/></label>

          {questions.length > 0 && (
            <fieldset className="portal-field-wide application-questions">
              <legend>About this request</legend>
              {questions.map(field => <Question key={field.id} field={field} value={answerValues[field.id]} problem={answerProblems[field.id]} onChange={value => setAnswer(field.id, value)}/>)}
            </fieldset>
          )}

          <fieldset className="portal-field-wide application-docs">
            <legend>Documents</legend>
            <p className="application-field-hint">PDF, JPG or PNG, up to {MAX_FILE_SIZE_TEXT} each and {MAX_TOTAL_SIZE_TEXT} in total. Photos are made smaller automatically. For every required item, attach a file or tick “I will bring it to the centre”. {DOCUMENT_STORAGE === 'local' ? 'Development mode: files are kept in this browser only.' : ''}</p>
            {documentList.map(doc => {
              const state = statusOf(doc);
              const saved = savedFor(doc.name);
              const inputId = `doc-${doc.name.replace(/\W+/g, '-').toLowerCase()}`;
              return (
                <div className={`application-doc-row is-${state}`} key={doc.name}>
                  <div className="application-doc-name"><label htmlFor={inputId}><strong>{doc.name}</strong></label><small>{doc.optional ? 'Optional' : 'Required'}</small></div>
                  <div className="application-doc-input">
                    {saved.length > 0 && <span className="application-doc-saved"><Paperclip size={13}/> {saved.map(file => file.name).join(', ')} (saved)</span>}
                    {state === 'profile' && (
                      <span className="application-doc-saved is-profile">
                        <BadgeCheck size={16} aria-hidden="true"/>
                        <span>Using your saved {profileDocFor(doc).label}<small>{profileDocFor(doc).name}</small></span>
                        <span className="application-doc-profile-actions">
                          <DocumentButtons file={profileDocFor(doc)} onError={setDocError}/>
                          <button type="button" className="application-doc-switch" onClick={() => setSkipSaved(current => ({ ...current, [doc.name]: true }))}>Use a different file</button>
                        </span>
                      </span>
                    )}
                    {skipSaved[doc.name] && profileDocOf(doc) && !files[doc.name] && !saved.length && <button type="button" className="application-doc-switch" onClick={() => setSkipSaved(current => ({ ...current, [doc.name]: false }))}>Use my saved {profileDocOf(doc).label} instead</button>}
                    {files[doc.name] && <span className="application-doc-saved"><Paperclip size={13}/> {files[doc.name].name} <small>{formatFileSize(files[doc.name].size)}</small></span>}
                    {state !== 'bring' && state !== 'profile' && <input id={inputId} type="file" accept={ACCEPT} onChange={pickFile(doc.name)} aria-describedby={`${inputId}-state`}/>}
                    {!saved.length && !files[doc.name] && state !== 'profile' && <label className="application-doc-bring"><input type="checkbox" checked={bring.includes(doc.name)} onChange={toggleBring(doc.name)}/> I will bring it to the centre</label>}
                    <span id={`${inputId}-state`} className="sr-only">{state === 'missing' ? 'Still needed' : state}</span>
                  </div>
                </div>
              );
            })}
            {docError && <div className="application-error" role="alert">{docError}</div>}
            {documentList.some(doc => documentKind(doc.name)) && <label className="application-doc-remember"><input type="checkbox" checked={saveToProfile} onChange={event => setSaveToProfile(event.target.checked)}/> Also save new files like Aadhaar, PAN or photo to My documents, so you do not upload them again</label>}
            <div className="application-doc-row">
              <div className="application-doc-name"><label htmlFor="doc-other"><strong>Other documents</strong></label><small>Optional</small></div>
              <div className="application-doc-input"><input id="doc-other" type="file" accept={ACCEPT} multiple onChange={async event => { const input = event.target; const { files: ready, error } = await prepareFiles(input.files); if (error) { setMessage({ type: 'error', text: error }); input.value = ''; return; } setMessage(null); setExtraFiles(ready); }}/></div>
            </div>
          </fieldset>

          <label className="portal-field portal-field-wide">Additional information (optional)<textarea name="notes" rows="3" value={values.notes} onChange={setValue('notes')} maxLength="1000" placeholder="Any details SevaPoint should know about this request"/></label>
          <div className="portal-field-wide">{flash}</div>
          <div className="portal-form-actions">
            <div className="application-doc-progress">
              {requiredCount > 0 && <p><strong>{readyCount} of {requiredCount}</strong> required documents ready{missing.length ? ` · ${missing.length} still needed` : ''}</p>}
              {requiredCount > 0 && <progress max={requiredCount} value={readyCount} aria-label="Required documents ready">{readyCount} of {requiredCount}</progress>}
              <p>{missing.length ? 'Attach a file or tick “I will bring it to the centre” for each one.' : 'Next you can review everything before submitting.'}</p>
            </div>
            <div className="application-actions">
              {draft && <button type="button" className="application-discard" disabled={Boolean(busy)} onClick={discardDraft}>{busy === 'discard' ? 'Discarding…' : 'Discard draft'}</button>}
              <button type="button" className="button button-outline" disabled={Boolean(busy)} onClick={() => persist(false)}>{busy === 'draft' ? 'Saving…' : 'Save as draft'}</button>
              <button className="button button-primary" type="submit" disabled={Boolean(busy)}>Review request <ArrowRight size={16}/></button>
            </div>
          </div>
        </form>
      </section>
    </div>
  </>);
}

const INPUT_TYPES = { text: 'text', number: 'text', date: 'date', email: 'email', mobile: 'tel' };

/** One extra question of the service's form (T-40). */
function Question({ field, value, problem, onChange }) {
  const id = `answer-${field.id}`;
  const describedBy = [field.help && `${id}-help`, problem && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const common = { id, 'aria-invalid': problem ? true : undefined, 'aria-describedby': describedBy };
  const help = field.help && <small id={`${id}-help`} className="application-field-hint">{field.help}</small>;
  const error = problem && <small id={`${id}-error`} className="application-question-error">{problem}</small>;
  if (field.type === 'checkbox') {
    return <div className="portal-field portal-field-wide application-question"><label className="application-question-check"><input type="checkbox" {...common} checked={value === true} onChange={event => onChange(event.target.checked)}/> {field.label}{field.required && <span className="application-required"> (required)</span>}</label>{help}{error}</div>;
  }
  const wide = field.type === 'textarea' ? ' portal-field-wide' : '';
  let input;
  if (field.type === 'textarea') input = <textarea {...common} rows="3" maxLength="500" value={value} onChange={event => onChange(event.target.value)}/>;
  else if (field.type === 'select') input = <select {...common} value={value} onChange={event => onChange(event.target.value)}><option value="">Choose…</option>{field.options.map(option => <option key={option}>{option}</option>)}</select>;
  else input = <input {...common} type={INPUT_TYPES[field.type] || 'text'} inputMode={field.type === 'number' || field.type === 'mobile' ? 'numeric' : undefined} maxLength={field.type === 'mobile' ? 10 : 500} value={value} onChange={event => onChange(event.target.value)}/>;
  return <div className={`portal-field application-question${wide}`}><label htmlFor={id}>{field.label}{!field.required && <small> (optional)</small>}</label>{input}{help}{error}</div>;
}
