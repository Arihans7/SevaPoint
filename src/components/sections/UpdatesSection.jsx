import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import useNotices, { formatDay } from '../../lib/useNotices';
import { isNewNotice, newestFirst } from '../../lib/noticeNew';
import Skeleton from '../Skeleton';
import { safeExternalUrl } from '../../lib/safeUrl';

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
  const shown = limit ? newestFirst(filtered) : filtered;
  const Title = limit ? 'h2' : 'h1';

  return (
    <section className="sp-band" id="updates" aria-labelledby="updates-title">
      <div className="sp-wrap sp-notices-grid">
        <div className="sp-notices-top">
          <div className="sp-head sp-head--single">
            <Title id="updates-title">Jobs &amp; Forms</Title>
            <p className="sp-lead">Recruitment, exam and scheme forms with their last dates. We help you fill them correctly and on time.</p>
          </div>
          {categories.length > 2 && (
            <div className="sp-chips" role="group" aria-label="Filter notices">
              {categories.map(f => <button type="button" key={f} onClick={() => setNoticeFilter(f)} className="sp-chip" aria-pressed={noticeFilter === f}>{f}</button>)}
            </div>
          )}
        </div>
        <div>
          {loading && <Skeleton label="Loading notices…" />}
          {!loading && !shown.length && <p className="sp-muted-line">{error ? 'Notices could not be loaded right now. Please try again later.' : 'There are no active notices right now. Check back soon, or ask us about a form.'}</p>}
          {shown.length > 0 && (
            limit
              ? <NoticeTicker notices={shown} />
              : <ul className="sp-notice-list">{shown.map(n => <NoticeRow key={n.id} n={n} />)}</ul>
          )}
          {limit && <Link className="sp-head-link" to="/notices">See all notices <ArrowRight size={16} /></Link>}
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

/** One notice: date block, title, summary, last date, category and link. New ones get a "New" tag. */
function NoticeRow({ n, hidden = false }) {
  const parts = n.lastDate ? dateParts(n.lastDate) : null;
  return (
    <li className={`sp-notice${isNewNotice(n) ? ' is-new' : ''}${parts ? '' : ' no-date'}`}>
      {parts && <div className="sp-notice-date"><b>{parts.day}</b><span>{parts.rest}</span></div>}
      <div className="sp-notice-body">
        <h3>{isNewNotice(n) && <span className="sp-new">New</span>}{n.title}</h3>
        {n.summary && <p>{n.summary}</p>}
        <p className="sp-notice-last">{n.lastDate ? `Last date ${formatDay(n.lastDate)}` : 'No last date given'}</p>
      </div>
      <div className="sp-notice-end">
          {safeExternalUrl(n.link)
          ? <a className="sp-notice-link" href={safeExternalUrl(n.link)} tabIndex={hidden ? -1 : undefined} target="_blank" rel="noopener noreferrer">Official notice<span className="sr-only">: {n.title}</span> <ExternalLink size={15} aria-hidden="true" /></a>
          : <Link className="sp-notice-link" to="/contact#enquiry" tabIndex={hidden ? -1 : undefined}>Ask about it<span className="sr-only">: {n.title}</span> <ArrowRight size={15} aria-hidden="true" /></Link>}
      </div>
    </li>
  );
}

/**
 * Home page panel: notices drift upward in a loop (second copy makes it seamless).
 * Pauses on hover or keyboard focus; still and scrollable by hand when motion is reduced or the list fits.
 */
function NoticeTicker({ notices }) {
  const boxRef = useRef(null);
  const listRef = useRef(null);
  const paused = useRef(false);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const box = boxRef.current, list = listRef.current;
    if (!box || !list) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const fits = list.offsetHeight <= box.clientHeight;
    setMoving(!reduce && !fits);
    if (reduce || fits) return undefined;
    let frame, last = performance.now(), pos = box.scrollTop;
    const step = (time) => {
      const dt = Math.min(time - last, 100); last = time;
      if (!paused.current) {
        pos += dt * 0.03; // about 30px a second
        if (pos >= list.offsetHeight) pos -= list.offsetHeight;
        box.scrollTop = pos;
      } else pos = box.scrollTop;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [notices]);

  const pause = (value) => () => { paused.current = value; };
  return (
    <div className={moving ? 'sp-ticker is-moving' : 'sp-ticker'} ref={boxRef} tabIndex={moving ? -1 : 0} aria-label="Latest notices"
      onMouseEnter={pause(true)} onMouseLeave={pause(false)} onFocus={pause(true)} onBlur={pause(false)} onTouchStart={pause(true)} onTouchEnd={pause(false)}>
      <ul className="sp-notice-list" ref={listRef}>{notices.map(n => <NoticeRow key={n.id} n={n} />)}</ul>
      {moving && <ul className="sp-notice-list" aria-hidden="true">{notices.map(n => <NoticeRow key={n.id} n={n} hidden />)}</ul>}
    </div>
  );
}
