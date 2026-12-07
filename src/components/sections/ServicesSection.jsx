import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ServiceCard from '../ServiceCard';

/** Home "All services": a row of category tabs, the picked category's services as cards. Each card opens its service page. */
export default function ServicesSection() {
  const { serviceCatalog } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const total = serviceCatalog.reduce((sum, group) => sum + (group.services || []).length, 0);
  const active = serviceCatalog[Math.min(activeIndex, serviceCatalog.length - 1)];
  if (!active) return null;

  const onTabKey = (event, index) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + serviceCatalog.length) % serviceCatalog.length;
    setActiveIndex(next);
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
          <p className="sp-lead">Pick a category, then open a service to see its documents, charges and how long it takes.</p>
        </div>
        <div className="sp-cat-tabs" role="tablist" aria-label="Service categories">
          {serviceCatalog.map((group, index) => (
            <button key={group.id || group.title} id={`sp-tab-${index}`} type="button" role="tab" className="sp-cat-tab"
              aria-selected={group === active} aria-controls="sp-cat-panel" tabIndex={group === active ? 0 : -1}
              onClick={() => setActiveIndex(index)} onKeyDown={event => onTabKey(event, index)}>
              {group.title}<span>{(group.services || []).length}</span>
            </button>
          ))}
        </div>
        <div className="sp-cat-panel" id="sp-cat-panel" role="tabpanel" aria-labelledby={`sp-tab-${serviceCatalog.indexOf(active)}`}>
          {active.text && <p className="sp-cat-text">{active.text}</p>}
          <div className="browse-grid">
            {(active.services || []).map(service => <ServiceCard key={service.id} service={service} showCategory={false} />)}
          </div>
          <div className="sp-cat-foot">
            <p>Our service charge and the government fee are always told separately, before any work starts.</p>
            <Link className="sp-head-link" to="/services">See all {total} services <ArrowRight size={16} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
