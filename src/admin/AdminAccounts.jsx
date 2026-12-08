import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Ban, CheckCircle2, KeyRound, RefreshCw, Search, ShieldCheck, UserPlus, UserRound, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createAccountByAdmin, sendPasswordReset } from '../services/authService';
import { countCustomers, forgetStaffList, ROLES, setUserRole, setUserStatus, watchStaffAccounts } from '../services/userService';
import useUserSearch from './useUserSearch';
import { OPEN_STATUSES } from '../services/applicationService';
import { isStaffRole, lastSuperadminProblem, roleKey, roleLabel } from '../lib/roles';
import { normalisePhone } from '../services/enquiryService';
import { formatDateTime, friendlyError } from '../services/helpers';
import Skeleton from '../components/Skeleton';
import { passwordProblem } from '../lib/password';

/** A readable 10-character temporary password. */
const makePassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, b => chars[b % chars.length]).join('');
};

const ROLE_HELP = {
  customer: 'Customer: their own requests only.',
  staff: 'Staff: applications, customers, walk-ins, enquiries and notices. No services, settings, accounts or audit log.',
  superadmin: 'Superadmin: full access, including fees, settings, accounts and the audit log.',
};

/** /admin/accounts (superadmin) — staff and customer logins: create, change role, suspend, and who is handling how much. */
export default function AdminAccounts() {
  const { currentUser, applications } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [staff, setStaff] = useState(null);
  const [customerTotal, setCustomerTotal] = useState(null);
  // Role/status changes made here, so search results (fetched once) show them straight away.
  const [changed, setChanged] = useState({});
  const [loadError, setLoadError] = useState('');
  const [creating, setCreating] = useState(false);
  const [password, setPassword] = useState(makePassword);
  const [formError, setFormError] = useState('');
  const [created, setCreated] = useState(null);
  const [busy, setBusy] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Live: only staff and superadmins (a handful). Customers are found by search, never all loaded.
  useEffect(() => watchStaffAccounts(setStaff, error => { setStaff([]); setLoadError(friendlyError(error)); }), []);
  useEffect(() => { countCustomers().then(setCustomerTotal).catch(() => setCustomerTotal(null)); }, []);
  const found = useUserSearch(search);

  const create = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const fullName = String(data.get('fullName') || '').trim();
    const email = String(data.get('email') || '').trim().toLowerCase();
    const mobileInput = String(data.get('mobile') || '').trim();
    const mobile = mobileInput ? normalisePhone(mobileInput) : '';
    const role = String(data.get('role'));
    const sendReset = data.get('sendReset') === 'on';
    if (!fullName) { setFormError('Please enter the full name.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFormError('Please enter a valid email address.'); return; }
    if (mobileInput && !mobile) { setFormError('Mobile must be a valid 10-digit number.'); return; }
    const weak = passwordProblem(password);
    if (weak) { setFormError(weak); return; }

    setFormError('');
    setCreated(null);
    setBusy('create');
    try {
      await createAccountByAdmin({ fullName, email, mobile: mobile || '', password, role }, currentUser);
      let resetNote = '';
      if (sendReset) {
        try { await sendPasswordReset(email); resetNote = ' A password-setup email has also been sent.'; } catch { resetNote = ' The password-setup email could not be sent.'; }
      }
      if (isStaffRole(role)) forgetStaffList();
      setCreated({ fullName, email, password, role });
      setAdminMessage(`${ROLES[role]} account created for ${fullName}.${resetNote}`);
      form.reset();
      setPassword(makePassword());
    } catch (error) {
      setFormError(friendlyError(error));
    } finally {
      setBusy('');
    }
  };

  const run = async (key, action, message, patch) => {
    setBusy(key);
    try { await action(); if (patch) setChanged(current => ({ ...current, [key]: { ...current[key], ...patch } })); setAdminMessage(message); } catch (error) { setAdminMessage(friendlyError(error)); } finally { setBusy(''); }
  };

  const changeRole = (user, role) => {
    if (role === roleKey(user.role)) return;
    const problem = lastSuperadminProblem(staff || [], user, { role });
    if (problem) { setAdminMessage({ type: 'error', text: problem }); return; }
    if (!window.confirm(`Make ${user.fullName || user.email} ${ROLES[role]}?\n\n${ROLE_HELP[role]}`)) return;
    run(user.id, () => setUserRole(user, role, currentUser), `${user.fullName || user.email} is now ${ROLES[role]}.`, { role });
  };

  const changeStatus = (user, status) => {
    const problem = lastSuperadminProblem(staff || [], user, { status });
    if (problem) { setAdminMessage({ type: 'error', text: problem }); return; }
    if (status === 'suspended' && !window.confirm(`Suspend ${user.fullName || user.email}? They will not be able to log in until re-activated.`)) return;
    run(user.id, () => setUserStatus(user, status, currentUser), `${user.fullName || user.email} has been ${status === 'suspended' ? 'suspended' : 're-activated'}.`, { status });
  };

  const resetPassword = (user) => run(user.id, () => sendPasswordReset(user.email), `A password reset email has been sent to ${user.email}.`);

  const needle = search.trim().toLowerCase();
  const isGroup = (user, filter) => filter === 'all' || (filter === 'staff' ? isStaffRole(user.role) : !isStaffRole(user.role));
  // Staff from the live list (filtered here); customers only from a search. Live staff data wins over a search copy.
  const staffIds = new Set((staff || []).map(user => user.id));
  const staffMatches = (staff || []).filter(user => !needle || `${user.fullName || ''} ${user.email || ''} ${user.mobile || ''}`.toLowerCase().includes(needle));
  const searched = (found.results || []).filter(user => !staffIds.has(user.id));
  const visible = [...staffMatches, ...searched].map(user => ({ ...user, ...changed[user.id] })).filter(user => isGroup(user, roleFilter));
  const staffCount = staff ? staff.length : '…';
  const customerHint = roleFilter !== 'staff' && !found.active;
  // Workload: open applications each staff member is handling (from the loaded list).
  const handling = (id) => applications.filter(item => item.assignedTo === id && OPEN_STATUSES.includes(item.status)).length;

  return (
    <>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><span className="eyebrow">Logins</span><h2>Accounts</h2><p>Everyone signs in on the same login page. Staff and superadmins are taken to this console, customers to their account. {ROLE_HELP.staff} {ROLE_HELP.superadmin}</p></div>
          {!creating && <button type="button" className="button button-primary" onClick={() => { setCreating(true); setCreated(null); setFormError(''); }}><UserPlus size={15}/> Create account</button>}
        </div>

        {created && (
          <div className="admin-created-box" role="status">
            <CheckCircle2 size={18}/>
            <div>
              <strong>Account created. Share these login details privately:</strong>
              <span>Email: <code>{created.email}</code> · Temporary password: <code>{created.password}</code> · Role: {ROLES[created.role]}</span>
              <small>The password is shown only now. Ask them to change it after the first login (My Account → Change password).</small>
            </div>
            <button type="button" onClick={() => setCreated(null)} aria-label="Dismiss"><X size={15}/></button>
          </div>
        )}

        {creating && (
          <form className="admin-edit-form admin-account-form" onSubmit={create}>
            <fieldset disabled={busy === 'create'}>
              <legend>New account</legend>
              <div className="admin-edit-grid">
                <label>Full name<input name="fullName" required maxLength="80" autoComplete="off"/></label>
                <label>Role<select name="role" defaultValue="customer"><option value="customer">Customer</option><option value="staff">Staff</option><option value="superadmin">Superadmin (full access)</option></select></label>
                <label>Email (used to log in)<input name="email" type="email" required maxLength="120" autoComplete="off"/></label>
                <label>Mobile<input name="mobile" inputMode="numeric" maxLength="16" placeholder="10-digit mobile (optional)" autoComplete="off"/></label>
                <label>Temporary password
                  <span className="admin-password-row"><input name="password" value={password} onChange={event => setPassword(event.target.value)} minLength="8" required autoComplete="new-password"/><button type="button" className="admin-icon-button" onClick={() => setPassword(makePassword())} aria-label="Generate a new password"><RefreshCw size={14}/> New</button></span>
                  <small>At least 8 characters, not an easy one. You will see it once after saving.</small>
                </label>
                <label className="admin-check-label"><input type="checkbox" name="sendReset"/> Also email them a link to set their own password (needs a real email address)</label>
              </div>
            </fieldset>
            {formError && <div className="application-error" role="alert">{formError}</div>}
            <div className="admin-edit-actions">
              <button className="button button-primary" type="submit" disabled={busy === 'create'}><UserPlus size={15}/> {busy === 'create' ? 'Creating…' : 'Create account'}</button>
              <button className="button button-outline" type="button" onClick={() => setCreating(false)} disabled={busy === 'create'}><X size={15}/> Close</button>
            </div>
          </form>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-account-toolbar">
          <div className="filter-row admin-filter-row" role="group" aria-label="Filter by role">
            {[['all', 'All'], ['staff', `Staff (${staffCount})`], ['customer', `Customers (${customerTotal ?? '…'})`]].map(([value, label]) => (
              <button type="button" key={value} className={roleFilter === value ? 'filter-chip active' : 'filter-chip'} onClick={() => setRoleFilter(value)}>{label}</button>
            ))}
          </div>
          <div className="search-box admin-service-search"><Search size={15}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Name, email or mobile" aria-label="Search accounts"/></div>
        </div>
        {loadError && <div className="application-error" role="alert">{loadError}</div>}
        {found.error && <div className="application-error" role="alert">{found.error}</div>}
        {customerHint && <p className="admin-no-documents">To find a customer, search by name (2 letters or more), mobile (4 digits or more) or full email.</p>}
        {(staff === null || found.searching) && <Skeleton label={found.searching ? 'Searching…' : 'Loading accounts…'} />}
        {staff && !found.searching && !visible.length && !(customerHint && roleFilter === 'customer') && <div className="admin-empty"><UserRound size={24}/><strong>No accounts found</strong></div>}
        {visible.length > 0 && (
          <div className="admin-table-wrap"><table className="admin-table admin-account-table is-stack is-accounts"><thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Handling</th><th>Created</th><th></th></tr></thead><tbody>
            {visible.map(user => {
              const isMe = user.id === currentUser?.uid;
              const suspended = user.status === 'suspended';
              return (
                <tr key={user.id} className={suspended ? 'is-hidden' : ''}>
                  <td><strong>{user.fullName || '—'}{isMe && <em className="admin-you-tag">You</em>}</strong><small>{user.email}{user.mobile ? ` · ${user.mobile}` : ''}</small></td>
                  <td>{isMe
                    ? <span className={isStaffRole(user.role) ? 'admin-popular-tag' : 'admin-hidden-tag'}>{isStaffRole(user.role) && <ShieldCheck size={11}/>} {roleLabel(user.role)}</span>
                    : <label className="admin-role-select"><span className="sr-only">Role of {user.fullName || user.email}</span><select value={roleKey(user.role)} disabled={!!busy} onChange={event => changeRole(user, event.target.value)}>{Object.entries(ROLES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>}</td>
                  <td>{suspended ? <span className="admin-closed-tag">Suspended</span> : <span className="admin-open-tag">Active</span>}</td>
                  <td>{isStaffRole(user.role) ? <small>{handling(user.id)} open</small> : <small>—</small>}</td>
                  <td><small>{user.createdAt ? formatDateTime(user.createdAt) : '—'}</small></td>
                  <td className="admin-row-actions">
                    {!isMe && (suspended
                      ? <button type="button" className="admin-icon-button" disabled={!!busy} onClick={() => changeStatus(user, 'active')}><CheckCircle2 size={14}/> Activate</button>
                      : <button type="button" className="admin-icon-button" disabled={!!busy} onClick={() => changeStatus(user, 'suspended')}><Ban size={14}/> Suspend</button>)}
                    <button type="button" className="admin-icon-button" disabled={!!busy || !user.email} onClick={() => resetPassword(user)} aria-label={`Send password reset to ${user.email}`}><KeyRound size={14}/> Reset</button>
                  </td>
                </tr>
              );
            })}
          </tbody></table></div>
        )}
        <p className="admin-edit-hint">You cannot change your own role or suspend yourself, and the last active superadmin cannot be removed, so the console is never left without one. Suspending signs the person out of the website; fully disabling their login needs the Blaze plan (Cloud Functions).</p>
      </section>
    </>
  );
}
