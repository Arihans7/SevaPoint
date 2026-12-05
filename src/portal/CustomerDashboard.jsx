import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileCheck2, FileText, ShieldCheck, UserRound } from 'lucide-react';
import PortalHeader from './PortalHeader';
import { useApp } from '../context/AppContext';
import { changePassword, saveProfile as saveProfileToServer } from '../services/authService';
import { cancelApplication as cancelOnServer, CUSTOMER_CANCELLABLE } from '../services/applicationService';
import { friendlyError } from '../services/helpers';
import usePageTitle from '../lib/usePageTitle';

const profileFields = [
  ['fullName', 'Full name', 'text', 'Enter your full name'],
  ['mobile', 'Mobile number', 'tel', 'Enter mobile number'],
  ['email', 'Email address', 'email', 'Enter email address'],
  ['fatherName', "Father's / guardian's name", 'text', 'Enter parent or guardian name'],
  ['dateOfBirth', 'Date of birth', 'date', ''],
  ['gender', 'Gender', 'select', 'Select gender'],
  ['address', 'Full address', 'textarea', 'House no., street, area'],
  ['city', 'City / town', 'text', 'Enter city or town'],
  ['district', 'District', 'text', 'Enter district'],
  ['state', 'State', 'text', 'Enter state'],
  ['pincode', 'PIN code', 'text', 'Enter PIN code'],
  ['education', 'Education', 'text', 'Highest education'],
  ['occupation', 'Occupation', 'text', 'Enter occupation'],
];
const completionFields = profileFields.map(([name]) => name);
const timelineSteps = ['Submitted', 'Under review', 'Information required', 'In progress', 'Completed'];
const getTimelineIndex = (status) => (status === 'Cancelled' ? -1 : Math.max(0, timelineSteps.indexOf(status)));
const statusClass = (status) => `application-status status-${String(status).toLowerCase().replaceAll(' ', '-')}`;

