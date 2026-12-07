import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Eye, EyeOff, Megaphone, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { deleteNotice, NOTICE_CATEGORIES, noticeState, saveNotice, setNoticeVisible, todayISO, watchAllNotices } from '../services/noticeService';
import { friendlyError } from '../services/helpers';
import { formatDay } from '../lib/useNotices';
import Skeleton from '../components/Skeleton';
import { safeExternalUrl } from '../lib/safeUrl';

const EMPTY = { title: '', category: NOTICE_CATEGORIES[0], summary: '', link: '', lastDate: '', startDate: '', endDate: '', isVisible: true, order: 0 };
const stateClass = { Live: 'admin-open-tag', Scheduled: 'admin-popular-tag', Expired: 'admin-closed-tag', Hidden: 'admin-hidden-tag' };

/** /admin/notices — add, edit, schedule and hide jobs & forms notices. */
export default function AdminNotices() {
  const { currentUser } = useApp();
  const { setAdminMessage } = useOutletContext();
  const [notices, setNotices] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, notice = edit
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => watchAllNotices(setNotices, error => { setNotices([]); setLoadError(friendlyError(error)); }), []);

  const save = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = {
      title: String(data.get('title') || '').trim(),
      category: String(data.get('category') || 'Other'),
      summary: String(data.get('summary') || '').trim(),
      link: String(data.get('link') || '').trim(),
      lastDate: String(data.get('lastDate') || ''),
      startDate: String(data.get('startDate') || ''),
      endDate: String(data.get('endDate') || ''),
      isVisible: data.get('isVisible') === 'on',
      order: Number.parseInt(String(data.get('order') || '0'), 10) || 0,
    };
    if (!values.title) { setFormError('Title is required.'); return; }
    if (values.link && !/^https?:\/\/\S+$/i.test(values.link)) { setFormError('The official link must start with http:// or https://'); return; }
    if (values.startDate && values.endDate && values.endDate < values.startDate) { setFormError('"Hide after" date cannot be before the "Show from" date.'); return; }
    if (values.link && !safeExternalUrl(values.link)) { setFormError('The official link must be a full web address starting with https:// (or http://).'); return; }
    setFormError('');
    setBusy(true);
    try {
      await saveNotice(editing?.id, values, currentUser);
      setAdminMessage(`Notice "${values.title}" has been ${editing?.id ? 'updated' : 'added'}.`);
      setEditing(null);
    } catch (error) {
      setFormError(friendlyError(error));
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (notice) => {
    setBusy(true);
    try {
      await setNoticeVisible(notice.id, notice.isVisible === false, currentUser);
      setAdminMessage(`"${notice.title}" is now ${notice.isVisible === false ? 'visible' : 'hidden'}.`);
    } catch (error) {
      setAdminMessage(friendlyError(error));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (notice) => {
    if (!window.confirm(`Delete "${notice.title}"? This cannot be undone. To keep it for later, use Hide instead.`)) return;
    setBusy(true);
    try {
      await deleteNotice(notice.id, currentUser);
      if (editing?.id === notice.id) setEditing(null);
      setAdminMessage(`"${notice.title}" has been deleted.`);
    } catch (error) {
      setAdminMessage(friendlyError(error));
    } finally {
      setBusy(false);
    }
  };

  const today = todayISO();
  const form = editing && { ...EMPTY, ...editing };

  return (
    <>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><span className="eyebrow">Jobs & Forms</span><h2>Notices</h2><p>Notices appear on the home page and on /notices between their “show from” and “hide after” dates. Notices are never deleted; hide them instead.</p></div>
          {!editing && <button type="button" className="button button-primary" onClick={() => { setFormError(''); setEditing({}); }}><Plus size={15}/> Add notice</button>}
        </div>

        {form && (
          <form className="admin-edit-form admin-notice-form" onSubmit={save} key={editing.id || 'new'}>
            <fieldset disabled={busy}>
              <legend>{editing.id ? 'Edit notice' : 'New notice'}</legend>
              <div className="admin-edit-grid">
                <label className="admin-edit-full">Title<input name="title" defaultValue={form.title} required maxLength="120" placeholder="e.g. SSC CHSL Recruitment 2026"/></label>
                <label>Category<select name="category" defaultValue={form.category}>{NOTICE_CATEGORIES.map(item => <option key={item}>{item}</option>)}</select></label>
                <label>Last date to apply<input name="lastDate" type="date" defaultValue={form.lastDate}/></label>
                <label className="admin-edit-full">Short summary<input name="summary" defaultValue={form.summary} maxLength="200" placeholder="e.g. 3,712 posts · 12th pass · Online application"/></label>
                <label className="admin-edit-full">Official notice link<input name="link" type="url" defaultValue={form.link} placeholder="https://… (official website or PDF)"/><small>Always link to the official source.</small></label>
                <label>Show from<input name="startDate" type="date" defaultValue={form.startDate}/><small>Empty = show now.</small></label>
                <label>Hide after<input name="endDate" type="date" defaultValue={form.endDate}/><small>Empty = keep showing. Usually the last date.</small></label>
              </div>
              <div className="admin-edit-checks">
                <label><input type="checkbox" name="isVisible" defaultChecked={form.isVisible !== false}/> Visible</label>
                <label className="admin-edit-order">Display order<input name="order" type="number" step="1" defaultValue={form.order ?? 0}/></label>
              </div>
            </fieldset>
            {formError && <div className="application-error" role="alert">{formError}</div>}
            <div className="admin-edit-actions">
              <button className="button button-primary" type="submit" disabled={busy}><Save size={15}/> {busy ? 'Saving…' : 'Save notice'}</button>
              <button className="button button-outline" type="button" onClick={() => setEditing(null)} disabled={busy}><X size={15}/> Cancel</button>
            </div>
          </form>
        )}
      </section>

      <section className="admin-panel">
        {loadError && <div className="application-error" role="alert">{loadError}</div>}
        {notices === null && <Skeleton label="Loading notices…" />}
        {notices?.length === 0 && !loadError && <div className="admin-empty"><Megaphone size={24}/><strong>No notices yet</strong><p>Add a recruitment, exam or scholarship notice to show it on the website.</p></div>}
        {notices?.length > 0 && (
          <div className="admin-table-wrap"><table className="admin-table admin-notice-table is-stack is-notices"><thead><tr><th>Notice</th><th>Last date</th><th>Shown</th><th>Status</th><th></th></tr></thead><tbody>
            {notices.map(notice => {
              const state = noticeState(notice, today);
              return (
                <tr key={notice.id} className={state === 'Live' ? '' : 'is-hidden'}>
                  <td><strong>{notice.title}</strong><small>{notice.category}{notice.link ? ' · has official link' : ''}</small></td>
                  <td>{notice.lastDate ? formatDay(notice.lastDate) : '—'}</td>
                  <td><small>{notice.startDate ? formatDay(notice.startDate) : 'Now'} → {notice.endDate ? formatDay(notice.endDate) : 'No end'}</small></td>
                  <td><span className={stateClass[state]}>{state}</span></td>
                  <td className="admin-row-actions">
                    <button type="button" className="admin-icon-button" disabled={busy} onClick={() => { setFormError(''); setEditing(notice); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label={`Edit ${notice.title}`}><Pencil size={14}/> Edit</button>
                    <button type="button" className="admin-icon-button" disabled={busy} onClick={() => toggle(notice)} aria-label={`${notice.isVisible === false ? 'Show' : 'Hide'} ${notice.title}`}>{notice.isVisible === false ? <><Eye size={14}/> Show</> : <><EyeOff size={14}/> Hide</>}</button>
                    <button type="button" className="admin-icon-button is-danger" disabled={busy} onClick={() => remove(notice)} aria-label={`Delete ${notice.title}`}><Trash2 size={14}/> Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody></table></div>
        )}
      </section>
    </>
  );
}
