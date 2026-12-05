import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { ArrowRight, Database, Download, Eye, EyeOff, FileCheck2, FileText, Pencil, ShieldCheck, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ADMIN_STATUS_OPTIONS, CLOSED_STATUSES, updateApplicationByAdmin } from '../services/applicationService';
import { addCategory, addService, hideCategory, hideService, importDefaultCatalog, showService } from '../services/catalogService';
import { useAdminCatalog } from './AdminServiceEdit';
import { formatRupees } from '../lib/format';
import { listDocuments, openDocument } from '../services/documentService';
import { logAction } from '../services/auditService';
import { listCustomers } from '../services/userService';
import { friendlyError } from '../services/helpers';

const statusClass = (status) => `application-status status-${String(status).toLowerCase().replaceAll(' ', '-')}`;

/** Loads the customer list once; returns { customers, loading, error }. */
function useCustomers() {
  const [state, setState] = useState({ customers: [], loading: true, error: '' });
  useEffect(() => {
    let active = true;
    listCustomers()
      .then(customers => active && setState({ customers, loading: false, error: '' }))
      .catch(error => active && setState({ customers: [], loading: false, error: friendlyError(error) }));
    return () => { active = false; };
  }, []);
  return state;
}

export function AdminOverview() {
  const { applications, serviceCatalog, dataError } = useApp();
  const { customers, loading } = useCustomers();
  const pendingApplications = applications.filter(item => !CLOSED_STATUSES.includes(item.status));
  return (
    <>
      <section className="admin-welcome-panel"><div><span className="admin-welcome-kicker">GOOD TO SEE YOU</span><h2>Welcome to your workspace.</h2><p>Manage customer service requests and keep the SevaPoint service catalogue up to date.</p></div><div className="admin-welcome-art"><ShieldCheck size={42}/></div></section>
      {dataError && <div className="application-error" role="alert">{dataError}</div>}
      <div className="admin-stat-grid">
        <article><span>Total applications</span><strong>{applications.length}</strong><small>All customer requests</small></article>
        <article><span>Awaiting action</span><strong>{pendingApplications.length}</strong><small>Requests not yet completed</small></article>
        <article><span>Registered customers</span><strong>{loading ? '…' : customers.length}</strong><small>Customer accounts</small></article>
        <article><span>Service categories</span><strong>{serviceCatalog.length}</strong><small>Published catalogue groups</small></article>
      </div>
      <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">LATEST ACTIVITY</span><h2>Recent applications</h2></div><Link className="admin-text-button" to="/admin/applications">View all <ArrowRight size={15}/></Link></div>
        {applications.length
          ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Reference</th><th>Customer</th><th>Service</th><th>Submitted</th><th>Status</th></tr></thead><tbody>{applications.slice(0, 5).map(item => <tr key={item.id}><td><strong>{item.reference}</strong></td><td>{item.applicantName || item.customerEmail}<small>{item.customerEmail}</small></td><td>{item.service}</td><td>{item.submittedAtText}</td><td><span className={statusClass(item.status)}>{item.status}</span></td></tr>)}</tbody></table></div>
          : <div className="admin-empty"><FileCheck2 size={24}/><strong>No applications received yet</strong><p>Customer requests will appear here after they submit a service application.</p></div>}
      </section>
    </>
  );
}

