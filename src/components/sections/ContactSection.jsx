import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock3, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { site } from '../../data/site';

export default function ContactSection() {
  const { serviceCatalog } = useApp();
  const [formSent, setFormSent] = useState(false);

  return (
    <section className="section contact-section" id="contact">
      <div className="container contact-layout">
        <div className="contact-copy"><div className="eyebrow">LET’S GET YOU STARTED</div><h2>What do you<br/>need help with?</h2><p>Send an enquiry or contact the centre directly. We’ll help you figure out the next step.</p><div className="contact-details"><div><span className="contact-icon"><MapPin size={18}/></span><div><strong>Visit the centre</strong><p>{site.address}</p></div></div><div><span className="contact-icon"><MessageCircle size={18}/></span><div><strong>Call or WhatsApp</strong><p>{site.phone}</p></div></div><div><span className="contact-icon"><Clock3 size={18}/></span><div><strong>Opening hours</strong><p>{site.hours} <em>(confirm with owner)</em></p></div></div></div></div>
        <form className="contact-form" id="enquiry" onSubmit={e => { e.preventDefault(); setFormSent(true); }}>
          <div className="form-top"><div><span>CONTACT FORM</span><h3>Tell us what you need.</h3></div><div className="form-asterisk">✳</div></div>
          <div className="form-grid">
            <label>Your name<input required placeholder="Enter your name"/></label>
            <label>Phone number<input required type="tel" pattern="[0-9+() -]{7,}" placeholder="Enter phone number"/></label>
            <label className="full-field">Service you’re interested in<select defaultValue=""><option value="" disabled>Select a service</option>{serviceCatalog.map(s => (
              <optgroup key={s.title} label={s.title}>
                <option value={s.title}>{s.title} — General enquiry</option>
                {s.items.map(item => <option key={item} value={item}>{item}</option>)}
              </optgroup>
            ))}<option>Other enquiry</option></select></label>
            <label className="full-field">A little more detail<textarea rows="3" placeholder="Tell us briefly what you need help with..."/></label>
          </div>
          <button className="button button-primary submit-button" type="submit">Send enquiry <ArrowRight size={16}/></button>
          <p className="form-note"><ShieldCheck size={14}/> Demo form only. It will not send or store your details until a backend is connected.</p>
          {formSent && <div className="form-success"><CheckCircle2 size={17}/> Demo submitted successfully. Connect a backend to receive enquiries.</div>}
        </form>
      </div>
    </section>
  );
}
