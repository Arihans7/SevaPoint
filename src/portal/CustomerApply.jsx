import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { applyCatalog } from '../lib/applyCatalog';
import ServiceCard from '../components/ServiceCard';

/**
 * "Apply for a service" inside the customer app: open services by category with a search box,
 * so an installed app never has to send the customer out to the public website.
 */
export default function CustomerApply() {
  const { serviceCatalog } = useApp();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const allGroups = applyCatalog(serviceCatalog, query);
  const groups = categoryId ? allGroups.filter(group => group.id === categoryId) : allGroups;
  const openGroups = applyCatalog(serviceCatalog);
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

      <div className="cust-tabs cust-apply-cats" role="group" aria-label="Filter by category">
        <button type="button" className={!categoryId ? 'active' : ''} aria-pressed={!categoryId} onClick={() => setCategoryId('')}>All</button>
        {openGroups.map(group => (
          <button type="button" key={group.id} className={categoryId === group.id ? 'active' : ''} aria-pressed={categoryId === group.id} onClick={event => { setCategoryId(categoryId === group.id ? '' : group.id); event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); }}>{group.title} <span>{group.services.length}</span></button>
        ))}
      </div>

      {groups.length === 0 ? (
        <div className="cust-card cust-empty">
          <Search size={24} />
          <strong>{query.trim() ? `No services match “${query.trim()}”` : 'No services here right now'}</strong>
          <p>Try another word, or ask the centre — we may still be able to help.</p>
          <button type="button" className="button button-outline" onClick={() => { setQuery(''); setCategoryId(''); }}>Show all services</button>
        </div>
      ) : (
        <>
          <p className="cust-apply-count" aria-live="polite">{count} service{count === 1 ? '' : 's'} open for applications</p>
          <div className="browse-groups">
            {groups.map(group => (
              <section className="browse-group" key={group.id} aria-labelledby={`apply-${group.id}`}>
                <div className="browse-group-head">
                  <h2 id={`apply-${group.id}`}>{group.title} <span>{group.services.length}</span></h2>
                  {group.text && <p>{group.text}</p>}
                </div>
                <div className="browse-grid">
                  {group.services.map(service => <ServiceCard key={service.id} service={service} showCategory={false} to={`/customer/applications/new?service=${encodeURIComponent(service.name)}`} />)}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
