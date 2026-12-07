import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resolvePolicyValues, saveBusinessSettings, savePolicySettings } from '../services/settingsService';
import { POLICY_FIELDS } from '../data/policies';
import usePolicySettings from '../lib/usePolicySettings';
import { normalisePhone } from '../services/enquiryService';
import { formatDateTime, friendlyError } from '../services/helpers';
import { parseHolidays } from '../lib/workingDays';
import Skeleton from '../components/Skeleton';

const lines = (value) => String(value || '').split('\n').map(item => item.trim()).filter(Boolean);

/** /admin/settings — business details shown in the header, footer, Contact and About pages. */
export default function AdminSettings() {
  return <><BusinessSettings /><PolicySettings /></>;
}

/** Business details form. */
function BusinessSettings() {
  const { business, currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const save = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key) => String(data.get(key) || '').trim();
    const whatsappInput = text('whatsapp');
    const whatsapp = whatsappInput ? normalisePhone(whatsappInput) : '';
    const email = text('email');
    const mapUrl = text('mapUrl');
    const problems = [];
    if (!text('name')) problems.push('Business name is required.');
    if (whatsappInput && !whatsapp) problems.push('WhatsApp must be a valid 10-digit mobile number.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push('Please enter a valid email address.');
    if (mapUrl && !/^https:\/\/\S+$/i.test(mapUrl)) problems.push('The Google Maps link must start with https://');
    if (problems.length) { setFormError(problems.join(' ')); return; }

    setFormError('');
    setSaving(true);
    try {
      await saveBusinessSettings({
        name: text('name'), shortName: text('shortName'), city: text('city'),
        address: text('address'), shortAddress: text('shortAddress'),
        phone: text('phone'), whatsapp, email, mapUrl, mapEmbedQuery: text('mapEmbedQuery'),
        hours: text('hours'), hoursShort: text('hoursShort'), sundayNote: text('sundayNote'),
        holidays: lines(data.get('holidays')),
        established: text('established'), aboutIntro: text('aboutIntro'), aboutDetails: lines(data.get('aboutDetails')),
      }, currentUser);
      setAdminMessage('Business details have been saved. The website updates straight away.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setFormError(friendlyError(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div><span className="eyebrow">Website content</span><h2>Business details</h2><p>Shown in the header, footer, Contact and About pages. Values in [square brackets] are placeholders that still need real details.</p></div>
        {business.updatedAt && <span className="admin-count-pill">Saved {formatDateTime(business.updatedAt)}</span>}
      </div>
      <form className="admin-edit-form" onSubmit={save} key={business.updatedAt?.getTime?.() || 'defaults'}>
        <fieldset disabled={saving}>
          <legend>Business</legend>
          <div className="admin-edit-grid">
            <label>Business name<input name="name" defaultValue={business.name} required maxLength="80"/></label>
            <label>Short name<input name="shortName" defaultValue={business.shortName} maxLength="30"/></label>
            <label>Established / experience<input name="established" defaultValue={business.established} maxLength="60" placeholder="e.g. Serving Amravati since 2015"/><small>Shown on the About page. Leave empty if not confirmed.</small></label>
            <label>City<input name="city" defaultValue={business.city} maxLength="40"/></label>
          </div>
        </fieldset>

        <fieldset disabled={saving}>
          <legend>Address and contact</legend>
          <div className="admin-edit-grid">
            <label className="admin-edit-full">Full address<input name="address" defaultValue={business.address} maxLength="200"/></label>
            <label>Short address (footer)<input name="shortAddress" defaultValue={business.shortAddress} maxLength="80"/></label>
            <label>Phone number<input name="phone" defaultValue={business.phone} maxLength="40" placeholder="e.g. +91 98765 43210"/></label>
            <label>WhatsApp number<input name="whatsapp" defaultValue={business.whatsapp} inputMode="numeric" maxLength="16" placeholder="10-digit mobile"/><small>Used for the WhatsApp button.</small></label>
            <label>Email<input name="email" type="email" defaultValue={business.email} maxLength="80"/></label>
            <label className="admin-edit-full">Google Maps link (directions)<input name="mapUrl" defaultValue={business.mapUrl} maxLength="300" placeholder="https://maps.app.goo.gl/..."/></label>
            <label className="admin-edit-full">Map search text (for the map on the Contact page)<input name="mapEmbedQuery" defaultValue={business.mapEmbedQuery} maxLength="200" placeholder="e.g. SevaPoint Digital Service Centre, Rajapeth, Amravati"/><small>Empty = the map uses the full address. Leave empty while the address is a placeholder.</small></label>
          </div>
        </fieldset>

        <fieldset disabled={saving}>
          <legend>Opening hours</legend>
          <div className="admin-edit-grid">
            <label>Opening hours<input name="hours" defaultValue={business.hours} maxLength="80"/></label>
            <label>Short hours (footer)<input name="hoursShort" defaultValue={business.hoursShort} maxLength="40"/></label>
            <label className="admin-edit-full">Note (e.g. Sunday)<input name="sundayNote" defaultValue={business.sundayNote} maxLength="80"/></label>
            <label className="admin-edit-full">Holidays<textarea name="holidays" rows="5" defaultValue={(business.holidays || []).join('\n')} placeholder={'One per line, starting with the date, e.g.\n26 Jan – Republic Day\n8 Nov 2026 – Diwali\n8-10 Nov 2026 – Diwali holidays'}/><small>Start each line with the date. “26 Jan” repeats every year; “8 Nov 2026” is for that year only. These days are shown on the Contact page and are skipped when counting overdue applications (Sundays are always skipped).</small><HolidayCheck lines={business.holidays}/></label>
          </div>
        </fieldset>

        <fieldset disabled={saving}>
          <legend>About page</legend>
          <div className="admin-edit-grid">
            <label className="admin-edit-full">Introduction<textarea name="aboutIntro" rows="3" defaultValue={business.aboutIntro} maxLength="600"/></label>
            <label className="admin-edit-full">Highlights<textarea name="aboutDetails" rows="4" defaultValue={(business.aboutDetails || []).join('\n')} placeholder="One point per line, e.g. Trained staff for government portals"/></label>
          </div>
        </fieldset>

        {formError && <div className="application-error" role="alert">{formError}</div>}
        <div className="admin-edit-actions"><button className="button button-primary" type="submit" disabled={saving}><Save size={15}/> {saving ? 'Saving…' : 'Save details'}</button></div>
      </form>
    </section>
  );
}

/** Policy details: fill the [placeholders] in the Privacy, Terms and Refund policies, then mark them approved. */
function PolicySettings() {
  const { business, currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const settings = usePolicySettings();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const save = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(Object.keys(POLICY_FIELDS).map(key => [key, String(data.get(key) || '').trim()]));
    const approved = data.get('approved') === 'on';
    const resolved = resolvePolicyValues(values, business);
    const missing = Object.entries(POLICY_FIELDS).filter(([key]) => !resolved[key]).map(([, field]) => field.label);
    if (approved && missing.length) { setFormError(`Fill these before marking the policies approved: ${missing.join(', ')}.`); return; }
    setFormError('');
    setSaving(true);
    try {
      await savePolicySettings(values, approved, currentUser);
      setAdminMessage(approved ? 'Policies saved and published as approved.' : 'Policy details saved. The policies still show as a draft until you mark them approved.');
    } catch (error) {
      setFormError(friendlyError(error));
    } finally {
      setSaving(false);
    }
  };

  if (settings.loading) return <section className="admin-panel"><Skeleton label="Loading policy details…" /></section>;
  const resolved = resolvePolicyValues(settings.values, business);
  const missingCount = Object.keys(POLICY_FIELDS).filter(key => !resolved[key]).length;

  return (
    <section className="admin-panel" id="policy-settings">
      <div className="admin-panel-heading">
        <div><span className="eyebrow">Legal pages</span><h2>Policy details</h2><p>These fill the highlighted gaps in the <a href="/privacy-policy" target="_blank" rel="noreferrer">Privacy</a>, <a href="/terms" target="_blank" rel="noreferrer">Terms</a> and <a href="/refund-policy" target="_blank" rel="noreferrer">Refund</a> policies. Get the final wording approved by the owner (and ideally a legal adviser).</p></div>
        <span className={settings.approved && !missingCount ? 'admin-open-tag' : 'admin-popular-tag'}>{settings.approved && !missingCount ? 'Approved' : `Draft · ${missingCount} to fill`}</span>
      </div>
      <form className="admin-edit-form" onSubmit={save} key={settings.updatedAt?.getTime?.() || 'empty'}>
        <fieldset disabled={saving}>
          <div className="admin-edit-grid">
            {Object.entries(POLICY_FIELDS).map(([key, field]) => {
              const fallback = field.from && resolved[key] && !settings.values[key] ? resolved[key] : '';
              return (
                <label key={key} className={key === 'hostingRegion' || key.startsWith('refund') && key !== 'refundDays' ? 'admin-edit-full' : ''}>
                  {field.label}
                  <input name={key} type={field.type === 'date' ? 'date' : 'text'} defaultValue={settings.values[key] || ''} maxLength="200" placeholder={fallback ? `Using: ${fallback}` : field.hint?.startsWith('e.g.') ? field.hint : ''}/>
                  {fallback && <small>Empty = uses the business detail ({fallback}).</small>}
                  {field.hint && !field.hint.startsWith('e.g.') && <small>{field.hint}</small>}
                </label>
              );
            })}
          </div>
          <div className="admin-edit-checks"><label><input type="checkbox" name="approved" defaultChecked={settings.approved}/> The owner has approved these policies (removes the “Draft” notice)</label></div>
        </fieldset>
        {formError && <div className="application-error" role="alert">{formError}</div>}
        <div className="admin-edit-actions"><button className="button button-primary" type="submit" disabled={saving}><Save size={15}/> {saving ? 'Saving…' : 'Save policy details'}</button></div>
      </form>
    </section>
  );
}

/** Under the holidays box: how many saved lines count as dates for the overdue clock. */
function HolidayCheck({ lines = [] }) {
  if (!lines.length) return null;
  const { yearly, dated, notDates } = parseHolidays(lines);
  const count = yearly.size + dated.size;
  return (
    <span className="holiday-check">
      Saved: {count} holiday date{count === 1 ? '' : 's'} skipped for overdue.
      {notDates.length > 0 && <> Not read as a date (shown on the website only): {notDates.map(line => `“${line}”`).join(', ')}.</>}
    </span>
  );
}
