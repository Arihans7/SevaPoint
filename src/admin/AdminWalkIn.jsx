import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Search, UserRound, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRequiredDocuments } from '../data/services';
import { createWalkInApplication } from '../services/applicationService';
import { MAX_FILE_SIZE_TEXT, MAX_FILES, MAX_TOTAL_SIZE_TEXT, prepareFiles, validateFiles } from '../services/documentService';
import { listCustomers } from '../services/userService';
import { friendlyError } from '../services/helpers';
import Skeleton from '../components/Skeleton';

const digitsOf = (value) => String(value || '').replace(/\D/g, '');

/** /admin/applications/new — an application for a customer at the counter (PRD A-14). */
export default function AdminWalkIn() {
  const { currentUser, serviceCatalog } = useApp();
  const { setAdminMessage } = useOutletContext();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preselect = params.get('customer');

  const [customers, setCustomers] = useState(null);
  const [lookup, setLookup] = useState('');
  const [customer, setCustomer] = useState(null); // a registered customer, or { isNew: true }
  const [person, setPerson] = useState({ fullName: '', mobile: '', email: '' });
  const [serviceId, setServiceId] = useState('');
  const [form, setForm] = useState({ address: '', notes: '' });
  const [seen, setSeen] = useState([]);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    listCustomers().then(list => {
      if (!active) return;
      setCustomers(list);
      // Opened from a customer's profile: start with that customer chosen.
      const chosen = preselect && list.find(item => item.id === preselect);
      if (chosen) {
        setCustomer(chosen);
        setPerson({ fullName: chosen.fullName || '', mobile: chosen.mobile || '', email: chosen.email || '' });
        setForm(current => ({ ...current, address: current.address || chosen.profile?.address || chosen.address || '' }));
      }
    }).catch(err => { if (active) { setCustomers([]); setError(friendlyError(err)); } });
    return () => { active = false; };
  }, [preselect]);

  const services = useMemo(() => serviceCatalog.flatMap(group => (group.services || [])
    .filter(service => service.id && service.isOpen !== false)
    .map(service => ({ ...service, group: group.title }))), [serviceCatalog]);
  const service = services.find(item => item.id === serviceId) || null;
  const checklist = service ? (service.documents?.length ? service.documents : getRequiredDocuments(service.name)) : [];

  const matches = useMemo(() => {
    const needle = lookup.trim().toLowerCase();
    const digits = digitsOf(needle);
    if (!customers || needle.length < 3) return [];
    return customers.filter(item => (digits.length >= 3 && digitsOf(item.mobile).includes(digits))
      || `${item.fullName || ''} ${item.email || ''}`.toLowerCase().includes(needle)).slice(0, 8);
  }, [customers, lookup]);

  const chooseCustomer = (item) => {
    setCustomer(item);
    setPerson({ fullName: item.fullName || '', mobile: item.mobile || '', email: item.email || '' });
    setForm(current => ({ ...current, address: current.address || item.profile?.address || '' }));
  };
  const startNew = () => {
    setCustomer({ isNew: true });
    const digits = digitsOf(lookup);
    setPerson({ fullName: digits.length >= 6 ? '' : lookup.trim(), mobile: digits.length >= 6 ? digits : '', email: '' });
  };
  const reset = () => { setCustomer(null); setPerson({ fullName: '', mobile: '', email: '' }); };

  // A registered customer with the same mobile already exists: link to that account instead.
  const sameMobile = customer?.isNew && digitsOf(person.mobile).length >= 10
    ? (customers || []).find(item => digitsOf(item.mobile).endsWith(digitsOf(person.mobile).slice(-10)))
    : null;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!customer) { setError('Choose the customer first.'); return; }
    if (!person.fullName.trim() || digitsOf(person.mobile).length < 10) { setError('Enter the customer’s name and a 10-digit mobile number.'); return; }
    if (!service) { setError('Choose the service.'); return; }
    if (files.length > MAX_FILES) { setError(`Attach no more than ${MAX_FILES} files.`); return; }
    const fileError = validateFiles(files);
    if (fileError) { setError(fileError); return; }
    setSaving(true);
    try {
      const owner = customer.isNew ? { fullName: person.fullName.trim(), mobile: person.mobile.trim(), email: person.email.trim() } : { ...customer, fullName: person.fullName.trim(), mobile: person.mobile.trim() };
      const result = await createWalkInApplication({
        staff: currentUser,
        customer: owner,
        service,
        formData: {
          applicantName: person.fullName.trim(),
          mobile: person.mobile.trim(),
          email: person.email.trim(),
          address: form.address.trim(),
          notes: form.notes.trim(),
          documentsSeen: seen,
        },
        documents: files.map(file => ({ file, docType: 'Scanned at the counter' })),
      });
      setAdminMessage(`Walk-in application ${result.referenceNo} created.`);
      navigate(`/admin/applications/${result.id}`);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Link className="admin-text-button admin-back-link" to="/admin/applications"><ArrowLeft size={15}/> All applications</Link>
      <section className="admin-panel">
        <div className="admin-panel-heading"><div><span className="eyebrow">At the counter</span><h2>New walk-in application</h2><p>For a customer who is at the centre. Find them by mobile number, or add their details if they have no account.</p></div></div>

        <form className="walkin-form" onSubmit={submit}>
          <fieldset>
            <legend>1. Customer</legend>
            {!customer && <>
              <label className="search-box walkin-lookup"><Search size={15}/><span className="sr-only">Find customer</span><input type="search" value={lookup} onChange={event => setLookup(event.target.value)} placeholder="Mobile number, name or email" autoFocus/></label>
              {customers === null && <Skeleton label="Loading customers…" />}
              {matches.length > 0 && <ul className="walkin-matches">{matches.map(item => (
                <li key={item.id}><button type="button" onClick={() => chooseCustomer(item)}><UserRound size={15}/><span><strong>{item.fullName || 'Unnamed customer'}</strong><small>{item.mobile || 'No mobile'} · {item.email}</small></span><ArrowRight size={14}/></button></li>
              ))}</ul>}
              {lookup.trim().length >= 3 && customers && !matches.length && <p className="status-timeline-empty">No registered customer found.</p>}
              <button type="button" className="button button-outline" onClick={startNew}>Customer without an account</button>
            </>}
            {customer && <>
              <div className="walkin-chosen"><span>{customer.isNew ? 'New customer (no account)' : 'Registered customer'}</span><button type="button" className="admin-icon-button" onClick={reset}><X size={14}/> Change</button></div>
              <div className="walkin-grid">
                <label>Full name<input value={person.fullName} onChange={event => setPerson(p => ({ ...p, fullName: event.target.value }))} required maxLength="100"/></label>
                <label>Mobile number<input type="tel" value={person.mobile} onChange={event => setPerson(p => ({ ...p, mobile: event.target.value }))} required maxLength="15"/></label>
                {customer.isNew && <label>Email (optional)<input type="email" value={person.email} onChange={event => setPerson(p => ({ ...p, email: event.target.value }))}/></label>}
              </div>
              {sameMobile && <p className="walkin-warning">A registered customer has this mobile: <strong>{sameMobile.fullName}</strong> ({sameMobile.email}). <button type="button" className="admin-text-button" onClick={() => chooseCustomer(sameMobile)}>Use that account</button></p>}
              {customer.isNew && <p className="application-field-hint">This application will not appear in any customer login. Give the customer the reference number.</p>}
            </>}
          </fieldset>

          <fieldset>
            <legend>2. Service</legend>
            <label className="walkin-service">Service<select value={serviceId} onChange={event => { setServiceId(event.target.value); setSeen([]); }} required>
              <option value="">Choose a service</option>
              {serviceCatalog.map(group => <optgroup key={group.id || group.title} label={group.title}>{services.filter(item => item.group === group.title).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</optgroup>)}
            </select></label>
            {service && checklist.length > 0 && <div className="walkin-checklist">
              <strong>Documents seen at the counter</strong>
              {checklist.map(name => <label key={name}><input type="checkbox" checked={seen.includes(name)} onChange={event => setSeen(current => (event.target.checked ? [...current, name] : current.filter(item => item !== name)))}/> {name}</label>)}
            </div>}
          </fieldset>

          <fieldset>
            <legend>3. Details</legend>
            <div className="walkin-grid">
              <label className="walkin-wide">Address<textarea rows="2" value={form.address} onChange={event => setForm(f => ({ ...f, address: event.target.value }))}/></label>
              <label className="walkin-wide">Notes for the team<textarea rows="2" maxLength="1000" value={form.notes} onChange={event => setForm(f => ({ ...f, notes: event.target.value }))}/></label>
              <label className="walkin-wide">Scanned documents (optional)<input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={async event => { const input = event.target; const { files: ready, error: fileError } = await prepareFiles(input.files); if (fileError) { setError(fileError); input.value = ''; setFiles([]); return; } setError(''); setFiles(ready); }}/><small>Up to {MAX_FILES} files, {MAX_FILE_SIZE_TEXT} each, {MAX_TOTAL_SIZE_TEXT} in total. Photos are made smaller automatically.</small></label>
            </div>
          </fieldset>

          {error && <div className="application-error" role="alert">{error}</div>}
          <div className="walkin-actions"><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Creating…' : 'Create application'} <ArrowRight size={15}/></button><span>It is saved as “Submitted”. You can update the status on the next screen.</span></div>
        </form>
      </section>
    </>
  );
}