/** Documents of one application, loaded when the card is shown. */
function ApplicationDocuments({ application }) {
  const { currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [documents, setDocuments] = useState(null);
  const [opening, setOpening] = useState('');

  useEffect(() => {
    let active = true;
    listDocuments(application.id)
      .then(list => active && setDocuments(list))
      .catch(error => active && (setDocuments([]), setAdminMessage(friendlyError(error))));
    return () => { active = false; };
  }, [application.id, application.documentCount, setAdminMessage]);

  const open = async (file) => {
    setOpening(file.id);
    setAdminMessage('');
    try {
      await openDocument(file);
      logAction(currentUser, 'document.downloaded', { type: 'application', id: application.id }, { documentId: file.id });
      setAdminMessage(`${file.name} opened.`);
    } catch (error) {
      setAdminMessage(friendlyError(error));
    } finally {
      setOpening('');
    }
  };

  return (
    <section className="admin-document-panel">
      <div className="admin-document-heading"><div><strong>Customer documents</strong><small>Open the files attached to this application.</small></div><span>{documents ? documents.length : application.documentCount || 0} file(s)</span></div>
      {documents === null && <p className="admin-no-documents">Loading documents…</p>}
      {documents?.length > 0 && <div className="admin-document-list">{documents.map(file => <div className="admin-document-row" key={file.id}><span className="admin-document-icon"><FileText size={16}/></span><div className="admin-document-info"><strong>{file.name}</strong><small>{file.type || 'File'} · {file.size ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Size unavailable'} · {file.status}</small></div><button type="button" className="admin-download-button" onClick={() => open(file)} disabled={opening === file.id}><Download size={15}/>{opening === file.id ? 'Opening…' : 'Download'}</button></div>)}</div>}
      {documents?.length === 0 && <p className="admin-no-documents">No documents were attached to this application.</p>}
    </section>
  );
}

export function AdminApplications() {
  const { applications, currentUser, dataError } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [saving, setSaving] = useState('');

  const updateApplication = async (event, application) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(application.id);
    try {
      await updateApplicationByAdmin(application, {
        status: String(form.get('status') || application.status),
        customerRemark: String(form.get('customerRemark') || '').trim(),
      }, currentUser);
      setAdminMessage(`Application ${application.reference} has been updated.`);
    } catch (error) {
      setAdminMessage(friendlyError(error));
    } finally {
      setSaving('');
    }
  };

  return (
    <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">CUSTOMER REQUESTS</span><h2>Review and update applications</h2><p>Check customer details and documents, and update request progress.</p></div><span className="admin-count-pill">{applications.length} total</span></div>
      {dataError && <div className="application-error" role="alert">{dataError}</div>}
      {applications.length
        ? <div className="admin-application-list">{applications.map(item => (
          <article className="admin-application-card" key={item.id}>
            <div className="admin-application-head"><div><span className="admin-reference">{item.reference}</span><h3>{item.service}</h3><p>{item.applicantName || 'Applicant'} · {item.contactEmail || item.customerEmail} · {item.mobile || 'No mobile'}</p></div><span className={statusClass(item.status)}>{item.status}</span></div>
            <div className="admin-application-meta"><span><small>Submitted</small><strong>{item.submittedAtText}</strong></span><span><small>Account</small><strong>{item.customerEmail || '—'}</strong></span><span><small>Address</small><strong>{item.address || 'Not provided'}</strong></span><span><small>Customer notes</small><strong>{item.notes || 'None'}</strong></span></div>
            <ApplicationDocuments application={item} />
            <form className="admin-review-form" onSubmit={event => updateApplication(event, item)} key={`${item.id}-${item.status}-${item.customerRemark}`}><label>Status<select name="status" defaultValue={item.status}>{[...new Set([item.status, ...ADMIN_STATUS_OPTIONS])].map(option => <option key={option}>{option}</option>)}</select></label><label className="admin-remarks-field">Message to customer<textarea name="customerRemark" rows="2" defaultValue={item.customerRemark || ''} placeholder="Add an update or request missing information..."/></label><button className="button button-primary" type="submit" disabled={saving === item.id}>{saving === item.id ? 'Saving…' : 'Save update'} <ArrowRight size={15}/></button></form>
            {item.customerRemark && <div className="admin-existing-remark"><strong>Latest message to customer:</strong> {item.customerRemark}<small>Updated {item.updatedAtText}</small></div>}
            {item.status === 'Cancelled' && item.cancelReason && <div className="admin-existing-remark"><strong>Cancellation reason:</strong> {item.cancelReason}</div>}
          </article>
        ))}</div>
        : <div className="admin-empty"><FileCheck2 size={24}/><strong>No applications to review</strong><p>Submitted customer requests will be listed here.</p></div>}
    </section>
  );
}

export function AdminCustomers() {
  const { applications } = useApp();
  const { customers, loading, error } = useCustomers();
  return (
    <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">REGISTERED ACCOUNTS</span><h2>Customer directory</h2><p>Customer accounts and their submitted request counts.</p></div><span className="admin-count-pill">{customers.length} customers</span></div>
      {error && <div className="application-error" role="alert">{error}</div>}
      {loading && <p className="admin-no-documents">Loading customers…</p>}
      {!loading && (customers.length
        ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Contact</th><th>Location</th><th>Applications</th></tr></thead><tbody>{customers.map(customer => {
          const customerApps = applications.filter(item => item.customerId === customer.id);
          return <tr key={customer.id}><td><strong>{customer.fullName || 'Unnamed customer'}</strong><small>{customer.email}</small></td><td>{customer.mobile || '—'}</td><td>{[customer.city, customer.district, customer.state].filter(Boolean).join(', ') || 'Not added'}</td><td><strong>{customerApps.length}</strong><small>{customerApps.filter(item => !CLOSED_STATUSES.includes(item.status)).length} active request(s)</small></td></tr>;
        })}</tbody></table></div>
        : <div className="admin-empty"><UserRound size={24}/><strong>No registered customers yet</strong><p>Customer accounts created through the public registration page will appear here.</p></div>)}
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
      {!catalogSeeded && <section className="admin-panel admin-import-panel"><div className="admin-panel-heading"><div><span className="eyebrow">ONE-TIME SETUP</span><h2>Import the service catalogue</h2><p>The database has no services yet, so the website is showing the built-in list. Import it once to manage services from here.</p></div><button type="button" className="button button-primary" onClick={importCatalog} disabled={busy}><Database size={15}/> {busy ? 'Importing…' : 'Import default catalogue'}</button></div></section>}
      <section className="admin-panel admin-service-intro"><div className="admin-panel-heading"><div><span className="eyebrow">MANAGE PUBLIC CATALOGUE</span><h2>Add and organise services</h2><p>New services added here become visible in the public Services section and can be selected by customers.</p></div><span className="admin-count-pill">{serviceCatalog.reduce((sum, group) => sum + group.items.length, 0)} services</span></div>
        <fieldset className="admin-service-forms" disabled={!catalogSeeded || busy}>
          <form className="admin-form-card" onSubmit={addServiceToCategory}><h3>Add service to an existing category</h3><label>Choose category<select name="categoryId" required defaultValue=""><option value="" disabled>Select category</option>{serviceCatalog.map(group => <option key={group.id} value={group.id}>{group.title}</option>)}</select></label><label>New service name<input name="serviceName" placeholder="e.g. Residence Certificate Assistance" required maxLength="90"/></label><button type="submit" className="button button-primary">Add service <ArrowRight size={15}/></button></form>
          <form className="admin-form-card" onSubmit={addServiceCategory}><h3>Create a new category</h3><label>Category name<input name="newCategoryTitle" placeholder="e.g. Business Services" required maxLength="60"/></label><label>Short description<input name="newCategoryDescription" placeholder="Describe the services in this category" required maxLength="140"/></label><label>First service name<input name="firstCategoryService" placeholder="e.g. Business registration assistance" required maxLength="90"/></label><label>Category label<input name="newCategoryTag" placeholder="e.g. Business" maxLength="24"/></label><button type="submit" className="button button-outline">Create category <ArrowRight size={15}/></button></form>
        </fieldset>
      </section>
      <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">CURRENT SERVICES</span><h2>Services and prices</h2><p>Edit a service to set its charges, documents and processing time. Hiding keeps it for existing applications; nothing is ever deleted.</p></div><div className="search-box admin-service-search"><input value={serviceFilter} onChange={event => setServiceFilter(event.target.value)} placeholder="Find a service..." aria-label="Find a service"/></div></div>
        {adminCatalog.error && <div className="application-error" role="alert">{adminCatalog.error}</div>}
        {!catalogSeeded && <p className="admin-no-documents">Import the catalogue first to edit services.</p>}
        <div className="admin-category-list">{adminCatalog.categories.map(group => {
          const groupServices = adminCatalog.services.filter(service => service.categoryId === group.id && (!serviceFilter.trim() || service.name.toLowerCase().includes(serviceFilter.trim().toLowerCase())));
          if (serviceFilter.trim() && !groupServices.length) return null;
          return <article className={group.isVisible === false ? 'admin-category-card is-hidden' : 'admin-category-card'} key={group.id}>
            <div className="admin-category-head"><div><strong>{group.title}{group.isVisible === false && <em className="admin-hidden-tag">Hidden</em>}</strong><small>{group.description}</small></div><div className="admin-category-actions"><Link className="admin-text-button" to={`/admin/categories/${group.id}/edit`}><Pencil size={13}/> Edit category</Link>{group.isVisible !== false && <button type="button" className="admin-remove-category" disabled={busy} onClick={() => removeCategory({ ...group, services: groupServices })}>Hide category</button>}</div></div>
            <div className="admin-table-wrap"><table className="admin-table admin-service-table"><thead><tr><th>Service</th><th>Charge</th><th>Govt fee</th><th>Status</th><th></th></tr></thead><tbody>{groupServices.map(service => (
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
