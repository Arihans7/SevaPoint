import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import useNotices, { formatDay } from '../../lib/useNotices';

/** '2027-01-12' → { day: '12', rest: 'Jan 2027' } for the date block. */
const dateParts = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return { day: String(d), rest: date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) };
};

/** Jobs & forms notices from Firestore. `limit` shows only the first few (home page); without it this is the /notices page. */
export default function UpdatesSection({ limit }) {
  const { notices, loading, error } = useNotices();
  const [noticeFilter, setNoticeFilter] = useState('All');
  const categories = ['All', ...new Set(notices.map(n => n.category).filter(Boolean))];
  const filtered = notices.filter(n => noticeFilter === 'All' || n.category === noticeFilter);
  const shown = limit ? filtered.slice(0, limit) : filtered;
  const Title = limit ? 'h2' : 'h1';

  return (
    <section className="sp-band" id="updates" aria-labelledby="updates-title">
      <div className="sp-wrap sp-notices-grid">
        <div>
          <div className="sp-head sp-head--single">
            <Title id="updates-title">Jobs &amp; Forms</Title>
            <p className="sp-lead">Recruitment, exam and scheme forms with their last dates. We help you fill them correctly and on time.</p>
          </div>
          {categories.length > 2 && (
            <div className="sp-chips" role="group" aria-label="Filter notices">
              {categories.map(f => <button type="button" key={f} onClick={() => setNoticeFilter(f)} className="sp-chip" aria-pressed={noticeFilter === f}>{f}</button>)}
            </div>
          )}
          {loading && <p className="sp-muted-line">Loading notices…</p>}
          {!loading && !shown.length && <p className="sp-muted-line">{error ? 'Notices could not be loaded right now. Please try again later.' : 'There are no active notices right now. Check back soon, or ask us about a form.'}</p>}
          {shown.length > 0 && (
            <ul className="sp-notice-list">{shown.map(n => {
              const parts = n.lastDate ? dateParts(n.lastDate) : null;
              return (
                <li className="sp-notice" key={n.id}>
                  <div className="sp-notice-date">{parts ? <><b>{parts.day}</b><span>{parts.rest}</span></> : <span>Open</span>}</div>
                  <div className="sp-notice-body">
                    <h3>{n.title}</h3>
                    {n.summary && <p>{n.summary}</p>}
                    <p className="sp-notice-last">{n.lastDate ? `Last date ${formatDay(n.lastDate)}` : 'No last date given'}</p>
                  </div>
                  <div className="sp-notice-end">
                    {n.category && <span className="sp-tag">{n.category}</span>}
                    {n.link
                      ? <a className="sp-notice-link" href={n.link} target="_blank" rel="noopener noreferrer" aria-label={`Official notice: ${n.title}`}>Official notice <ExternalLink size={15} /></a>
                      : <Link className="sp-notice-link" to="/contact#enquiry" aria-label={`Ask about ${n.title}`}>Ask about it <ArrowRight size={15} /></Link>}
                  </div>
                </li>
              );
            })}</ul>
          )}
          {limit && filtered.length > limit && <Link className="sp-head-link" to="/notices">See all {filtered.length} notices <ArrowRight size={16} /></Link>}
          <p className="sp-small-note">Dates are summarised for convenience. Always check every notice against the official website before applying.</p>
        </div>
        <aside className="sp-notice-aside" aria-label="Help with a form">
          <h3>Found a form but not sure how to fill it?</h3>
          <p>Bring the notice or its link. We check eligibility, fees and the last date with you, then fill and submit the form.</p>
          <ul><li>Photo and signature in the right size</li><li>Fee payment and receipt</li><li>Admit card download later</li></ul>
          <Link className="ui-btn sp-btn-on-dark" to="/contact#enquiry">Ask about a form</Link>
        </aside>
      </div>
    </section>
  );
}
