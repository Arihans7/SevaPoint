import React, { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Lock, Plus, Search, UserRound, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CLOSED_STATUSES, watchCustomerApplications } from '../services/applicationService';
import { addCustomerNote, countCustomers, getUsersByIds, listCustomersPage, listSuspendedCustomers, setUserStatus, watchCustomerNotes, watchUser } from '../services/userService';
import useUserSearch from './useUserSearch';
import { formatDateTime, friendlyError } from '../services/helpers';
import Skeleton from '../components/Skeleton';
import { isStaffRole, isSuperadminRole, roleLabel } from '../lib/roles';

const statusClass = (status) => `application-status status-${String(status).toLowerCase().replaceAll(' ', '-')}`;
const place = (c) => [c.city || c.profile?.city, c.district || c.profile?.district, c.state || c.profile?.state].filter(Boolean).join(', ');

/** /admin/customers — registered customers with search and filters (kept in the URL). */
export function AdminCustomerList() {
  const { applications } = useApp();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const show = params.get('show') || 'all';
  const [total, setTotal] = useState(null);
  // Newest customers, a page at a time (when nothing is searched or filtered).
  const [page, setPage] = useState({ list: null, cursor: null, hasMore: false, loading: false });
  // "Suspended" / "With open requests": loaded only when that filter is picked.
  const [filtered, setFiltered] = useState({ show: '', list: null });
  const [error, setError] = useState('');
  const search = useUserSearch(q, { role: 'customer' });
  const typed = q.trim().length > 0;

  useEffect(() => { countCustomers().then(setTotal).catch(() => setTotal(null)); }, []);

  const loadPage = async (cursor = null) => {
    setPage(current => ({ ...current, loading: true }));
    try {
      const next = await listCustomersPage(cursor);
      setPage(current => ({ list: cursor ? [...(current.list || []), ...next.list] : next.list, cursor: next.cursor, hasMore: next.hasMore, loading: false }));
    } catch (err) {
      setPage(current => ({ ...current, list: current.list || [], loading: false }));
      setError(friendlyError(err));
    }
  };
  useEffect(() => { if (!typed && show === 'all' && page.list === null && !page.loading) loadPage(); }, [typed, show]); // eslint-disable-line react-hooks/exhaustive-deps

  // Customers with an open request: ids from the open applications the console already has loaded.
  const openIds = useMemo(() => [...new Set(applications.filter(item => item.customerId && item.status !== 'Draft' && !CLOSED_STATUSES.includes(item.status)).map(item => item.customerId))].sort().join(','), [applications]);
  useEffect(() => {
    if (typed || show === 'all') return undefined;
    let live = true;
    setFiltered({ show, list: null });
    const request = show === 'suspended' ? listSuspendedCustomers() : getUsersByIds(openIds ? openIds.split(',') : []).then(list => list.filter(user => !isStaffRole(user.role)));
    request.then(list => live && setFiltered({ show, list })).catch(err => { if (live) { setFiltered({ show, list: [] }); setError(friendlyError(err)); } });
    return () => { live = false; };
  }, [typed, show, openIds]);

  const setParam = (key, value) => { const next = new URLSearchParams(params); if (value && value !== 'all') next.set(key, value); else next.delete(key); setParams(next, { replace: true }); };
  const countsFor = useMemo(() => {
    const map = new Map();
    applications.forEach(item => {
      if (!item.customerId || item.status === 'Draft') return;
      const entry = map.get(item.customerId) || { total: 0, open: 0 };
      entry.total += 1;
      if (!CLOSED_STATUSES.includes(item.status)) entry.open += 1;
      map.set(item.customerId, entry);
    });
    return map;
  }, [applications]);

  // What to show: search results (then the filter on top), a filter's own list, or the newest pages.
  let customers;
  if (typed) {
    customers = search.active ? search.results && search.results.filter(customer => {
      if (show === 'suspended') return customer.status === 'suspended';
      if (show === 'open') return Boolean(countsFor.get(customer.id)?.open);
      return true;
    }) : [];
  } else if (show !== 'all') {
    customers = filtered.show === show ? filtered.list : null;
  } else {
    customers = page.list;
  }
  const list = customers || [];
  const tooShort = typed && !search.active;

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><span className="eyebrow">Registered accounts</span><h2>Customers</h2><p>Open a customer to see their details, requests and staff notes, or to suspend the account. Search by name, email or mobile to find anyone quickly.</p></div><span className="admin-count-pill">{total ?? '…'} customers</span></div>
      {(error || search.error) && <div className="application-error" role="alert">{error || search.error}</div>}
      <div className="admin-app-filters">
        <label className="search-box admin-service-search"><Search size={15}/><span className="sr-only">Search customers</span><input type="search" value={q} onChange={event => setParam('q', event.target.value)} placeholder="Name, email or mobile"/></label>
        <label>Show<select value={show} onChange={event => setParam('show', event.target.value)}><option value="all">All customers</option><option value="open">With open requests</option><option value="suspended">Suspended</option></select></label>
        {(q || show !== 'all') && <button type="button" className="admin-icon-button" onClick={() => setParams({}, { replace: true })}><X size={14}/> Clear</button>}
      </div>
      {tooShort && <p className="admin-no-documents">Type at least 2 letters of a name, 4 digits of a mobile number, or a full email.</p>}
      {!tooShort && customers === null && <Skeleton label={typed ? 'Searching…' : 'Loading customers…'} />}
      {!tooShort && customers && (list.length
        ? <div className="admin-table-wrap"><table className="admin-table admin-app-table is-stack is-customers"><thead><tr><th>Customer</th><th>Mobile</th><th>Location</th><th>Requests</th><th>Account</th><th><span className="sr-only">Open</span></th></tr></thead><tbody>
          {list.map(customer => {
            const counts = countsFor.get(customer.id) || { total: 0, open: 0 };
            return (
              <tr key={customer.id}>
                <td><Link to={`/admin/customers/${customer.id}`}><strong>{customer.fullName || 'Unnamed customer'}</strong></Link><small>{customer.email}</small></td>
                <td>{customer.mobile || '—'}</td>
                <td>{place(customer) || 'Not added'}</td>
                <td><strong>{counts.total}</strong><small>{counts.open} open</small></td>
                <td>{customer.status === 'suspended' ? <span className="admin-hidden-tag">Suspended</span> : <span className="admin-open-tag">Active</span>}</td>
                <td><Link to={`/admin/customers/${customer.id}`} aria-label={`Open ${customer.fullName || customer.email}`}><ArrowRight size={15}/></Link></td>
              </tr>
            );
          })}
        </tbody></table></div>
        : <div className="admin-empty"><UserRound size={24}/><strong>{typed || show !== 'all' ? 'No customers match' : 'No registered customers yet'}</strong><p>{typed || show !== 'all' ? 'Try another name or number. Search looks for the start of a name word, the start of a mobile number, or the whole email.' : 'Customers who register on the website, or accounts made in Accounts, appear here.'}</p></div>)}
      {!typed && show === 'all' && page.hasMore && <button type="button" className="button button-outline admin-show-more" disabled={page.loading} onClick={() => loadPage(page.cursor)}>{page.loading ? 'Loading…' : 'Load older customers'}</button>}
    </section>
  );
}

