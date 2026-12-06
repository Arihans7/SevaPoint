import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { categoryPath, formatRupees, servicePath } from '../../lib/format';

/** Home "All services": one tab per category, its services listed beside it with a quick filter. */
export default function ServicesSection() {
  const { serviceCatalog } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const [query, setQuery] = useState('');
  const total = serviceCatalog.reduce((sum, group) => sum + (group.services || []).length, 0);
  const active = serviceCatalog[Math.min(activeIndex, serviceCatalog.length - 1)];
  if (!active) return null;

  const needle = query.trim().toLowerCase();
  const services = (active.services || []).filter(service => !needle || service.name.toLowerCase().includes(needle));
  const pick = (index) => { setActiveIndex(index); setQuery(''); };
  const onTabKey = (event, index) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + serviceCatalog.length) % serviceCatalog.length;
    pick(next);
    document.getElementById(`sp-tab-${next}`)?.focus();
  };

  return (
    <section className="sp-band sp-band--white" id="services" aria-labelledby="services-title">
      <div className="sp-wrap">
        <div className="sp-head">
          <div>
            <h2 id="services-title">All services</h2>
            <p className="sp-count"><b>{total}</b> services in <b>{serviceCatalog.length}</b> categories</p>
          </div>
          <p className="sp-lead">Pick a category to see every service in it. Ask about any service and we will tell you the documents, the charges and how long it takes.</p>
        </div>
        <div className="sp-catalog">
          <div className="sp-cat-tabs" role="tablist" aria-label="Service categories">
            {serviceCatalog.map((group, index) => (
              <button key={group.id || group.title} id={`sp-tab-${index}`} type="button" role="tab" className="sp-cat-tab"
                aria-selected={group === active} aria-controls="sp-cat-panel" tabIndex={group === active ? 0 : -1}
                onClick={() => pick(index)} onKeyDown={event => onTabKey(event, index)}>
                {group.title}<span>{(group.services || []).length}</span>
              </button>
            ))}
          </div>
          <div className="sp-cat-panel" id="sp-cat-panel" role="tabpanel" aria-labelledby={`sp-tab-${serviceCatalog.indexOf(active)}`}>
            <div className="sp-cat-panel-head">
              <div><h3>{active.title}</h3>{active.text && <p>{active.text}</p>}</div>
              <label className="sp-filter"><Search size={17} aria-hidden="true" /><span className="sp-sr-only">Filter {active.title}</span>
                <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Filter this list" /></label>
            </div>
            {services.length > 0 ? (
              <ul className="sp-svc-list">
                {services.map(service => {
                  const charge = formatRupees(service.serviceCharge);
                  return (
                    <li key={service.id}>
                      <Link className="service-item-apply" to={servicePath(service)}>{service.name}</Link>
                      <span className={service.isOpen === false ? 'sp-svc-meta is-closed' : 'sp-svc-meta'}>{service.isOpen === false ? 'Closed' : charge || 'Ask'}</span>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="sp-svc-empty">No service in {active.title} matches “{query.trim()}”. Try the search at the top of the page.</p>}
            <div className="sp-cat-foot">
              <p>Our service charge and the government fee are always told separately, before any work starts.</p>
              <Link className="sp-head-link service-apply-all" to={categoryPath(active)}>All {active.title} details <ArrowRight size={16} /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