export default function CustomerDashboard() {
  const { currentUser, profile, updateCurrentUser, applications, dataError } = useApp();
  const [profileMessage, setProfileMessage] = useState('');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [accountMessage, setAccountMessage] = useState('');
  const [showPasswordSettings, setShowPasswordSettings] = useState(false);
  usePageTitle('My Account');

  const myApplications = applications;
  const completedProfileFields = completionFields.filter(field => String(profile[field] || '').trim()).length;
  const profileCompletion = Math.round((completedProfileFields / completionFields.length) * 100);
  const inProgressCount = myApplications.filter(item => ['Under review', 'Information required', 'In progress'].includes(item.status)).length;
  const completedCount = myApplications.filter(item => item.status === 'Completed').length;

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileMessage('');
    try {
      const saved = await saveProfileToServer(currentUser.uid, Object.fromEntries(new FormData(event.currentTarget).entries()));
      updateCurrentUser(saved);
      setProfileMessage('Your profile has been saved.');
    } catch (error) {
      setProfileMessage(friendlyError(error));
    }
  };

  const changeDemoPassword = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const currentPassword = String(form.get('currentPassword') || '');
    const newPassword = String(form.get('newPassword') || '');
    const confirmNewPassword = String(form.get('confirmNewPassword') || '');
    if (newPassword.length < 6) { setAccountMessage('Your new password must contain at least 6 characters.'); return; }
    if (newPassword !== confirmNewPassword) { setAccountMessage('The new passwords do not match.'); return; }
    try {
      await changePassword(currentPassword, newPassword);
      formElement.reset();
      setAccountMessage('Your password has been updated.');
    } catch (error) {
      setAccountMessage(error?.code === 'auth/invalid-credential' || error?.code === 'auth/wrong-password' ? 'Your current password is incorrect.' : friendlyError(error));
    }
  };

  const cancelApplication = async (application) => {
    if (!window.confirm(`Cancel application ${application.reference}?`)) return;
    try {
      await cancelOnServer(application, currentUser);
      setSelectedApplication(null);
    } catch (error) {
      window.alert(friendlyError(error));
    }
  };

  return (
    <div className="portal-page">
      <PortalHeader subtitle="CUSTOMER PORTAL" brandTo="/" secondary={{ to: '/', label: 'Visit website' }} />
      <main className="portal-main">
        <div className="portal-welcome"><div><div className="eyebrow">CUSTOMER DASHBOARD</div><h1>Hello, {currentUser.fullName?.split(' ')[0] || 'there'} <span>👋</span></h1><p>Manage your personal details and keep your SevaPoint service journey organised.</p></div><div className="portal-status"><ShieldCheck size={18}/><span><strong>Account active</strong><small>Customer account</small></span></div></div>
        <div className="portal-metric-grid">
          <article className="portal-metric-card"><span>Total requests</span><strong>{myApplications.length}</strong><small>All service applications</small></article>
          <article className="portal-metric-card"><span>In progress</span><strong>{inProgressCount}</strong><small>Requests being processed</small></article>
          <article className="portal-metric-card"><span>Completed</span><strong>{completedCount}</strong><small>Successfully completed</small></article>
          <article className="portal-metric-card"><span>Profile completion</span><strong>{profileCompletion}%</strong><small>{completedProfileFields} of {completionFields.length} details added</small></article>
        </div>
        <div className="portal-summary-grid">
          <article className="portal-summary-card"><span className="portal-summary-icon"><UserRound size={19}/></span><strong>My Profile</strong><p>Keep your common personal details updated for future applications.</p><Link to="#profile-form">Edit profile <ArrowRight size={14}/></Link><div className="profile-progress"><span style={{ width: `${profileCompletion}%` }}/></div></article>
          <article className="portal-summary-card"><span className="portal-summary-icon"><FileText size={19}/></span><strong>Browse Services</strong><p>Explore available services and understand what documents may be needed.</p><Link to="/services">Explore services <ArrowRight size={14}/></Link></article>
          <article className="portal-summary-card"><span className="portal-summary-icon"><FileCheck2 size={19}/></span><strong>My Applications</strong><p>View request details, check progress and manage eligible pending requests.</p><Link to="#my-applications">View applications <ArrowRight size={14}/></Link></article>
        </div>

        <section className="portal-profile-section" id="profile-form">
          <div className="portal-section-heading"><div><div className="eyebrow">PERSONAL INFORMATION</div><h2>My profile</h2><p>Enter your basic details once. Matching information can be pre-filled in service forms later.</p></div><span className="portal-private-note"><ShieldCheck size={15}/> Visible only to you and SevaPoint staff</span></div>
          <form className="portal-profile-form" onSubmit={saveProfile}>
            {profileFields.map(([name, label, type, placeholder]) => (
              <label className={type === 'textarea' ? 'portal-field portal-field-wide' : 'portal-field'} key={name}>{label}
                {type === 'select'
                  ? <select name={name} defaultValue={profile[name] || ''}><option value="">Select gender</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select>
                  : type === 'textarea'
                    ? <textarea name={name} rows="3" defaultValue={profile[name] || ''} placeholder={placeholder}/>
                    : <input name={name} type={type} defaultValue={profile[name] || ''} placeholder={placeholder} required={['fullName', 'mobile', 'email'].includes(name)} readOnly={name === 'email'} aria-readonly={name === 'email'}/>}
              </label>
            ))}
            {profileMessage && <div className="portal-save-message" role="status"><CheckCircle2 size={16}/>{profileMessage}</div>}
            <div className="portal-form-actions"><p>Required: full name, mobile number and email address.</p><button className="button button-primary" type="submit">Save profile <ArrowRight size={16}/></button></div>
          </form>
        </section>

        {dataError && <div className="application-error" role="alert">{dataError}</div>}
        <section className="portal-profile-section applications-history" id="my-applications">
          <div className="portal-section-heading"><div><div className="eyebrow">REQUEST HISTORY</div><h2>My applications</h2><p>Track the service requests submitted from this account.</p></div><span className="application-count">{myApplications.length} request{myApplications.length === 1 ? '' : 's'}</span></div>
          {myApplications.length
            ? <div className="application-history-list">{myApplications.map(item => (
              <article className="application-history-item application-history-expanded" key={item.id}>
                <div className="application-history-top"><div className="application-history-icon"><FileText size={18}/></div><div className="application-history-details"><strong>{item.service}</strong><span>{item.reference} · {item.submittedAtText}</span><small>{item.documentCount ? `${item.documentCount} document(s) attached` : 'No documents attached'}</small></div><span className={statusClass(item.status)}>{item.status}</span></div>
                <div className="application-tracking"><div className="tracking-line"><span style={{ width: `${item.status === 'Cancelled' ? 0 : (getTimelineIndex(item.status) + 1) / timelineSteps.length * 100}%` }}/></div>{timelineSteps.map((step, index) => <div className={`tracking-step ${getTimelineIndex(item.status) >= index ? 'is-reached' : ''}`} key={step}><i /><span>{step}</span></div>)}</div>
                <div className="application-item-actions"><button type="button" onClick={() => setSelectedApplication(item)}>View details <ArrowRight size={14}/></button>{CUSTOMER_CANCELLABLE.includes(item.status) && <button type="button" className="cancel-request" onClick={() => cancelApplication(item)}>Cancel request</button>}</div>
              </article>
            ))}</div>
            : <div className="applications-empty"><FileCheck2 size={24}/><strong>No applications yet</strong><p>Choose a service from the website and start your first request.</p><Link className="text-link" to="/services">Browse services <ArrowRight size={15}/></Link></div>}
        </section>

        <section className="portal-profile-section account-settings-section" id="account-settings">
          <div className="portal-section-heading"><div><div className="eyebrow">ACCOUNT SECURITY</div><h2>Account settings</h2><p>Manage your account password.</p></div><button type="button" className="button button-outline" onClick={() => { setShowPasswordSettings(value => !value); setAccountMessage(''); }}>{showPasswordSettings ? 'Close password form' : 'Change password'}</button></div>
          {showPasswordSettings && <form className="portal-profile-form password-change-form" onSubmit={changeDemoPassword}>
            <label className="portal-field">Current password<input type="password" name="currentPassword" autoComplete="current-password" required/></label>
            <label className="portal-field">New password<input type="password" name="newPassword" autoComplete="new-password" minLength="6" required/></label>
            <label className="portal-field">Confirm new password<input type="password" name="confirmNewPassword" autoComplete="new-password" minLength="6" required/></label>
            {accountMessage && <div className="portal-save-message" role="status">{accountMessage}</div>}
            <div className="portal-form-actions"><p>Use at least 6 characters. You will stay logged in on this device.</p><button className="button button-primary" type="submit">Update password</button></div>
          </form>}
          {!showPasswordSettings && <p className="account-settings-hint">Forgot your password? Log out and use “Forgot password?” on the login page to get a reset link by email.</p>}
        </section>
        <div className="portal-demo-warning"><ShieldCheck size={18}/><p><strong>Development version:</strong> Your details are saved to the SevaPoint test system. Please do not enter Aadhaar numbers, PAN details, bank information or sensitive documents until the system is approved for live use.</p></div>
      </main>

      {selectedApplication && <div className="portal-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedApplication(null); }}><section className="portal-modal" role="dialog" aria-modal="true" aria-labelledby="application-detail-title"><button className="portal-modal-close" type="button" onClick={() => setSelectedApplication(null)} aria-label="Close details">×</button><div className="eyebrow">APPLICATION DETAILS</div><h2 id="application-detail-title">{selectedApplication.service}</h2><p className="modal-reference">Reference: {selectedApplication.reference}</p><div className="application-detail-grid"><div><small>Applicant</small><strong>{selectedApplication.applicantName || '—'}</strong></div><div><small>Mobile</small><strong>{selectedApplication.mobile || '—'}</strong></div><div><small>Submitted</small><strong>{selectedApplication.submittedAtText}</strong></div><div><small>Status</small><strong>{selectedApplication.status}</strong></div></div><div className="application-detail-block"><strong>Address</strong><p>{selectedApplication.address || 'No address provided.'}</p></div><div className="application-detail-block"><strong>Documents</strong><p>{selectedApplication.documentCount ? `${selectedApplication.documentCount} document(s) attached.` : 'No documents attached.'}</p></div><div className="application-detail-block"><strong>Additional information</strong><p>{selectedApplication.notes || 'No additional information.'}</p></div>{selectedApplication.customerRemark && <div className="application-detail-block admin-customer-remark"><strong>Update from SevaPoint</strong><p>{selectedApplication.customerRemark}</p></div>}{selectedApplication.cancelReason && selectedApplication.status === 'Cancelled' && <div className="application-detail-block"><strong>Cancellation reason</strong><p>{selectedApplication.cancelReason}</p></div>}<div className="portal-modal-actions"><button type="button" className="button button-outline" onClick={() => setSelectedApplication(null)}>Close</button>{CUSTOMER_CANCELLABLE.includes(selectedApplication.status) && <button type="button" className="button button-dark" onClick={() => cancelApplication(selectedApplication)}>Cancel request</button>}</div></section></div>}
      <footer className="portal-footer">© {new Date().getFullYear()} SevaPoint Digital Service Centre</footer>
    </div>
  );
}
