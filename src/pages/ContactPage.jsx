import React from 'react';
import { CalendarOff, Mail, MapPinned, MessageCircle, Navigation, Phone } from 'lucide-react';
import usePageTitle from '../lib/usePageTitle';
import { useApp } from '../context/AppContext';
import ContactSection from '../components/sections/ContactSection';
import { isPlaceholder, mapEmbedUrl, phoneLink, whatsappLink } from '../lib/business';
import { safeExternalUrl } from '../lib/safeUrl';

export default function ContactPage() {
  usePageTitle('Contact Us', 'Contact SevaPoint Digital Service Centre — address, phone, opening hours and enquiry form.');
  const { business } = useApp();
  const map = mapEmbedUrl(business);
  const whatsapp = whatsappLink(business.whatsapp, 'Hello SevaPoint, I need help with a service.');
  const tel = phoneLink(business.phone);

  return (
    <>
      <ContactSection asPage />
      <section className="section contact-extra">
        <div className="container contact-extra-grid">
          <div className="contact-quick">
            <div className="eyebrow">Reach us directly</div>
            <h2>Call, message or visit.</h2>
            <div className="contact-quick-actions">
              {tel && <a className="button button-primary" href={tel}><Phone size={15} /> Call {business.phone}</a>}
              {whatsapp && <a className="button button-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> WhatsApp us</a>}
              {business.email && <a className="button button-outline" href={`mailto:${business.email}`}><Mail size={15} /> {business.email}</a>}
              {safeExternalUrl(business.mapUrl) && <a className="button button-outline" href={safeExternalUrl(business.mapUrl)} target="_blank" rel="noopener noreferrer"><Navigation size={15} /> Get directions</a>}
            </div>
            {!tel && !whatsapp && <p className="contact-quick-note">Phone and WhatsApp numbers will be added soon. Please use the enquiry form above.</p>}

            <div className="contact-holidays">
              <h3><CalendarOff size={16} /> Opening hours &amp; holidays</h3>
              <p><strong>{business.hours}</strong>{business.sundayNote && <> · {business.sundayNote}</>}</p>
              {business.holidays?.length
                ? <ul>{business.holidays.map(item => <li key={item}>{item}</li>)}</ul>
                : <p className="contact-quick-note">The centre may be closed on public holidays. Please call before visiting.</p>}
            </div>
          </div>
          <div className="contact-map">
            {map
              ? <iframe title={`Map: ${business.name}`} src={map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
              : <div className="contact-map-empty"><MapPinned size={28} /><strong>{isPlaceholder(business.address) ? 'Map coming soon' : business.address}</strong>{safeExternalUrl(business.mapUrl) && <a href={safeExternalUrl(business.mapUrl)} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>}</div>}
          </div>
        </div>
      </section>
    </>
  );
}
