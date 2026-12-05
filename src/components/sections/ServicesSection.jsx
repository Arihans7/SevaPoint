import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ServicesSection() {
  const { serviceCatalog, startApplication } = useApp();
  const [query, setQuery] = useState('');
  const filteredServices = serviceCatalog.filter(s =>
    `${s.title} ${s.text} ${s.tag} ${s.items.join(' ')}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section className="section services-section" id="services">
      <div className="container">
        <div className="section-heading heading-row">
          <div>
            <div className="eyebrow">WHAT WE CAN HELP WITH</div>
            <h2>Services for your<br className="desktop-break" /> everyday needs.</h2>
          </div>
          <div className="heading-side">
            <p>Explore our service categories and find the assistance you need. From government applications to everyday digital work, we make the next step easier.</p>
            <Link className="text-link" to="/contact">Ask about a service <ArrowRight size={16} /></Link>
          </div>
        </div>

        <div className="service-controls">
          <div className="search-box">
            <Search size={17} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search PAN, certificates, jobs..." aria-label="Search services" />
          </div>
          <span>{filteredServices.length} categories found</span>
        </div>

        <div className="service-grid">
          {filteredServices.map((s, i) => {
            const Icon = s.icon;
            return (
              <article className="service-card" key={s.title}>
                <div className={`service-icon icon-${i % 4}`}><Icon size={22} /></div>
                <div className="service-tag">{s.tag}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <div className="service-items">
                  {s.items.map(item => (
                    <button type="button" className="service-item-apply" key={item} onClick={() => startApplication(item)}>
                      <CheckCircle2 size={13} /><span>{item}</span><ArrowUpRight size={13} className="service-item-arrow"/>
                    </button>
                  ))}
                </div>
                <button type="button" className="card-link service-apply-all" onClick={() => startApplication(s.items[0])} disabled={!s.items.length}>
                  Start an application <ArrowUpRight size={15} />
                </button>
              </article>
            );
          })}
        </div>

        {filteredServices.length === 0 && (
          <div className="empty-state">No services match your search. Try PAN, scholarship, certificate or another keyword.</div>
        )}

        <div className="service-footnote">
          <ShieldCheck size={16} />
          <span>Services and eligibility depend on the relevant department. We provide application assistance, not government approval or guaranteed outcomes.</span>
        </div>
      </div>
    </section>
  );
}
