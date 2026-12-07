import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { phoneLink, whatsappLink } from '../lib/business';
import usePageTitle from '../lib/usePageTitle';

/** After an enquiry is sent. Opened only from the form (the visitor's first name comes in router state, never the URL). */
export default function ThankYouPage() {
  usePageTitle('Thank you');
  const { state } = useLocation();
  const { business: site } = useApp();
  if (!state?.sent) return <Navigate to="/contact" replace />;
  const tel = phoneLink(site.phone);
  const wa = whatsappLink(site.whatsapp, 'Hello SevaPoint, I just sent an enquiry on your website.');
  const firstName = String(state.name || '').trim().split(/\s+/)[0];
  return (
    <section className="section thank-you">
      <div className="container thank-you-inner">
        <span className="thank-you-icon" aria-hidden="true"><CheckCircle2 size={34}/></span>
        <h1 className="info-title">Thank you{firstName ? `, ${firstName}` : ''}!</h1>
        <p>Your enquiry has reached SevaPoint. We will call or message you on your mobile number during working hours{site.hours ? ` (${site.hours})` : ''}.</p>
        <ol className="thank-you-steps">
          <li>We read your enquiry and check what the service needs.</li>
          <li>We call or WhatsApp you with the documents list and charges.</li>
          <li>You apply online from your account, or visit the centre.</li>
        </ol>
        <div className="hero-actions">
          <Link className="button button-primary" to="/services">Browse services <ArrowRight size={16}/></Link>
          {wa && <a className="button button-outline" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/> WhatsApp us</a>}
          {tel && <a className="button button-outline" href={tel}><Phone size={16}/> Call the centre</a>}
        </div>
      </div>
    </section>
  );
}
