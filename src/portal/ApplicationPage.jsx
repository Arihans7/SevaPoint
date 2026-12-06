import React, { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileCheck2, ShieldCheck } from 'lucide-react';
import PortalHeader from './PortalHeader';
import { useApp } from '../context/AppContext';
import { getRequiredDocuments } from '../data/services';
import { submitApplication as submitToServer } from '../services/applicationService';
import { DOCUMENT_STORAGE, validateFiles } from '../services/documentService';
import { friendlyError } from '../services/helpers';
import usePageTitle from '../lib/usePageTitle';

export default function ApplicationPage() {
  const { currentUser, profile, findService, catalogLoaded } = useApp();
  const [searchParams] = useSearchParams();
  const serviceName = searchParams.get('service');
  const [applicationMessage, setApplicationMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  usePageTitle(serviceName ? `Apply: ${serviceName}` : 'Apply');

  if (!serviceName) return <Navigate to="/services" replace />;
  const service = findService(serviceName);
  // The admin's list for this service (Admin → Services → Edit); the built-in defaults only if it has none.
  const requiredDocuments = service.documents?.length ? service.documents : getRequiredDocuments(serviceName);

  // A link can name a service that does not exist, was hidden, or is closed for applications.
  if (!catalogLoaded) return <div className="page-loading" role="status">Loading the service…</div>;
  if (!service.id || service.isOpen === false) {
    return (
      <div className="portal-page">
        <PortalHeader subtitle="SERVICE APPLICATION" brandTo="/customer/dashboard" secondary={{ to: '/customer/dashboard', label: 'My Account' }} />
        <main className="portal-main application-main">
          <Link className="application-back" to="/services">← Back to services</Link>
          <div className="application-heading"><div><div className="eyebrow">SERVICE APPLICATION</div><h1>{serviceName}</h1>
            <p>{service.id
              ? 'Applications for this service are closed at the moment. Please check again later or contact the centre.'
              : 'This service is not available for online applications. It may have been renamed or removed.'}</p></div></div>
          <div className="portal-form-actions"><Link className="button button-primary" to="/services">Browse services <ArrowRight size={16}/></Link><Link className="button button-outline" to="/contact">Contact the centre</Link></div>
        </main>
      </div>
    );
  }

  const submitApplication = async (event) => {
    event.preventDefault();
    if (submitting) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const files = Array.from(form.getAll('documents')).filter(file => file && file.name);
    const fileError = validateFiles(files);
    if (fileError) { setApplicationMessage({ type: 'error', text: fileError }); return; }
    setSubmitting(true);
    setApplicationMessage(null);
    try {
      const result = await submitToServer({
        user: currentUser,
        service,
        formData: {
          applicantName: String(form.get('applicantName') || '').trim(),
          mobile: String(form.get('mobile') || '').trim(),
          email: String(form.get('email') || '').trim(),
          address: String(form.get('address') || '').trim(),
          notes: String(form.get('notes') || '').trim(),
        },
        files,
      });
      setApplicationMessage({ type: 'success', text: `Application ${result.referenceNo} has been submitted with ${result.documentCount} document(s). You can track it in My Account.` });
      formElement.reset();
    } catch (error) {
      setApplicationMessage({ type: 'error', text: friendlyError(error) || 'The application could not be saved. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="portal-page">
      <PortalHeader subtitle="SERVICE APPLICATION" brandTo="/customer/dashboard" secondary={{ to: '/customer/dashboard', label: 'My Account' }} />
      <main className="portal-main application-main">
        <Link className="application-back" to="/services">← Back to services</Link>
        <div className="application-heading"><div><div className="eyebrow">SERVICE APPLICATION</div><h1>{serviceName}</h1><p>Review the checklist, confirm your details and submit your service request.</p></div><span className="application-step-badge"><FileCheck2 size={17}/> Application form</span></div>
        <div className="application-layout">
          <aside className="requirements-card">
            <div className="requirements-title"><span><FileCheck2 size={19}/></span><div><h2>Required documents</h2><p>Keep these documents ready before proceeding.</p></div></div>
            <ul>{requiredDocuments.map((doc, index) => <li key={doc}><span>{String(index + 1).padStart(2, '0')}</span>{doc}</li>)}</ul>
            <div className="requirements-note"><ShieldCheck size={16}/><p>This is a general guidance checklist. Exact requirements, formats, eligibility and fees can change by department and applicant category. Confirm the latest official requirements with SevaPoint before submitting.</p></div>
          </aside>
          <section className="application-form-card">
            <div className="application-form-heading"><div className="eyebrow">YOUR DETAILS</div><h2>Applicant information</h2><p>We have filled in details from your profile where available. You can edit them for this request.</p></div>
            <form className="portal-profile-form" onSubmit={submitApplication}>
              <label className="portal-field">Applicant full name<input name="applicantName" defaultValue={profile.fullName || currentUser.fullName || ''} required/></label>
              <label className="portal-field">Mobile number<input name="mobile" type="tel" defaultValue={profile.mobile || currentUser.mobile || ''} required/></label>
              <label className="portal-field">Email address<input name="email" type="email" defaultValue={profile.email || currentUser.email || ''}/></label>
              <label className="portal-field portal-field-wide">Current address<textarea name="address" rows="2" defaultValue={profile.address || ''} placeholder="Enter your current address"/></label>
              <label className="portal-field portal-field-wide">Upload supporting documents<input className="application-file-input" name="documents" type="file" multiple accept=".pdf,.jpg,.jpeg,.png"/><small className="application-field-hint">PDF, JPG or PNG · Maximum 5 files, 10 MB each. {DOCUMENT_STORAGE === 'local' ? 'Development mode: files are kept in this browser only.' : 'Files are uploaded securely to SevaPoint.'}</small></label>
              <label className="portal-field portal-field-wide">Additional information (optional)<textarea name="notes" rows="3" placeholder="Any details SevaPoint should know about this request"/></label>
              <label className="application-consent portal-field-wide"><input type="checkbox" required/> I confirm that the information entered above is accurate to the best of my knowledge.</label>
              {applicationMessage && <div className={`portal-field-wide ${applicationMessage.type === 'error' ? 'application-error' : 'application-success'}`} role={applicationMessage.type === 'error' ? 'alert' : 'status'}>{applicationMessage.type === 'success' && <CheckCircle2 size={17}/>}{applicationMessage.text}</div>}
              <div className="portal-form-actions"><p>Submitting sends your request to SevaPoint. It does not submit a government application by itself.</p><button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit service request'} <ArrowRight size={16}/></button></div>
            </form>
          </section>
        </div>
        <div className="portal-demo-warning"><ShieldCheck size={18}/><p><strong>Development version:</strong> Application details are saved to the SevaPoint test system{DOCUMENT_STORAGE === 'local' ? ', and uploaded files stay in this browser only' : ''}. Please do not use real Aadhaar, PAN, bank or other sensitive documents until the system is approved for live use.</p></div>
      </main>
      <footer className="portal-footer">© {new Date().getFullYear()} SevaPoint Digital Service Centre</footer>
    </div>
  );
}
