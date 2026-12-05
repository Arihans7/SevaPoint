import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight, MessageCircle, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import usePageTitle from '../lib/usePageTitle';
import { categoryPath } from '../lib/format';
import ServiceCard from '../components/ServiceCard';
import NotFoundPage from './NotFoundPage';

/** /categories/:slug — one category and all its visible services. */
export default function CategoryPage() {
  const { slug } = useParams();
  const { serviceCatalog, catalogLoaded } = useApp();
  const category = serviceCatalog.find(group => (group.slug || group.id) === slug);
  usePageTitle(category?.title || (catalogLoaded ? 'Category not found' : 'Services'), category ? `${category.title}: ${category.text || 'services'} at SevaPoint Digital Service Centre.` : undefined);

  if (!category) return catalogLoaded ? <NotFoundPage /> : <div className="page-loading">Loading services…</div>;

  const Icon = category.icon;
  const services = category.services || [];
  const others = serviceCatalog.filter(group => group.id !== category.id);

  return (
    <section className="section services-browse category-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link><ChevronRight size={13} />
          <Link to="/services">Services</Link><ChevronRight size={13} />
          <span aria-current="page">{category.title}</span>
        </nav>

        <div className="category-hero">
          {Icon && <span className="category-hero-icon"><Icon size={26} /></span>}
          <div>
            <div className="eyebrow">{category.tag || 'CATEGORY'}</div>
            <h1 className="info-title">{category.title}</h1>
            {category.text && <p className="info-lead">{category.text}</p>}
          </div>
        </div>

        <div className="browse-summary">
          <span>{services.length} service{services.length === 1 ? '' : 's'}</span>
          <Link className="admin-text-button" to={`/services?category=${encodeURIComponent(category.slug || category.id)}`}>Filter and sort <ArrowRight size={14} /></Link>
        </div>

        {services.length
          ? <div className="browse-grid">{services.map(service => <ServiceCard key={service.id} service={service} showCategory={false} />)}</div>
          : <div className="empty-state browse-empty"><strong>No services are listed in this category right now.</strong><Link className="button button-primary" to="/contact#enquiry">Ask the centre <ArrowRight size={15} /></Link></div>}

        <div className="info-cta">
          <div><strong>Can’t find what you need?</strong><span>We help with many more online services. Ask us before you visit.</span></div>
          <Link className="button button-primary" to="/contact#enquiry"><MessageCircle size={15} /> Send an enquiry</Link>
        </div>

        {others.length > 0 && (
          <div className="category-others">
            <strong>Other categories</strong>
            <div className="filter-row">{others.map(group => <Link key={group.id} className="filter-chip" to={categoryPath(group)}>{group.title}</Link>)}</div>
          </div>
        )}

        <div className="service-footnote"><ShieldCheck size={16} /><span>We provide application assistance, not government approval or guaranteed outcomes.</span></div>
      </div>
    </section>
  );
}
