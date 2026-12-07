import React from 'react';
import { useApp } from '../../context/AppContext';
import { marqueeRows } from '../../lib/marquee';

/**
 * Home page: service names drifting past in two rows (one each way), right under the hero.
 * Only a showcase: nothing here is clickable. Uses the catalogue already loaded for the site (no extra Firestore reads).
 * Hover pauses it; reduced motion shows a still row that scrolls sideways.
 */
export default function ServicesMarquee() {
  const { serviceCatalog } = useApp();
  const rows = marqueeRows(serviceCatalog, 2);
  if (!rows.length) return null;

  return (
    <section className="sp-marquee" aria-labelledby="marquee-title">
      <h2 id="marquee-title" className="sp-sr-only">Services we help with</h2>
      {rows.map((row, index) => (
        <div key={index} className={`sp-marquee-row${index % 2 ? ' is-reverse' : ''}`} style={{ '--sp-marquee-time': `${Math.max(30, row.length * 4)}s` }}>
          <div className="sp-marquee-track">
            <ul className="sp-marquee-list">{row.map(name => <li key={name}>{name}</li>)}</ul>
            {/* Second copy makes the loop seamless; screen readers hear the list once. */}
            <ul className="sp-marquee-list" aria-hidden="true">{row.map(name => <li key={name}>{name}</li>)}</ul>
          </div>
        </div>
      ))}
    </section>
  );
}
