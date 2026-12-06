import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Search } from 'lucide-react';
import usePageTitle from '../lib/usePageTitle';
import { faqCategories, faqs } from '../data/faqs';

export default function FaqPage() {
  usePageTitle('FAQ', 'Answers to common questions about SevaPoint services, applications, documents, fees and accounts.');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const visible = faqs.filter(item =>
    (category === 'All' || item.category === category)
    && (!needle || `${item.question} ${item.answer}`.toLowerCase().includes(needle))
  );

  return (
    <section className="section info-page">
      <div className="container info-narrow">
        <div className="eyebrow">Help centre</div>
        <h1 className="info-title">Frequently asked questions</h1>
        <p className="info-lead">Quick answers about our services, applications, documents and payments.</p>

        <div className="faq-toolbar">
          <div className="search-box faq-search">
            <Search size={17} />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search questions..." aria-label="Search questions" />
          </div>
          <div className="filter-row" role="group" aria-label="Filter by topic">
            {['All', ...faqCategories].map(name => (
              <button key={name} type="button" className={category === name ? 'filter-chip active' : 'filter-chip'} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>
            ))}
          </div>
        </div>

        <div className="faq-list">
          {visible.map(item => (
            <details className="faq-item" key={item.question}>
              <summary><span>{item.question}</span><ChevronDown size={18} aria-hidden="true" /></summary>
              <p>{item.answer}</p>
            </details>
          ))}
          {!visible.length && <div className="empty-state">No questions match your search. Try another word or ask us directly.</div>}
        </div>

        <div className="info-cta">
          <div><strong>Still have a question?</strong><span>Send us an enquiry or visit the centre.</span></div>
          <Link className="button button-primary" to="/contact#enquiry">Ask the centre <ArrowRight size={16}/></Link>
        </div>
      </div>
    </section>
  );
}
