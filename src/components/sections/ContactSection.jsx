import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Clock3, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { createEnquiry, normalisePhone } from '../../services/enquiryService';
import { friendlyError } from '../../services/helpers';

export default function ContactSection() {
  const { serviceCatalog, business: site } = useApp();
  const [status, setStatus] = useState({ state: 'idle', message: '' }); // idle | sending | sent | error

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    // Honeypot: real visitors never see or fill this field; simple bots do.
    if (String(data.get('website') || '')) { setStatus({ state: 'sent', message: '' }); form.reset(); return; }
    const name = String(data.get('name') || '').trim();
    const phone = normalisePhone(data.get('phone'));
    if (!name) { setStatus({ state: 'error', message: 'Please enter your name.' }); return; }
    if (!phone) { setStatus({ state: 'error', message: 'Please enter a valid 10-digit mobile number.' }); return; }
    setStatus({ state: 'sending', message: '' });
    try {
      await createEnquiry({ name, phone, serviceInterest: String(data.get('serviceInterest') || ''), message: String(data.get('message') || '') });
      form.reset();
      setStatus({ state: 'sent', message: '' });
    } catch (error) {
      setStatus({ state: 'error', message: `Your enquiry could not be sent. ${friendlyError(error)} You can also call or visit the centre.` });
    }
  };

  const sending = status.state === 'sending';

  return (
    <section className="section contact-section" id="contact">
      <div className="container contact-layout">
        <div className="contact-copy"><div className="eyebrow">LET’S GET YOU STARTED</div><h2>What do you<br/>need help with?</h2><p>Send an enquiry or contact the centre directly. We’ll help you figure out the next step.</p><div className="contact-details"><div><span className="contact-icon"><MapPin size={18}/></span><div><strong>Visit the centre</strong><p>{site.address}</p></div></div><div><span className="contact-icon"><MessageCircle size={18}/></span><div><strong>Call or WhatsApp</strong><p>{site.phone}</p></div></div><div><span className="contact-icon"><Clock3 size={18}/></span><div><strong>Opening hours</strong><p>{site.hours}</p></div></div></div></div>
        <form className="contact-form" id="enquiry" onSubmit={submit} noValidate>
          <div className="form-top"><div><span>CONTACT FORM</span><h3>Tell us what you need.</h3></div><div className="form-asterisk">✳</div></div>
          <fieldset className="contact-fieldset" disabled={sending}>
            <div className="form-grid">
              <label>Your name<input name="name" required maxLength="100" autoComplete="name" placeholder="Enter your name"/></label>
              <label>Mobile number<input name="phone" required type="tel" inputMode="numeric" maxLength="16" autoComplete="tel" placeholder="10-digit mobile number"/></label>
              <label className="full-field">Service you’re interested in<select name="serviceInterest" defaultValue=""><option value="">Select a service (optional)</option>{serviceCatalog.map(s => (
                <optgroup key={s.title} label={s.title}>
                  <option value={s.title}>{s.title} — General enquiry</option>
                  {s.items.map(item => <option key={item} value={item}>{item}</option>)}
                </optgroup>
              ))}<option value="Other enquiry">Other enquiry</option></select></label>
              <label className="full-field">A little more detail<textarea name="message" rows="3" maxLength="1000" placeholder="Tell us briefly what you need help with..."/></label>
              <label className="contact-hp" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off"/></label>
            </div>
          </fieldset>
          <button className="button button-primary submit-button" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send enquiry'} <ArrowRight size={16}/></button>
          <p className="form-note"><ShieldCheck size={14}/> We use your details only to reply to this enquiry. See our <Link to="/privacy-policy">privacy policy</Link>.</p>
          {status.state === 'sent' && <div className="form-success" role="status"><CheckCircle2 size={17}/> Thank you! Your enquiry has been sent. We will call or message you soon.</div>}
          {status.state === 'error' && <div className="application-error contact-error" role="alert"><AlertCircle size={16}/> {status.message}</div>}
        </form>
      </div>
    </section>
  );
}
