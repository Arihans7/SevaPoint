import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { ArrowRight, Database, Download, Eye, EyeOff, FileCheck2, FileText, Pencil, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CLOSED_STATUSES } from '../services/applicationService';
import useOverdue from './useOverdue';
import { addCategory, addService, hideCategory, hideService, importDefaultCatalog, showService } from '../services/catalogService';
import { useAdminCatalog } from './AdminServiceEdit';
import { formatRupees } from '../lib/format';
import { listDocuments, openDocument } from '../services/documentService';
import { logAction } from '../services/auditService';
import { countCustomers } from '../services/userService';
import { friendlyError } from '../services/helpers';

const statusClass = (status) => `application-status status-${String(status).toLowerCase().replaceAll(' ', '-')}`;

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
  const { applications, dataError } = useApp();
  const { count: customerCount, loading } = useCustomerCount();
  const submitted = applications.filter(item => item.status !== 'Draft');
  const pendingApplications = applications.filter(item => !CLOSED_STATUSES.includes(item.status) && item.status !== 'Draft');
  const clock = useOverdue();
  const overdueCount = applications.filter(item => clock.overdue(item)).length;
  const waitingCount = applications.filter(item => item.status === 'Action required').length;
  return (
    <>
      <section className="admin-welcome-panel"><div><span className="admin-welcome-kicker">Good to see you</span><h2>Welcome to your workspace.</h2><p>Manage customer service requests and keep the SevaPoint service catalogue up to date.</p></div><div className="admin-welcome-art"><ShieldCheck size={42}/></div></section>
      {dataError && <div className="application-error" role="alert">{dataError}</div>}
      <div className="admin-stat-grid">
        <article><span>Total applications</span><strong>{submitted.length}</strong><small>All customer requests</small></article>
        <article><span>Awaiting action</span><strong>{pendingApplications.length}</strong><small>Requests not yet completed</small></article>
        <article><span>Registered customers</span><strong>{loading ? '…' : customerCount}</strong><small>Customer accounts</small></article>
        <Link className={`admin-stat-link${overdueCount ? ' is-alert' : ''}`} to="/admin/applications?view=overdue"><span>Overdue</span><strong>{overdueCount}</strong><small>{waitingCount ? `${waitingCount} waiting for the customer` : 'Past the processing time'}</small></Link>
      </div>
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
      {!catalogSeeded && <section className="admin-panel admin-import-panel"><div className="admin-panel-heading"><div><span className="eyebrow">One-time setup</span><h2>Import the service catalogue</h2><p>The database has no services yet, so the website is showing the built-in list. Import it once to manage services from here.</p></div><button type="button" className="button button-primary" onClick={importCatalog} disabled={busy}><Database size={15}/> {busy ? 'Importing…' : 'Import default catalogue'}</button></div></section>}
      <section className="admin-panel admin-service-intro"><div className="admin-panel-heading"><div><span className="eyebrow">Manage public catalogue</span><h2>Add and organise services</h2><p>New services added here become visible in the public Services section and can be selected by customers.</p></div><span className="admin-count-pill">{serviceCatalog.reduce((sum, group) => sum + group.items.length, 0)} services</span></div>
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
