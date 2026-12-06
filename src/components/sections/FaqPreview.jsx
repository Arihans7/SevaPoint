import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { faqs } from '../../data/faqs';

/** Home: the first four questions from /faq. */
export default function FaqPreview() {
  return (
    <section className="sp-band" id="faq" aria-labelledby="faq-title">
      <div className="sp-wrap sp-faq">
        <div>
          <h2 id="faq-title">Questions people ask</h2>
          <p className="sp-lead">Something else on your mind? Send an enquiry and we will reply by call or WhatsApp.</p>
          <Link className="sp-head-link" to="/faq">See all questions <ArrowRight size={16} /></Link>
        </div>
        <div className="sp-faq-list">
          {faqs.slice(0, 4).map(item => (
            <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}
