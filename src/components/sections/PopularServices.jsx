import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ServiceCard from '../ServiceCard';

// Shown until the admin marks services as "Popular" (Admin → Services → Edit).
const FALLBACK = ['pan-card-application', 'aadhaar-related-assistance', 'income-certificate', 'caste-certificate', 'scholarship-applications', 'passport-size-photographs'];

/** Home page: services marked popular by the admin (up to 6). */
export default function PopularServices() {
  const { serviceCatalog } = useApp();
  const all = serviceCatalog.flatMap(group => (group.services || []).map(service => ({ ...service, category: group })));
  let list = all.filter(service => service.popular);
  if (!list.length) list = FALLBACK.map(id => all.find(service => service.id === id || service.slug === id)).filter(Boolean);
  if (!list.length) list = all.slice(0, 6);
  list = list.slice(0, 6);
  if (!list.length) return null;

  return (
    <section className="section popular-services" id="popular">
      <div className="container">
        <div className="section-heading heading-row">
          <div><div className="eyebrow">MOST REQUESTED</div><h2>Popular services</h2></div>
          <div className="heading-side"><p>The services people ask us about most often. Open one to see charges and documents before you visit.</p><Link className="text-link" to="/services">Browse all services <ArrowRight size={16} /></Link></div>
        </div>
        <div className="browse-grid popular-grid">{list.map(service => <ServiceCard key={service.id} service={service} />)}</div>
      </div>
    </section>
  );
}
