import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import usePageTitle from '../lib/usePageTitle';
import ServiceCard from '../components/ServiceCard';
import { groupServices } from '../lib/groupServices';

const SORTS = {
  default: 'Recommended',
  name: 'Name (A–Z)',
  popular: 'Popular first',
  price: 'Lowest service charge',
};

/** /services — every service with search, category filter, open-only filter and sorting. Filters live in the URL. */
export default function ServicesPage() {
  usePageTitle('Services', 'Browse SevaPoint services: government forms, certificates, ID services, recruitment forms, scholarships and document services.');
  const { serviceCatalog } = useApp();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const category = params.get('category') || '';
  const openOnly = params.get('open') === '1';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'default';

  /** Updates one URL parameter; empty values are removed so links stay short. */
  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const allServices = useMemo(() => serviceCatalog.flatMap((group, groupIndex) => (group.services || []).map(service => ({
    ...service, category: group, rank: groupIndex * 1000 + (service.order ?? 0),
  }))), [serviceCatalog]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = allServices.filter(service =>
      (!category || (service.category.slug || service.category.id) === category)
      && (!openOnly || service.isOpen !== false)
      && (!needle || `${service.name} ${service.shortDescription || ''} ${service.category.title} ${service.category.tag || ''}`.toLowerCase().includes(needle)));
    const byName = (a, b) => a.name.localeCompare(b.name);
    const sorters = {
      default: (a, b) => a.rank - b.rank,
      name: byName,
      popular: (a, b) => Number(!!b.popular) - Number(!!a.popular) || a.rank - b.rank,
      // Services without a confirmed charge go last.
      price: (a, b) => (a.serviceCharge ?? Infinity) - (b.serviceCharge ?? Infinity) || byName(a, b),
    };
    return [...list].sort(sorters[sort]);
  }, [allServices, query, category, openOnly, sort]);

  const activeCategory = serviceCatalog.find(group => (group.slug || group.id) === category);
  const hasFilters = query || category || openOnly || sort !== 'default';

  const groups = groupServices(results, serviceCatalog);

  return (
    <section className="section services-browse">
      <div className="container">
        <div className="eyebrow">All services</div>
        <h1 className="info-title">Find the service you need</h1>
        <p className="info-lead">Search by name or choose a category. Open a service to see its charges, documents and processing time before you apply.</p>

        <div className="browse-toolbar">
          <div className="search-box browse-search">
            <Search size={17} />
            <input value={query} onChange={event => setParam('q', event.target.value)} placeholder="Search PAN, certificates, scholarship..." aria-label="Search services" />
            {query && <button type="button" className="browse-clear" onClick={() => setParam('q', '')} aria-label="Clear search"><X size={14} /></button>}
          </div>
          <label className="browse-check"><input type="checkbox" checked={openOnly} onChange={event => setParam('open', event.target.checked ? '1' : '')} /> Open for applications only</label>
          <label className="browse-sort"><SlidersHorizontal size={14} /> Sort
            <select value={sort} onChange={event => setParam('sort', event.target.value === 'default' ? '' : event.target.value)} aria-label="Sort services">
              {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>

        <div className="filter-row browse-categories" role="group" aria-label="Filter by category">
          <button type="button" className={!category ? 'filter-chip active' : 'filter-chip'} onClick={() => setParam('category', '')}>All categories</button>
          {serviceCatalog.map(group => {
            const value = group.slug || group.id;
            return <button type="button" key={value} className={category === value ? 'filter-chip active' : 'filter-chip'} onClick={() => setParam('category', category === value ? '' : value)}>{group.title}</button>;
          })}
        </div>

        <div className="browse-summary">
          <span>{results.length} service{results.length === 1 ? '' : 's'}{activeCategory ? ` in ${activeCategory.title}` : ''}</span>
          {hasFilters && <button type="button" className="admin-text-button" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}
        </div>

        {groups.length > 0 ? (
          <div className="browse-groups">
            {groups.map(({ category: group, services }) => (
              <section key={group.id} className="browse-group" aria-labelledby={`group-${group.id}`}>
                <div className="browse-group-head">
                  <h2 id={`group-${group.id}`}>{group.title} <span>{services.length}</span></h2>
                  {group.text && <p>{group.text}</p>}
                </div>
                <div className="browse-grid">
                  {services.map(service => <ServiceCard key={service.id} service={service} showCategory={false} />)}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="empty-state browse-empty">
            <strong>No services match these filters.</strong>
            <span>Try another word, clear the filters, or ask us — we may still be able to help.</span>
            <div className="hero-actions"><button type="button" className="button button-outline" onClick={() => setParams({}, { replace: true })}>Clear filters</button><Link className="button button-primary" to="/contact#enquiry">Ask about a service <ArrowRight size={16} /></Link></div>
          </div>
        )}

        <div className="service-footnote">
          <ShieldCheck size={16} />
          <span>Service charges are SevaPoint’s fee for assistance. Government fees are separate and paid to the department. We provide application assistance, not government approval or guaranteed outcomes.</span>
        </div>
      </div>
    </section>
  );
}
