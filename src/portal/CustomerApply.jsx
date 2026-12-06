import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { applyCatalog } from '../lib/applyCatalog';
import { formatRupees } from '../lib/format';

/**
 * "Apply for a service" inside the customer app: open services by category with a search box,
 * so an installed app never has to send the customer out to the public website.
 */
export default function CustomerApply() {
  const { serviceCatalog } = useApp();
  const [query, setQuery] = useState('');
  const groups = applyCatalog(serviceCatalog, query);
  const count = groups.reduce((sum, group) => sum + group.services.length, 0);

  return (
    <div className="cust-stack cust-apply-list">
      <div className="cust-toolbar">
        <p className="cust-empty-line">Choose a service to start your application. You can save it as a draft and finish later.</p>
        <label className="cust-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search PAN, certificate, scholarship…" aria-label="Search services" />
          {query && <button type="button" className="cust-search-clear" onClick={() => setQuery('')} aria-label="Clear search"><X size={14} /></button>}
        </label>
      </div>

      {groups.length === 0 ? (
        <div className="cust-card cust-empty">
          <Search size={24} />
          <strong>No services match “{query.trim()}”</strong>
          <p>Try another word, or ask the centre — we may still be able to help.</p>
          <button type="button" className="button button-outline" onClick={() => setQuery('')}>Show all services</button>
        </div>
      ) : (
        <>
          <p className="cust-apply-count" aria-live="polite">{count} service{count === 1 ? '' : 's'} open for applications</p>
          {groups.map(group => (
            <section className="cust-card" key={group.id} aria-labelledby={`apply-${group.id}`}>
              <h3 id={`apply-${group.id}`}>{group.title}</h3>
              <ul className="cust-apply-services">
                {group.services.map(service => {
                  const charge = formatRupees(service.serviceCharge);
                  return (
                    <li key={service.id}>
                      <Link to={`/customer/applications/new?service=${encodeURIComponent(service.name)}`}>
                        <span><strong>{service.name}</strong><small>{charge ? `Service charge ${charge}` : 'Charge confirmed at the counter'}{service.processingDays ? ` · about ${service.processingDays} working day(s)` : ''}</small></span>
                        <ArrowRight size={17} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
