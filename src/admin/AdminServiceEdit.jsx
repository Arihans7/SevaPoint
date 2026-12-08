import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, History, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { listPriceHistory, updateCategory, updateService, watchCatalogForAdmin } from '../services/catalogService';
import { friendlyError, formatDateTime } from '../services/helpers';
import { formatRupees, servicePath } from '../lib/format';
import { slugify } from '../data/services';
import Skeleton from '../components/Skeleton';
import FormBuilder from './FormBuilder';
import { cleanFields, sameFields } from '../lib/formFields';

/** Live list of every service and category (hidden included) for admin pages. */
export function useAdminCatalog() {
  const [state, setState] = useState({ services: [], categories: [], loading: true, error: '' });
  useEffect(() => watchCatalogForAdmin(
    ({ services, categories }) => setState({ services, categories, loading: false, error: '' }),
    (error) => setState(current => ({ ...current, loading: false, error: friendlyError(error) })),
  ), []);
  return state;
}

const lines = (value) => String(value || '').split('\n').map(item => item.trim()).filter(Boolean);
/** '' → null; otherwise a non-negative number, or NaN when invalid. */
const money = (value) => (String(value).trim() === '' ? null : Number(value));
const wholeNumber = (value) => (String(value).trim() === '' ? null : Number(value));

