import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { servicePath } from '../../lib/format';
import ServiceSearch from '../ServiceSearch';
import HeroArt from '../hero/HeroArt';

const AUDIENCE = ['Individuals', 'Students', 'Job seekers', 'Families', 'Farmers', 'Local businesses'];
const QUICK = ['income-certificate', 'pan-card-application', 'caste-certificate', 'scholarship-applications'];

/** Home hero: headline, live service search, often-asked services and the counter picture. */
export default function HeroSection() {
  const { serviceCatalog } = useApp();
  const all = serviceCatalog.flatMap(group => group.services || []);
  const quick = QUICK.map(id => all.find(service => service.id === id || service.slug === id)).filter(Boolean);

  return (
    <section className="sp-hero" id="home" aria-labelledby="hero-title">
      <div className="sp-wrap sp-hero-grid">
        <div className="sp-hero-copy">
          <p className="sp-hero-kicker"><i />Fast, friendly and local digital help</p>
          <h1 id="hero-title" className="sp-hero-title">
            <span className="line"><span>Your online work,</span></span>
            <span className="line"><span>made simpler.</span></span>
          </h1>
          <p className="sp-lead sp-hero-lead">From government forms to certificates, job applications and printing, get practical help with everyday digital work in one place.</p>
          <ServiceSearch className="sp-hero-search" placeholder="Try “income certificate” or “PAN card”" />
          {quick.length > 0 && (
            <div className="sp-quick">
              <span>Often asked:</span>
              {quick.map(service => <Link key={service.id} to={servicePath(service)}>{service.name.replace(/ application$/i, '')}</Link>)}
            </div>
          )}
        </div>
        <HeroArt />
      </div>
      <div className="sp-for-row">
        <div className="sp-wrap">
          <strong>We help</strong>
          <ul>{AUDIENCE.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
