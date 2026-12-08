import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { History, X } from 'lucide-react';
import { listAuditLogs } from '../services/auditService';
import { formatDateTime, friendlyError } from '../services/helpers';
import { AUDIT_ACTIONS, auditActionLabel, auditDetailsText } from '../lib/auditActions';
import { isStaffRole, roleLabel } from '../lib/roles';
import Skeleton from '../components/Skeleton';
import useStaff from './useStaff';

const dayStart = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const TARGET_LINKS = { application: id => `/admin/applications/${id}`, user: id => `/admin/customers/${id}`, service: id => `/admin/services/${id}/edit` };

/** /admin/audit-log (superadmin) — who did what, and when. Filters live in the URL; one page of 50 is read at a time. */
export default function AdminAuditLog() {
  const [params, setParams] = useSearchParams();
  const { staff, nameOf } = useStaff();
  const action = params.get('action') || '';
  const actor = params.get('actor') || '';
  const from = params.get('from') || '';
  const to = params.get('to') || '';
  const [entries, setEntries] = useState(null);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const filters = () => ({ action, actorId: actor, from: from ? dayStart(from) : null, to: to ? new Date(dayStart(to).getTime() + 86400000) : null });

  useEffect(() => {
    let active = true;
    setEntries(null);
    setError('');
    listAuditLogs(filters())
      .then(page => { if (active) { setEntries(page.items); setCursor(page.cursor); setHasMore(page.hasMore); } })
      .catch(err => { if (active) { setEntries([]); setHasMore(false); setError(friendlyError(err)); } });
    return () => { active = false; };
  }, [action, actor, from, to]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const page = await listAuditLogs({ ...filters(), after: cursor });
      setEntries(list => [...list, ...page.items]);
      setCursor(page.cursor);
      setHasMore(page.hasMore);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoadingMore(false);
    }
  };

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };
  const anyFilter = action || actor || from || to;

  const who = (entry) => {
    if (isStaffRole(entry.actorRole)) return <>{nameOf(entry.actorId) || 'Staff'}<small>{roleLabel(entry.actorRole)}</small></>;
    return <><Link to={`/admin/customers/${entry.actorId}`}>Customer</Link><small>Customer account</small></>;
  };
  const target = (entry) => {
    if (!entry.targetType) return '—';
    const link = TARGET_LINKS[entry.targetType];
    return link && entry.targetId ? <Link to={link(entry.targetId)}>Open {entry.targetType}</Link> : entry.targetType;
  };

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><span className="eyebrow">Superadmin only</span><h2>Audit log</h2><p>Every login, status change, document view or download, price change and account change, newest first. Entries can never be edited or deleted.</p></div></div>

      <div className="admin-app-filters">
        <label>Action<select value={action} onChange={event => setParam('action', event.target.value)}><option value="">All actions</option>{Object.entries(AUDIT_ACTIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Staff member<select value={actor} onChange={event => setParam('actor', event.target.value)}><option value="">Everyone</option>{staff.map(user => <option key={user.id} value={user.id}>{user.fullName || user.email}</option>)}</select></label>
        <label>From<input type="date" value={from} max={to || undefined} onChange={event => setParam('from', event.target.value)}/></label>
        <label>To<input type="date" value={to} min={from || undefined} onChange={event => setParam('to', event.target.value)}/></label>
        {anyFilter && <button type="button" className="admin-icon-button" onClick={() => setParams({}, { replace: true })}><X size={14}/> Clear filters</button>}
      </div>

      {error && <div className="application-error" role="alert">{error}</div>}
      {entries === null && <Skeleton label="Loading the audit log…" />}
      {entries?.length === 0 && !error && <div className="admin-empty"><History size={24}/><strong>{anyFilter ? 'Nothing matches these filters' : 'No entries yet'}</strong></div>}
      {entries?.length > 0 && (
        <div className="admin-table-wrap"><table className="admin-table admin-audit-table is-stack is-audit"><thead><tr><th>When</th><th>Who</th><th>Action</th><th>On</th><th>Details</th></tr></thead><tbody>
          {entries.map(entry => (
            <tr key={entry.id}>
              <td><small>{formatDateTime(entry.at)}</small></td>
              <td>{who(entry)}</td>
              <td><strong>{auditActionLabel(entry.action)}</strong></td>
              <td>{target(entry)}</td>
              <td><small>{auditDetailsText(entry.details) || '—'}</small></td>
            </tr>
          ))}
        </tbody></table></div>
      )}
      {hasMore && <button type="button" className="button button-outline admin-show-more" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Loading…' : 'Load older entries'}</button>}
    </section>
  );
}
