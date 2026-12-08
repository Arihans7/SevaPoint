import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock3, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { cooldownLeft, looksAutomated } from '../../lib/enquiryGuard';
import { useApp } from '../../context/AppContext';
import { isPlaceholder, phoneLink, whatsappLink } from '../../lib/business';
import { createEnquiry, normalisePhone } from '../../services/enquiryService';
import { friendlyError } from '../../services/helpers';

const LAST_SENT_KEY = 'sevapoint:last-enquiry-at';

/** A business detail, or a highlighted note while it is still a [placeholder]. */
const Detail = ({ value, missing }) => (isPlaceholder(value) ? <span className="sp-pending">{missing}</span> : <>{value}</>);

/** `asPage`: on /contact the heading is the page title (h1). */
export default function ContactSection({ asPage = false }) {
  const { serviceCatalog, business: site } = useApp();
  const [status, setStatus] = useState({ state: 'idle', message: '' }); // idle | sending | sent | error
  const navigate = useNavigate();
  const openedAt = useRef(Date.now()); // bots send the form the moment it appears

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    // Honeypot: real visitors never see or fill this field; simple bots do.
    // Bots (a filled hidden field, or a form sent in under 3 seconds) are told "sent" but nothing is saved.
    if (String(data.get('website') || '') || looksAutomated(openedAt.current)) { setStatus({ state: 'sent', message: '' }); form.reset(); return; }
    let lastSent = null;
    try { lastSent = localStorage.getItem(LAST_SENT_KEY); } catch { /* storage blocked */ }
    const wait = cooldownLeft(lastSent);
    if (wait) { setStatus({ state: 'error', message: `You sent an enquiry a moment ago. Please wait ${wait} seconds before sending another, or call the centre.` }); return; }
    const name = String(data.get('name') || '').trim();
    const phone = normalisePhone(data.get('phone'));
    if (!name) { setStatus({ state: 'error', message: 'Please enter your name.' }); return; }
    if (!phone) { setStatus({ state: 'error', message: 'Please enter a valid 10-digit mobile number.' }); return; }
    setStatus({ state: 'sending', message: '' });
    try {
      await createEnquiry({ name, phone, serviceInterest: String(data.get('serviceInterest') || ''), message: String(data.get('message') || '') });
      try { localStorage.setItem(LAST_SENT_KEY, String(Date.now())); } catch { /* storage blocked */ }
      form.reset();
      navigate('/contact/thank-you', { state: { sent: true, name } });
    } catch (error) {
      setStatus({ state: 'error', message: `Your enquiry could not be sent. ${friendlyError(error)} You can also call or visit the centre.` });
    }
  };

  const sending = status.state === 'sending';
  const Title = asPage ? 'h1' : 'h2';
  const FormTitle = asPage ? 'h2' : 'h3'; // headings must not skip a level
  const tel = phoneLink(site.phone);
  const wa = whatsappLink(site.whatsapp, 'Hello SevaPoint, I need help with a service.');

  return (
    <section className="sp-band sp-band--soft" id="contact" aria-labelledby="contact-title">
      <div className="sp-wrap sp-contact-grid">
        <div>
          <Title id="contact-title">What do you need help with?</Title>
          <p className="sp-lead">Send an enquiry or contact the centre directly. We will help you work out the next step.</p>
          <div className="sp-contact-cards">
            <div className="sp-contact-card"><span className="sp-ico"><MapPin size={20} /></span><div><b>Visit the centre</b><span><Detail value={site.address} missing="Shop address to be added" /></span>{site.mapUrl && <a href={site.mapUrl} target="_blank" rel="noopener noreferrer">Get directions</a>}</div></div>
            <div className="sp-contact-card"><span className="sp-ico"><Phone size={20} /></span><div><b>Call or WhatsApp</b><span>{tel ? <a href={tel}>{site.phone}</a> : <Detail value={site.phone} missing="Phone number to be added" />}</span>{wa && <a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} /> Message on WhatsApp</a>}</div></div>
            <div className="sp-contact-card"><span className="sp-ico"><Clock3 size={20} /></span><div><b>Opening hours</b><span>{site.hours}{site.sundayNote ? `. ${site.sundayNote}` : ''}</span></div></div>
          </div>
        </div>
        <form className="sp-form" id="enquiry" onSubmit={submit} noValidate>
          <FormTitle>Tell us what you need</FormTitle>
          <p>We use your details only to reply to this enquiry.</p>
          <fieldset className="sp-fieldset" disabled={sending}>
            <div className="sp-fields">
              <label className="ui-field">Your name<input className="ui-input" name="name" required maxLength="100" autoComplete="name" /></label>
              <label className="ui-field">Mobile number<input className="ui-input" name="phone" required type="tel" inputMode="numeric" maxLength="16" autoComplete="tel" placeholder="10-digit mobile" /></label>
              <label className="ui-field sp-full">Service you are interested in<select className="ui-input" name="serviceInterest" defaultValue=""><option value="">Select a service (optional)</option>{serviceCatalog.map(s => (
                <optgroup key={s.title} label={s.title}>
                  <option value={s.title}>{s.title}: general enquiry</option>
                  {s.items.map(item => <option key={item} value={item}>{item}</option>)}
                </optgroup>
              ))}<option value="Other enquiry">Other enquiry</option></select></label>
              <label className="ui-field sp-full">A little more detail<textarea className="ui-input" name="message" rows="3" maxLength="1000" placeholder="For example: I need an income certificate for a scholarship." /></label>
              <label className="contact-hp" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off" /></label>
            </div>
          </fieldset>
          <div className="sp-form-foot">
            <small>See our <Link to="/privacy-policy">privacy policy</Link>.</small>
            <button className="ui-btn ui-btn--primary" type="submit" disabled={sending}><MessageCircle size={18} />{sending ? 'Sending…' : 'Send enquiry'}</button>
          </div>
          {status.state === 'sent' && <div className="ui-alert ui-alert--ok form-success" role="status"><CheckCircle2 size={18} /> Thank you! Your enquiry has been sent. We will call or message you soon.</div>}
          {status.state === 'error' && <div className="ui-alert ui-alert--danger application-error" role="alert"><AlertCircle size={18} /> {status.message}</div>}
        </form>
      </div>
    </section>
  );
}