/** /admin/customers/:id — one customer: details, requests, suspend / activate, staff notes. */
export function AdminCustomerProfile() {
  const { id } = useParams();
  const { currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [customer, setCustomer] = useState(undefined);
  // This customer's own requests (old ones too), not only what the admin list has loaded.
  const [applications, setApplications] = useState([]);
  useEffect(() => watchCustomerApplications(id, setApplications, () => setApplications([])), [id]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => watchUser(id, setCustomer, err => { setCustomer(null); setError(friendlyError(err)); }), [id]);

  if (customer === undefined) return <Skeleton label="Loading customer…" />;
  if (!customer) return <section className="admin-panel"><h2>Customer not found</h2>{error && <p className="admin-no-documents">{error}</p>}<Link className="admin-text-button" to="/admin/customers"><ArrowLeft size={15}/> All customers</Link></section>;

  const requests = applications.filter(item => item.customerId === id && item.status !== 'Draft');
  const open = requests.filter(item => !CLOSED_STATUSES.includes(item.status));
  const suspended = customer.status === 'suspended';
  const p = { ...(customer.profile || {}), ...customer };
  const isSelf = id === currentUser.uid;

  const toggleStatus = async () => {
    const next = suspended ? 'active' : 'suspended';
    const question = suspended
      ? `Activate ${customer.fullName || customer.email}? They will be able to log in again.`
      : `Suspend ${customer.fullName || customer.email}? They will be logged out and cannot log in or change anything until you activate the account.`;
    if (!window.confirm(question)) return;
    setBusy(true);
    try {
      await setUserStatus(customer, next, currentUser);
      setAdminMessage(next === 'suspended' ? 'Account suspended.' : 'Account activated.');
    } catch (err) {
      setAdminMessage(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Link className="admin-text-button admin-back-link" to="/admin/customers"><ArrowLeft size={15}/> All customers</Link>
      <section className="admin-panel">
        <div className="admin-application-head">
          <div><span className="admin-reference">{isStaffRole(customer.role) ? `${roleLabel(customer.role).toUpperCase()} ACCOUNT` : 'CUSTOMER'}</span><h2>{customer.fullName || 'Unnamed customer'}</h2><p>{customer.email}{customer.createdAt ? ` · Joined ${formatDateTime(customer.createdAt)}` : ''}</p></div>
          <div className="admin-detail-status">{suspended ? <span className="admin-hidden-tag">Suspended</span> : <span className="admin-open-tag">Active</span>}</div>
        </div>
        <div className="admin-application-meta">
          <span><small>Mobile</small><strong>{p.mobile ? <a href={`tel:${p.mobile}`}>{p.mobile}</a> : '—'}</strong></span>
          <span><small>Father’s / guardian’s name</small><strong>{p.fatherName || '—'}</strong></span>
          <span><small>Mother’s name</small><strong>{p.motherName || '—'}</strong></span>
          <span><small>Date of birth</small><strong>{p.dateOfBirth || '—'}</strong></span>
          <span><small>Category</small><strong>{p.socialCategory || '—'}</strong></span>
          {p.alternateMobile && <span><small>Another mobile</small><strong><a href={`tel:${p.alternateMobile}`}>{p.alternateMobile}</a></strong></span>}
          <span><small>Address</small><strong>{[p.address, place(p), p.pincode].filter(Boolean).join(', ') || 'Not added'}</strong></span>
          <span><small>Requests</small><strong>{requests.length} total · {open.length} open</strong></span>
        </div>
        <div className="admin-customer-actions">
          <Link className="button button-primary" to={`/admin/applications/new?customer=${id}`}><Plus size={15}/> New walk-in for this customer</Link>
          {/* Suspending is for the superadmin only (T-30); staff accounts are managed on Staff & accounts. */}
          {!isSelf && !isStaffRole(customer.role) && isSuperadminRole(currentUser.role) && <button type="button" className={suspended ? 'button button-outline' : 'button admin-danger-button'} onClick={toggleStatus} disabled={busy}>{busy ? 'Saving…' : suspended ? 'Activate account' : 'Suspend account'}</button>}
        </div>
        {suspended && <p className="admin-existing-remark">This customer cannot log in or change anything. Their requests stay as they are.</p>}
      </section>

      <div className="admin-detail-grid">
        <section className="admin-panel">
          <h3 className="admin-detail-title">Requests</h3>
          {requests.length
            ? <div className="admin-table-wrap"><table className="admin-table admin-app-table is-stack is-requests"><thead><tr><th>Reference</th><th>Service</th><th>Submitted</th><th>Status</th></tr></thead><tbody>
              {requests.map(item => <tr key={item.id}><td><Link to={`/admin/applications/${item.id}`}><strong>{item.reference}</strong></Link>{item.source === 'walk-in' && <small>Walk-in</small>}</td><td>{item.service}</td><td>{item.submittedAtText}</td><td><span className={statusClass(item.status)}>{item.status}</span></td></tr>)}
            </tbody></table></div>
            : <p className="admin-no-documents">No submitted requests yet.</p>}
          <p className="admin-no-documents">Payments will appear here once payment entry (T-34) is built.</p>
        </section>
        <section className="admin-panel"><CustomerNotes customerId={id} /></section>
      </div>
    </>
  );
}

function CustomerNotes({ customerId }) {
  const { currentUser } = useApp();
  const [notes, setNotes] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => watchCustomerNotes(customerId, setNotes, err => { setNotes([]); setError(friendlyError(err)); }), [customerId]);

  const add = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try { await addCustomerNote(customerId, text, currentUser); setText(''); } catch (err) { setError(friendlyError(err)); } finally { setSaving(false); }
  };

  return (
    <div className="admin-internal-notes admin-internal-notes-top">
      <h3 className="admin-detail-title"><Lock size={14}/> Staff notes <small>Only staff see these.</small></h3>
      {notes === null && <Skeleton label="Loading notes…" />}
      {notes?.length === 0 && <p className="status-timeline-empty">No notes yet.</p>}
      {notes?.length > 0 && <ul>{notes.map(note => <li key={note.id}><p>{note.text}</p><small>{note.authorName} · {formatDateTime(note.at)}</small></li>)}</ul>}
      <form onSubmit={add}>
        <label className="sr-only" htmlFor="customer-note">New staff note</label>
        <textarea id="customer-note" rows="2" maxLength="2000" value={text} onChange={event => setText(event.target.value)} placeholder="For example: prefers calls after 6 PM, regular customer for PAN work" required/>
        {error && <div className="application-error" role="alert">{error}</div>}
        <button type="submit" className="button button-outline" disabled={saving || !text.trim()}>{saving ? 'Saving…' : 'Add note'}</button>
      </form>
    </div>
  );
}