/** /admin/services/:id/edit — every detail shown on the public service page. */
export function AdminServiceEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const { services, categories, loading, error } = useAdminCatalog();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [history, setHistory] = useState(null);
  const service = services.find(item => item.id === id);
  // Extra application questions (T-40), edited here and saved with the service.
  const [fields, setFields] = useState(null);
  useEffect(() => { if (service && fields === null) setFields(service.formFields || []); }, [service, fields]);

  useEffect(() => {
    if (!service) return undefined;
    let active = true;
    listPriceHistory(service.id).then(list => active && setHistory(list)).catch(() => active && setHistory([]));
    return () => { active = false; };
  }, [service?.id, service?.serviceCharge, service?.governmentFee]);

  if (loading) return <Skeleton label="Loading service…" />;
  if (error) return <div className="application-error" role="alert">{error}</div>;
  if (!service) return <section className="admin-panel"><h2>Service not found</h2><Link className="admin-text-button" to="/admin/services"><ArrowLeft size={15}/> Back to services</Link></section>;

  const save = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    const slug = slugify(String(data.get('slug') || '').trim() || name);
    const category = categories.find(item => item.id === data.get('categoryId'));
    const serviceCharge = money(data.get('serviceCharge'));
    const governmentFee = money(data.get('governmentFee'));
    const processingDays = wholeNumber(data.get('processingDays'));
    const order = wholeNumber(data.get('order'));
    const problems = [];
    if (!name) problems.push('Service name is required.');
    if (!slug) problems.push('Web address (slug) is required.');
    if (!category) problems.push('Please choose a category.');
    if (serviceCharge !== null && !(serviceCharge >= 0)) problems.push('Service charge must be a number, 0 or more.');
    if (governmentFee !== null && !(governmentFee >= 0)) problems.push('Government fee must be a number, 0 or more.');
    if (processingDays !== null && !(Number.isInteger(processingDays) && processingDays >= 0)) problems.push('Processing days must be a whole number.');
    if (order !== null && !Number.isInteger(order)) problems.push('Display order must be a whole number.');
    const form = cleanFields(fields || []);
    if (form.error) problems.push(form.error);
    if (problems.length) { setFormError(problems.join(' ')); return; }

    setFormError('');
    setSaving(true);
    try {
      await updateService(service, {
        code: String(data.get('code') || '').trim(),
        name,
        slug,
        categoryId: category.id,
        categoryTitle: category.title,
        shortDescription: String(data.get('shortDescription') || '').trim(),
        fullDescription: String(data.get('fullDescription') || '').trim(),
        serviceCharge,
        governmentFee,
        documents: lines(data.get('documents')),
        eligibility: String(data.get('eligibility') || '').trim(),
        instructions: lines(data.get('instructions')),
        processingTime: String(data.get('processingTime') || '').trim(),
        processingDays,
        dependsOnGovtOffice: data.get('dependsOnGovtOffice') === 'on',
        isOpen: data.get('isOpen') === 'on',
        isVisible: data.get('isVisible') === 'on',
        popular: data.get('popular') === 'on',
        order: order ?? service.order ?? 0,
        formFields: form.fields,
        // Goes up only when the questions really change; each application keeps the version it was filled in with.
        formVersion: sameFields(form.fields, service.formFields || []) ? (service.formVersion || 0) : (service.formVersion || 0) + 1,
      }, currentUser);
      setAdminMessage(`${name} has been saved.`);
      navigate('/admin/services');
    } catch (saveError) {
      setFormError(friendlyError(saveError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div><span className="eyebrow">Edit service</span><h2>{service.name}</h2><p>Everything here is shown on the public service page. Leave a price empty if it is not confirmed yet.</p></div>
        <div className="admin-edit-links">
          <Link className="admin-text-button" to="/admin/services"><ArrowLeft size={15}/> All services</Link>
          {service.isVisible !== false && <a className="admin-text-button" href={servicePath(service)} target="_blank" rel="noopener noreferrer">View page <ExternalLink size={14}/></a>}
        </div>
      </div>

      <form className="admin-edit-form" onSubmit={save} key={service.updatedAt?.getTime?.() || service.id}>
        <fieldset disabled={saving}>
          <legend>Basic details</legend>
          <div className="admin-edit-grid">
            <label>Service name<input name="name" defaultValue={service.name} required maxLength="90"/></label>
            <label>Service code<input name="code" defaultValue={service.code || ''} placeholder="e.g. ID-PAN-01" maxLength="20"/></label>
            <label>Category<select name="categoryId" defaultValue={service.categoryId} required>{categories.map(item => <option key={item.id} value={item.id}>{item.title}{item.isVisible === false ? ' (hidden)' : ''}</option>)}</select></label>
            <label>Web address (slug)<input name="slug" defaultValue={service.slug || service.id} pattern="[a-z0-9-]+" title="Small letters, numbers and dashes only" maxLength="90"/><small>Page: /services/<em>slug</em>. Changing it changes the link.</small></label>
            <label className="admin-edit-full">Short description<input name="shortDescription" defaultValue={service.shortDescription || ''} maxLength="200" placeholder="One line shown under the title"/></label>
            <label className="admin-edit-full">Full description<textarea name="fullDescription" rows="4" defaultValue={service.fullDescription || ''} placeholder="What we help with. One paragraph per line."/></label>
          </div>
        </fieldset>

        <fieldset disabled={saving}>
          <legend>Charges</legend>
          <div className="admin-edit-grid">
            <label>SevaPoint service charge (₹)<input name="serviceCharge" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={service.serviceCharge ?? ''} placeholder="Not confirmed"/></label>
            <label>Government / official fee (₹)<input name="governmentFee" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={service.governmentFee ?? ''} placeholder="Not confirmed"/></label>
          </div>
          <p className="admin-edit-hint">Keep these separate: the government fee is not SevaPoint income. A new price applies only to new applications; submitted applications keep their price.</p>
        </fieldset>

        <fieldset disabled={saving}>
          <legend>Documents and process</legend>
          <div className="admin-edit-grid">
            <label className="admin-edit-full">Required documents<textarea name="documents" rows="5" defaultValue={(service.documents || []).join('\n')} placeholder="One document per line"/><small>One document per line. Customers must attach each one or say they will bring it. Add “(optional)” or “if applicable” to make one optional.</small></label>
            <label className="admin-edit-full">Eligibility (who can apply)<textarea name="eligibility" rows="2" defaultValue={service.eligibility || ''}/></label>
            <label className="admin-edit-full">Steps / instructions<textarea name="instructions" rows="4" defaultValue={Array.isArray(service.instructions) ? service.instructions.join('\n') : (service.instructions || '')} placeholder="One step per line"/></label>
            <label>Processing time (text)<input name="processingTime" defaultValue={service.processingTime || ''} placeholder="e.g. 7–15 working days" maxLength="60"/></label>
            <label>Processing days (working days)<input name="processingDays" type="number" min="0" step="1" defaultValue={service.processingDays ?? ''} placeholder="Used for overdue alerts"/><small>Counted Monday–Saturday, without the holidays in Settings and without days waiting for the customer.</small></label>
          </div>
        </fieldset>

        <fieldset disabled={saving}>
          <legend>Application form questions</legend>
          <p className="admin-edit-hint">Extra questions customers answer when they apply for this service{service.formVersion ? ` (form version ${service.formVersion})` : ''}. Name, mobile, email, address and the documents above are always asked. Applications already sent keep their answers when you change the questions.</p>
          {fields && <FormBuilder fields={fields} onChange={setFields} disabled={saving}/>}
        </fieldset>

        <fieldset disabled={saving}>
          <legend>Display</legend>
          <div className="admin-edit-checks">
            <label><input type="checkbox" name="isOpen" defaultChecked={service.isOpen !== false}/> Applications open</label>
            <label><input type="checkbox" name="isVisible" defaultChecked={service.isVisible !== false}/> Show on website</label>
            <label><input type="checkbox" name="popular" defaultChecked={!!service.popular}/> Popular (badge on the Services page, listed first)</label>
            <label><input type="checkbox" name="dependsOnGovtOffice" defaultChecked={service.dependsOnGovtOffice !== false}/> Time depends on the government office</label>
            <label className="admin-edit-order">Display order<input name="order" type="number" step="1" defaultValue={service.order ?? 0}/></label>
          </div>
        </fieldset>

        {formError && <div className="application-error" role="alert">{formError}</div>}
        <div className="admin-edit-actions">
          <button className="button button-primary" type="submit" disabled={saving}><Save size={15}/> {saving ? 'Saving…' : 'Save service'}</button>
          <Link className="button button-outline" to="/admin/services">Cancel</Link>
        </div>
      </form>

      <section className="admin-price-history">
        <h3><History size={16}/> Price history</h3>
        {history === null && <Skeleton label="Loading…" />}
        {history?.length === 0 && <p className="admin-no-documents">No price changes yet.</p>}
        {history?.length > 0 && <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Changed on</th><th>Service charge</th><th>Government fee</th></tr></thead><tbody>{history.map(entry => (
          <tr key={entry.id}><td>{formatDateTime(entry.changedAt)}</td><td>{formatRupees(entry.oldServiceCharge) || '—'} → <strong>{formatRupees(entry.newServiceCharge) || '—'}</strong></td><td>{formatRupees(entry.oldGovernmentFee) || '—'} → <strong>{formatRupees(entry.newGovernmentFee) || '—'}</strong></td></tr>
        ))}</tbody></table></div>}
      </section>
    </section>
  );
}

/** /admin/categories/:id/edit */
export function AdminCategoryEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const { services, categories, loading, error } = useAdminCatalog();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const category = categories.find(item => item.id === id);

  if (loading) return <Skeleton label="Loading category…" />;
  if (error) return <div className="application-error" role="alert">{error}</div>;
  if (!category) return <section className="admin-panel"><h2>Category not found</h2><Link className="admin-text-button" to="/admin/services"><ArrowLeft size={15}/> Back to services</Link></section>;

  const save = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get('title') || '').trim();
    const order = wholeNumber(data.get('order'));
    if (!title) { setFormError('Category name is required.'); return; }
    setSaving(true);
    try {
      await updateCategory(category, {
        title,
        description: String(data.get('description') || '').trim(),
        tag: String(data.get('tag') || '').trim() || 'Services',
        order: Number.isInteger(order) ? order : category.order ?? 0,
        isVisible: data.get('isVisible') === 'on',
      }, services, currentUser);
      setAdminMessage(`${title} has been saved.`);
      navigate('/admin/services');
    } catch (saveError) {
      setFormError(friendlyError(saveError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><span className="eyebrow">Edit category</span><h2>{category.title}</h2><p>Web address: /categories/{category.slug || category.id} (stays the same when you rename).</p></div><Link className="admin-text-button" to="/admin/services"><ArrowLeft size={15}/> All services</Link></div>
      <form className="admin-edit-form" onSubmit={save}>
        <fieldset disabled={saving}>
          <div className="admin-edit-grid">
            <label>Category name<input name="title" defaultValue={category.title} required maxLength="60"/></label>
            <label>Label<input name="tag" defaultValue={category.tag || ''} maxLength="24"/></label>
            <label className="admin-edit-full">Description<input name="description" defaultValue={category.description || ''} maxLength="200"/></label>
            <label>Display order<input name="order" type="number" step="1" defaultValue={category.order ?? 0}/></label>
          </div>
          <div className="admin-edit-checks"><label><input type="checkbox" name="isVisible" defaultChecked={category.isVisible !== false}/> Show on website</label></div>
        </fieldset>
        {formError && <div className="application-error" role="alert">{formError}</div>}
        <div className="admin-edit-actions"><button className="button button-primary" type="submit" disabled={saving}><Save size={15}/> {saving ? 'Saving…' : 'Save category'}</button><Link className="button button-outline" to="/admin/services">Cancel</Link></div>
      </form>
    </section>
  );
}
