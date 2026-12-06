import React from 'react';
import { useApp } from '../../context/AppContext';

/** Dark band with the centre's round stamp. */
export default function AboutBand() {
  const { business: site } = useApp();
  const city = site.city || 'Amravati';
  const ring = `SEVAPOINT • ${city.toUpperCase()} • SERVICE CENTRE •`;
  return (
    <section className="sp-band sp-about" id="about" aria-labelledby="about-title">
      <div className="sp-wrap">
        <svg className="sp-about-stamp" viewBox="0 0 120 120" aria-hidden="true">
          <defs><path id="sp-ring" d="M60 60m-41 0a41 41 0 1 1 82 0a41 41 0 1 1-82 0" /></defs>
          <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="60" cy="60" r="31" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <text fill="currentColor" fontFamily="Schibsted Grotesk, sans-serif" fontSize="10" fontWeight="700" letterSpacing="2.2"><textPath href="#sp-ring">{ring}</textPath></text>
          <path d="M47 61l9 9 17-18" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h2 id="about-title">Digital services should feel a little less complicated.</h2>
        <p>SevaPoint is a local digital service centre in {city}. We help people with online applications, government forms, certificates and everyday document work, with clear guidance and a simple next step.</p>
      </div>
    </section>
  );
}
