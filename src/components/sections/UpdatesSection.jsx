import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { notices } from '../../data/notices';

const filters = ['All updates', 'Recruitment', 'Banking', 'Examination'];

export default function UpdatesSection() {
  const [noticeFilter, setNoticeFilter] = useState('All updates');
  const filteredNotices = notices.filter(n => noticeFilter === 'All updates' || n.type === noticeFilter);

  return (
    <section className="updates-section section" id="updates">
      <div className="container updates-layout">
        <div className="updates-main">
          <div className="eyebrow">STAY INFORMED</div><h2>Latest jobs &<br/>form updates.</h2>
          <p className="section-intro">A convenient place to keep an eye on recruitment, exams and application notices. Always confirm dates on the official website before applying.</p>
          <div className="filter-row">{filters.map(f => <button key={f} onClick={() => setNoticeFilter(f)} className={noticeFilter === f ? 'filter-chip active' : 'filter-chip'}>{f}</button>)}</div>
          <div className="notice-list">{filteredNotices.map((n, i) => <article className="notice-item" key={n.title}><div className="notice-number">0{i + 1}</div><div className="notice-info"><span>{n.type}</span><h3>{n.title}</h3><p>{n.posts} · Demonstration content</p></div><div className="notice-date"><span>{n.date}</span><small>{n.status}</small></div><Link className="notice-arrow" to="/contact" aria-label={`Ask about ${n.title}`}><ArrowUpRight size={19}/></Link></article>)}</div>
          <div className="notice-disclaimer"><span>!</span> Demo listings only — dates, vacancies and links must be verified from official notifications before publication.</div>
        </div>
        <aside className="updates-aside">
          <div className="aside-art"><div className="calendar-page"><div className="calendar-head"></div><div className="calendar-ring ring-left"></div><div className="calendar-ring ring-right"></div><div className="calendar-grid">{Array.from({ length: 21 }, (_, i) => <i key={i} className={i === 10 ? 'marked' : ''}/>)}</div></div><div className="aside-star">✳</div><div className="aside-orbit"></div></div>
          <div className="aside-content"><div className="eyebrow">NEED A HAND?</div><h3>Not sure where<br/>to begin?</h3><p>Tell us what you’re applying for. We’ll help you understand the next steps and documents to check.</p><Link className="button button-dark" to="/contact">Get application help <ArrowRight size={16}/></Link><div className="aside-small"><ShieldCheck size={15}/> Verify important details with official sources.</div></div>
        </aside>
      </div>
    </section>
  );
}
