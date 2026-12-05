import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ExternalLink, ShieldCheck } from 'lucide-react';
import useNotices, { formatDay } from '../../lib/useNotices';

/** Jobs & forms notices from Firestore. `limit` shows only the first few (home page). */
export default function UpdatesSection({ limit }) {
  const { notices, loading, error } = useNotices();
  const [noticeFilter, setNoticeFilter] = useState('All updates');
  const categories = ['All updates', ...new Set(notices.map(n => n.category).filter(Boolean))];
  const filtered = notices.filter(n => noticeFilter === 'All updates' || n.category === noticeFilter);
  const shown = limit ? filtered.slice(0, limit) : filtered;

  return (
    <section className="updates-section section" id="updates">
      <div className="container updates-layout">
        <div className="updates-main">
          <div className="eyebrow">STAY INFORMED</div><h2>Latest jobs &<br/>form updates.</h2>
          <p className="section-intro">A convenient place to keep an eye on recruitment, exams and application notices. Always confirm dates on the official website before applying.</p>
          {categories.length > 2 && <div className="filter-row">{categories.map(f => <button type="button" key={f} onClick={() => setNoticeFilter(f)} className={noticeFilter === f ? 'filter-chip active' : 'filter-chip'}>{f}</button>)}</div>}
          {loading && <p className="notice-empty">Loading notices…</p>}
          {!loading && !shown.length && <p className="notice-empty">{error ? 'Notices could not be loaded right now. Please try again later.' : 'There are no active notices right now. Check back soon, or ask us about a form.'}</p>}
          {shown.length > 0 && (
            <div className="notice-list">{shown.map((n, i) => (
              <article className="notice-item" key={n.id}>
                <div className="notice-number">{String(i + 1).padStart(2, '0')}</div>
                <div className="notice-info"><span>{n.category}</span><h3>{n.title}</h3>{n.summary && <p>{n.summary}</p>}</div>
                <div className="notice-date">{n.lastDate ? <><span>{formatDay(n.lastDate)}</span><small>Last date</small></> : <small>Ongoing</small>}</div>
                {n.link
                  ? <a className="notice-arrow" href={n.link} target="_blank" rel="noopener noreferrer" aria-label={`Official notice: ${n.title}`}><ExternalLink size={16}/></a>
                  : <Link className="notice-arrow" to="/contact#enquiry" aria-label={`Ask about ${n.title}`}><ArrowUpRight size={19}/></Link>}
              </article>
            ))}</div>
          )}
          {limit && filtered.length > limit && <Link className="text-link notice-more" to="/notices">See all {filtered.length} notices <ArrowRight size={15}/></Link>}
          <div className="notice-disclaimer"><span>!</span> Dates and vacancies are summarised for convenience. Always verify them in the official notification before applying.</div>
        </div>
        <aside className="updates-aside">
          <div className="aside-art"><div className="calendar-page"><div className="calendar-head"></div><div className="calendar-ring ring-left"></div><div className="calendar-ring ring-right"></div><div className="calendar-grid">{Array.from({ length: 21 }, (_, i) => <i key={i} className={i === 10 ? 'marked' : ''}/>)}</div></div><div className="aside-star">✳</div><div className="aside-orbit"></div></div>
          <div className="aside-content"><div className="eyebrow">NEED A HAND?</div><h3>Not sure where<br/>to begin?</h3><p>Tell us what you’re applying for. We’ll help you understand the next steps and documents to check.</p><Link className="button button-dark" to="/contact">Get application help <ArrowRight size={16}/></Link><div className="aside-small"><ShieldCheck size={15}/> Verify important details with official sources.</div></div>
        </aside>
      </div>
    </section>
  );
}
