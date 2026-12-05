import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock3, MapPin } from 'lucide-react';
import usePageTitle from '../lib/usePageTitle';
import { useApp } from '../context/AppContext';
import AboutBand from '../components/sections/AboutBand';
import ProcessSection from '../components/sections/ProcessSection';
import WhyChooseSection from '../components/sections/WhyChooseSection';
import { isPlaceholder } from '../lib/business';

export default function AboutPage() {
  usePageTitle('About Us', 'About SevaPoint Digital Service Centre — local help with online applications and document services.');
  const { business, serviceCatalog } = useApp();
  const serviceCount = serviceCatalog.reduce((sum, group) => sum + (group.services?.length || 0), 0);

  return (
    <>
      <section className="section info-page about-page">
        <div className="container about-page-grid">
          <div>
            <div className="eyebrow">ABOUT US</div>
            <h1 className="info-title">{business.name}</h1>
            {business.established && <p className="about-established">{business.established}</p>}
            <p className="info-lead">{business.aboutIntro}</p>
            {business.aboutDetails?.length > 0 && (
              <ul className="about-highlights">{business.aboutDetails.map(item => <li key={item}><CheckCircle2 size={16} />{item}</li>)}</ul>
            )}
            <div className="hero-actions">
              <Link className="button button-primary" to="/services">Browse {serviceCount} services <ArrowRight size={16} /></Link>
              <Link className="button button-outline" to="/contact">Contact the centre</Link>
            </div>
          </div>
          <aside className="about-card">
            <div><span className="contact-icon"><MapPin size={18} /></span><div><strong>Where we are</strong><p>{isPlaceholder(business.address) ? `${business.city} — full address coming soon` : business.address}</p></div></div>
            <div><span className="contact-icon"><Clock3 size={18} /></span><div><strong>Working hours</strong><p>{business.hours}{business.sundayNote && <><br />{business.sundayNote}</>}</p></div></div>
            <div className="about-stats"><span><strong>{serviceCatalog.length}</strong>categories</span><span><strong>{serviceCount}</strong>services</span></div>
          </aside>
        </div>
      </section>
      <AboutBand />
      <WhyChooseSection />
      <ProcessSection />
    </>
  );
}
