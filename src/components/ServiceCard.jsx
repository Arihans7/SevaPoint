import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { formatRupees, servicePath } from '../lib/format';

/** Card linking to a service's detail page: category label, charge, open/closed. `service.category` is optional; `to` overrides the link (the customer app links to the application form). */
export default function ServiceCard({ service, showCategory = true, to }) {
  const charge = formatRupees(service.serviceCharge);
  const closed = service.isOpen === false;
  const label = service.category?.tag || service.category?.title || service.categoryTitle;
  return (
    <Link className={closed ? 'browse-card is-closed' : 'browse-card'} to={to || servicePath(service)}>
      <div className="browse-card-top">
        {showCategory && label && <span className="service-tag">{label}</span>}
        {service.popular && <span className="browse-popular"><Star size={11} /> Popular</span>}
      </div>
      <h3>{service.name}</h3>
      {service.shortDescription && <p>{service.shortDescription}</p>}
      <div className="browse-card-bottom">
        <span className="browse-price">{charge ? <>Service charge <strong>{charge}</strong></> : 'Charge on enquiry'}</span>
        <span className={closed ? 'browse-status closed' : 'browse-status'}>{closed ? 'Closed' : 'Open'}</span>
      </div>
      <span className="browse-arrow"><ArrowUpRight size={16} /></span>
    </Link>
  );
}
