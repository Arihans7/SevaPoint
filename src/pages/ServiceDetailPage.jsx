import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, ArrowUpRight, CalendarClock, CheckCircle2, ChevronRight, FileText, Info, Landmark, ListChecks, MessageCircle, Store, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import usePageTitle from '../lib/usePageTitle';
import { formatRupees, servicePath } from '../lib/format';
import NotFoundPage from './NotFoundPage';
import Skeleton from '../components/Skeleton';

/** Turns the instructions field (array or text with one step per line) into a list. */
const toSteps = (instructions) => (Array.isArray(instructions) ? instructions : String(instructions || '').split('\n'))
  .map(step => String(step).trim())
  .filter(Boolean);

/** /services/:slug: everything a customer needs to know before applying. */
export default function ServiceDetailPage() {
  const { slug } = useParams();
  const { catalogLoaded, findServiceBySlug, startApplication } = useApp();
  const match = findServiceBySlug(slug);
  usePageTitle(match?.service.name || (catalogLoaded ? 'Service not found' : 'Service'), match ? (match.service.shortDescription || `${match.service.name}: charges, required documents and how to apply at SevaPoint.`) : undefined);

  if (!match) return catalogLoaded ? <NotFoundPage /> : <Skeleton page label="Loading service…" lines={4} />;

  const { service, category } = match;
  const charge = formatRupees(service.serviceCharge);
  const govtFee = formatRupees(service.governmentFee);
  const documents = service.documents || [];
  const steps = toSteps(service.instructions);
  const isOpen = service.isOpen !== false;
  const related = (category.services || []).filter(item => item.id !== service.id).slice(0, 6);

  return (
    <section className="section service-detail">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link><ChevronRight size={13} />
          <Link to="/services">Services</Link><ChevronRight size={13} />
          <span aria-current="page">{service.name}</span>
        </nav>

        <div className="service-detail-layout">
          <div className="service-detail-main">
            <div className="eyebrow">{category.title || 'Service'}</div>
            <h1 className="info-title">{service.name}</h1>
            <p className="info-lead">{service.shortDescription || category.text || 'Application assistance at the SevaPoint centre.'}</p>
            {service.code && <p className="service-code">Service code: <strong>{service.code}</strong></p>}
            {/* Phones/tablets: the full apply card sits below the documents list, so offer "Apply now" right here too. */}
            {isOpen && (
              <div className="service-apply-inline">
                <button type="button" className="button button-primary" onClick={() => startApplication(service.name)}>Apply now <ArrowRight size={16} /></button>
                {charge && <span>Service charge <strong>{charge}</strong> · pay at the centre</span>}
              </div>
            )}

            {service.fullDescription && (
              <section className="service-detail-block">
                <h2><Info size={18} /> About this service</h2>
                {String(service.fullDescription).split('\n').filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </section>
            )}

            <section className="service-detail-block">
              <h2><FileText size={18} /> Documents to keep ready</h2>
              {documents.length
                ? <ul className="service-doc-list">{documents.map(item => <li key={item}><CheckCircle2 size={15} />{item}</li>)}</ul>
                : <p>Please contact the centre for the document list.</p>}
              <p className="service-detail-note">The concerned department may ask for different or extra documents. Please confirm before visiting.</p>
            </section>

            {service.eligibility && (
              <section className="service-detail-block">
                <h2><UserCheck size={18} /> Who can apply</h2>
                <p>{service.eligibility}</p>
              </section>
            )}

            {steps.length > 0 && (
              <section className="service-detail-block">
                <h2><ListChecks size={18} /> How it works</h2>
                <ol className="service-steps">{steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
              </section>
            )}
          </div>

          <aside className="service-detail-aside">
            <div className="service-apply-card">
              <span className={isOpen ? 'service-open-badge' : 'service-open-badge closed'}>{isOpen ? 'Applications open' : 'Applications closed'}</span>

              <div className="service-fee-row">
                <span className="service-fee-icon"><Store size={16} /></span>
                <div><small>SevaPoint service charge</small><strong>{charge || 'Confirm at the counter'}</strong></div>
              </div>
              <div className="service-fee-row">
                <span className="service-fee-icon govt"><Landmark size={16} /></span>
                <div><small>Government / official fee</small><strong>{govtFee || 'As charged by the department'}</strong></div>
              </div>
              <p className="service-fee-note">The government fee is paid to the department. It is separate from our service charge and is not SevaPoint income.</p>

              <div className="service-fee-row">
                <span className="service-fee-icon"><CalendarClock size={16} /></span>
                <div><small>Processing time</small><strong>{service.processingTime || (service.processingDays ? `About ${service.processingDays} working day(s)` : 'Depends on the department')}</strong></div>
              </div>
              {service.dependsOnGovtOffice !== false && <p className="service-fee-note"><AlertCircle size={13} /> The final time depends on the government office. SevaPoint helps with the application; approval is decided by the department.</p>}

              {isOpen
                ? <button type="button" className="button button-primary service-apply-button" onClick={() => startApplication(service.name)}>Apply now <ArrowRight size={16} /></button>
                : <p className="service-closed-text">Applications for this service are not being taken right now. Please contact the centre for updates.</p>}
              <Link className="button button-outline service-apply-button" to="/contact#enquiry"><MessageCircle size={15} /> Ask a question</Link>
            </div>

            {related.length > 0 && (
              <div className="service-related">
                <strong>More in {category.title}</strong>
                {related.map(item => <Link key={item.id} to={servicePath(item)}>{item.name}<ArrowUpRight size={14} /></Link>)}
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
