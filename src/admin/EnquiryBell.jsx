import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Inbox } from 'lucide-react';
import { bellEnquiries } from '../lib/enquiryBell';
import { formatDateTime } from '../services/helpers';

/** Admin header bell: count of new website enquiries, with the latest open ones in a popover. */
export default function EnquiryBell({ enquiries, error }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname, hash } = useLocation();
  const newCount = (enquiries || []).filter(item => item.status === 'New').length;
  const list = bellEnquiries(enquiries);

  // Close on outside click, Escape, or page change.
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (event) => { if (!ref.current?.contains(event.target)) setOpen(false); };
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      ref.current?.querySelector('button')?.focus();
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey); };
  }, [open]);
  useEffect(() => { setOpen(false); }, [pathname, hash]);

  return (
    <div className="admin-bell" ref={ref}>
      <button type="button" className="admin-bell-button" aria-expanded={open} aria-haspopup="true"
        aria-label={newCount ? `Enquiries, ${newCount} new` : 'Enquiries'} onClick={() => setOpen(value => !value)}>
        <Bell size={18}/>{newCount > 0 && <span>{newCount > 9 ? '9+' : newCount}</span>}
      </button>
      {open && (
        <div className="admin-bell-panel" role="dialog" aria-label="Latest enquiries">
          <div className="admin-bell-head"><strong>Enquiries</strong><small>{newCount ? `${newCount} new` : 'No new enquiries'}</small></div>
          {enquiries === null && <p className="admin-bell-empty">Loading…</p>}
          {enquiries && !list.length && <p className="admin-bell-empty"><Inbox size={20}/>{error || 'Nothing waiting. New messages from the contact form appear here.'}</p>}
          {list.length > 0 && <ul>{list.map(item => (
            <li key={item.id}>
              <Link to={`/admin/enquiries#enquiry-${item.id}`} className={item.status === 'New' ? 'is-new' : ''}>
                <span className="admin-bell-row"><strong>{item.name}</strong>{item.status === 'New' && <em>New</em>}</span>
                <span>{item.serviceInterest || 'General enquiry'}{item.message ? ` · ${item.message}` : ''}</span>
                <small>{formatDateTime(item.createdAt)}</small>
              </Link>
            </li>
          ))}</ul>}
          <Link className="admin-bell-all" to="/admin/enquiries">See all enquiries</Link>
        </div>
      )}
    </div>
  );
}
