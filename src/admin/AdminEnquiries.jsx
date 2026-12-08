import React, { useEffect, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { Inbox, MessageCircle, Phone, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ENQUIRY_STATUSES, updateEnquiry } from '../services/enquiryService';
import { formatDateTime, friendlyError } from '../services/helpers';
import Skeleton from '../components/Skeleton';

const statusClass = { New: 'admin-popular-tag', Replied: 'admin-open-tag', Closed: 'admin-hidden-tag' };

/** /admin/enquiries — contact-form enquiries: New → Replied → Closed, with a private note. */
export default function AdminEnquiries() {
  const { currentUser } = useApp();
  const { setAdminMessage, enquiries, enquiriesError, hasOlderEnquiries, loadOlderEnquiries } = useOutletContext();
  const [filter, setFilter] = useState('Open');
  const [saving, setSaving] = useState('');
  // Opened from the header bell (#enquiry-<id>): make sure that enquiry is in the list, then bring it into view.
  const { hash } = useLocation();
  const target = hash.startsWith('#enquiry-') ? decodeURIComponent(hash.slice(9)) : '';
  const targetStatus = (enquiries || []).find(item => item.id === target)?.status;
  useEffect(() => {
    if (!targetStatus) return;
    setFilter(current => (current === 'All' || current === targetStatus || (current === 'Open' && targetStatus !== 'Closed') ? current : 'All'));
    requestAnimationFrame(() => document.getElementById(`enquiry-${target}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }, [target, targetStatus]);

  const counts = Object.fromEntries(ENQUIRY_STATUSES.map(status => [status, (enquiries || []).filter(item => item.status === status).length]));
  const visible = (enquiries || []).filter(item => filter === 'All' || (filter === 'Open' ? item.status !== 'Closed' : item.status === filter));

  const save = async (event, enquiry) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaving(enquiry.id);
    try {
      await updateEnquiry(enquiry, { status: String(data.get('status')), adminNote: String(data.get('adminNote') || '').trim() }, currentUser);
      setAdminMessage(`Enquiry from ${enquiry.name} has been updated.`);
    } catch (error) {
      setAdminMessage(friendlyError(error));
    } finally {
      setSaving('');
    }
  };

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div><span className="eyebrow">Contact form</span><h2>Enquiries</h2><p>Messages sent from the website contact form. Call or WhatsApp the visitor, then mark the enquiry as replied or closed.</p></div>
        <span className="admin-count-pill">{counts.New || 0} new</span>
      </div>
      <div className="filter-row admin-filter-row" role="group" aria-label="Filter enquiries">
        {[['Open', `Open (${(counts.New || 0) + (counts.Replied || 0)})`], ...ENQUIRY_STATUSES.map(status => [status, `${status} (${counts[status] || 0})`]), ['All', `All (${(enquiries || []).length})`]].map(([value, label]) => (
          <button type="button" key={value} className={filter === value ? 'filter-chip active' : 'filter-chip'} onClick={() => setFilter(value)}>{label}</button>
        ))}
      </div>
      {enquiriesError && <div className="application-error" role="alert">{enquiriesError}</div>}
      {enquiries === null && <Skeleton label="Loading enquiries…" />}
      {enquiries && !visible.length && <div className="admin-empty"><Inbox size={24}/><strong>No enquiries here</strong><p>New messages from the contact form will appear here.</p></div>}
      <div className="admin-application-list">
        {visible.map(item => (
          <article id={`enquiry-${item.id}`} className={`admin-application-card admin-enquiry-card${item.status === 'New' ? ' is-new' : ''}${item.id === target ? ' is-target' : ''}`} key={item.id}>
            <div className="admin-application-head">
              <div><span className="admin-reference">{formatDateTime(item.createdAt)}</span><h3>{item.name}</h3><p>{item.serviceInterest || 'General enquiry'}</p></div>
              <span className={statusClass[item.status] || 'admin-hidden-tag'}>{item.status}</span>
            </div>
            <div className="admin-enquiry-contact">
              <a className="admin-icon-button" href={`tel:+91${item.phone}`}><Phone size={14}/> +91 {item.phone}</a>
              <a className="admin-icon-button" href={`https://wa.me/91${item.phone}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={14}/> WhatsApp</a>
            </div>
            <p className="admin-enquiry-message">{item.message || <em>No message.</em>}</p>
            <form className="admin-review-form" onSubmit={event => save(event, item)} key={`${item.id}-${item.status}-${item.adminNote || ''}`}>
              <label>Status<select name="status" defaultValue={item.status}>{ENQUIRY_STATUSES.map(status => <option key={status}>{status}</option>)}</select></label>
              <label className="admin-remarks-field">Private note (not shown to the visitor)<textarea name="adminNote" rows="2" defaultValue={item.adminNote || ''} placeholder="e.g. Called on 5 Dec, will visit Monday"/></label>
              <button className="button button-primary" type="submit" disabled={saving === item.id}><Save size={15}/> {saving === item.id ? 'Saving…' : 'Save'}</button>
            </form>
            {item.repliedAt && <small className="admin-no-documents">Marked replied {formatDateTime(item.repliedAt)}</small>}
          </article>
        ))}
      </div>
      {hasOlderEnquiries && <button type="button" className="button button-outline admin-show-more" onClick={loadOlderEnquiries}>Load older enquiries</button>}
    </section>
  );
}
