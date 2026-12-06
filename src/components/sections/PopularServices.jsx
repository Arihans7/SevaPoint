import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRupees, servicePath } from '../../lib/format';

// Shown until the admin marks services as "Popular" (Admin → Services → Edit).
const FALLBACK = ['pan-card-application', 'aadhaar-related-assistance', 'income-certificate', 'caste-certificate', 'scholarship-applications', 'passport-size-photographs'];

/** Home page: services marked popular by the admin (up to 6), drawn as form slips with the documents to bring. */
export default function PopularServices() {
  const { serviceCatalog } = useApp();
  const all = serviceCatalog.flatMap(group => (group.services || []).map(service => ({ ...service, category: group })));
  let list = all.filter(service => service.popular);
  if (!list.length) list = FALLBACK.map(id => all.find(service => service.id === id || service.slug === id)).filter(Boolean);
  if (!list.length) list = all.slice(0, 6);
  list = list.slice(0, 6);
  if (!list.length) return null;

  return (
    <section className="sp-band popular-services" id="popular" aria-labelledby="popular-title">
      <div className="sp-wrap">
        <div className="sp-head">
          <div>
            <h2 id="popular-title">Popular services</h2>
            <Link className="sp-head-link" to="/services">Browse all services <ArrowRight size={16} /></Link>
          </div>
          <p className="sp-lead">The services people ask about most. Check what to bring before you visit, so the work is done in one trip.</p>
        </div>
        {/* key: when the saved list replaces the default one, start the phone carousel at the first card again */}
        <div className="sp-slips" key={list.map(service => service.id).join('|')}>
          {list.map(service => {
            const docs = service.documents || [];
            const charge = formatRupees(service.serviceCharge);
            const closed = service.isOpen === false;
            return (
              <article className="sp-slip" key={service.id}>
                <div className="sp-slip-top">
                  <span className="sp-tag">{service.category?.tag || service.category?.title}</span>
                  <span className="sp-slip-fee">{closed ? 'Closed for now' : charge ? `Service charge ${charge}` : 'Charge on enquiry'}</span>
                </div>
                <h3><Link to={servicePath(service)}>{service.name}</Link></h3>
                {service.shortDescription && <p>{service.shortDescription}</p>}
                {docs.length > 0 && <ul className="sp-slip-docs" aria-label="Documents to bring">{docs.slice(0, 3).map(doc => <li key={doc}>{doc}</li>)}</ul>}
                <div className="sp-slip-foot">
                  <span>{docs.length > 3 ? `+${docs.length - 3} more document${docs.length - 3 === 1 ? '' : 's'}` : docs.length ? 'Documents to bring' : ''}</span>
                  <Link to={servicePath(service)} aria-label={`Details for ${service.name}`}>See details</Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
