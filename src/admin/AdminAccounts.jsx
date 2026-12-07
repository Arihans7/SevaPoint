import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Ban, CheckCircle2, KeyRound, RefreshCw, Search, ShieldCheck, UserPlus, UserRound, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createAccountByAdmin, sendPasswordReset } from '../services/authService';
import { ROLES, setUserRole, setUserStatus, watchAllUsers } from '../services/userService';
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

/** /admin/accounts — create logins (customer or admin), change roles, suspend or re-activate accounts. */
export default function AdminAccounts() {
  const { currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [users, setUsers] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [creating, setCreating] = useState(false);
  const [password, setPassword] = useState(makePassword);
  const [formError, setFormError] = useState('');
  const [created, setCreated] = useState(null);
  const [busy, setBusy] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => watchAllUsers(setUsers, error => { setUsers([]); setLoadError(friendlyError(error)); }), []);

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

  const run = async (key, action, message) => {
    setBusy(key);
    try { await action(); setAdminMessage(message); } catch (error) { setAdminMessage(friendlyError(error)); } finally { setBusy(''); }
  };

  const changeRole = (user, role) => {
    if (!window.confirm(role === 'admin'
      ? `Give ${user.fullName || user.email} full admin access? They will be able to see all applications and customer data.`
      : `Remove admin access from ${user.fullName || user.email}? They will become a customer account.`)) return;
    run(user.id, () => setUserRole(user, role, currentUser), `${user.fullName || user.email} is now ${role === 'admin' ? 'an admin' : 'a customer'}.`);
  };

  const changeStatus = (user, status) => {
    if (status === 'suspended' && !window.confirm(`Suspend ${user.fullName || user.email}? They will not be able to log in until re-activated.`)) return;
    run(user.id, () => setUserStatus(user, status, currentUser), `${user.fullName || user.email} has been ${status === 'suspended' ? 'suspended' : 're-activated'}.`);
  };

  const resetPassword = (user) => run(user.id, () => sendPasswordReset(user.email), `A password reset email has been sent to ${user.email}.`);

  const needle = search.trim().toLowerCase();
  const visible = (users || []).filter(user => (roleFilter === 'all' || user.role === roleFilter)
    && (!needle || `${user.fullName || ''} ${user.email || ''} ${user.mobile || ''}`.toLowerCase().includes(needle)));
  const count = (role) => (users || []).filter(user => user.role === role).length;

  return (
    <>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><span className="eyebrow">Logins</span><h2>Accounts</h2><p>Everyone signs in on the same login page. Admins are taken to this console, customers to their account. Create logins for staff (admin) or for walk-in customers here.</p></div>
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
                <label>Role<select name="role" defaultValue="customer"><option value="customer">Customer</option><option value="admin">Admin (staff with full access)</option></select></label>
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
            {[['all', `All (${(users || []).length})`], ['admin', `Admins (${count('admin')})`], ['customer', `Customers (${count('customer')})`]].map(([value, label]) => (
              <button type="button" key={value} className={roleFilter === value ? 'filter-chip active' : 'filter-chip'} onClick={() => setRoleFilter(value)}>{label}</button>
            ))}
          </div>
          <div className="search-box admin-service-search"><Search size={15}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Name, email or mobile" aria-label="Search accounts"/></div>
        </div>
        {loadError && <div className="application-error" role="alert">{loadError}</div>}
        {users === null && <Skeleton label="Loading accounts…" />}
        {users && !visible.length && <div className="admin-empty"><UserRound size={24}/><strong>No accounts found</strong></div>}
        {visible.length > 0 && (
          <div className="admin-table-wrap"><table className="admin-table admin-account-table is-stack is-accounts"><thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Created</th><th></th></tr></thead><tbody>
            {visible.map(user => {
              const isMe = user.id === currentUser?.uid;
              const suspended = user.status === 'suspended';
              return (
                <tr key={user.id} className={suspended ? 'is-hidden' : ''}>
                  <td><strong>{user.fullName || '—'}{isMe && <em className="admin-you-tag">You</em>}</strong><small>{user.email}{user.mobile ? ` · ${user.mobile}` : ''}</small></td>
                  <td>{user.role === 'admin' ? <span className="admin-popular-tag"><ShieldCheck size={11}/> Admin</span> : <span className="admin-hidden-tag">Customer</span>}</td>
                  <td>{suspended ? <span className="admin-closed-tag">Suspended</span> : <span className="admin-open-tag">Active</span>}</td>
                  <td><small>{user.createdAt ? formatDateTime(user.createdAt) : '—'}</small></td>
                  <td className="admin-row-actions">
                    {!isMe && (user.role === 'admin'
                      ? <button type="button" className="admin-icon-button" disabled={!!busy} onClick={() => changeRole(user, 'customer')}>Remove admin</button>
                      : <button type="button" className="admin-icon-button" disabled={!!busy} onClick={() => changeRole(user, 'admin')}><ShieldCheck size={14}/> Make admin</button>)}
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
        <p className="admin-edit-hint">You cannot remove your own admin access or suspend yourself, so the console is never left without an admin.</p>
      </section>
    </>
  );
}
