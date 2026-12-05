import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, MessageCircle, ScanLine } from 'lucide-react';

export default function ProcessSection() {
  const sectionRef = useRef(null);

  // Reveal animation the first time the steps scroll into view.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    if (!('IntersectionObserver' in window)) { section.classList.add('is-visible'); return undefined; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { section.classList.add('is-visible'); observer.unobserve(section); }
      });
    }, { threshold: 0.18 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section process-section" id="process" ref={sectionRef}>
      <div className="container process-layout">
        <div className="process-intro"><div className="eyebrow">A SIMPLE PROCESS</div><h2>One step at<br/>a time.</h2><p>We make the process feel more manageable by helping you understand what comes next.</p><Link className="text-link" to="/contact">Speak with our team <ArrowRight size={16}/></Link></div>
        <div className="process-steps">
          <article className="process-step"><span>01</span><div><h3>Choose a service</h3><p>Tell us which form, document or digital task you need help with.</p></div><FileText size={21}/></article>
          <article className="process-step"><span>02</span><div><h3>Confirm requirements</h3><p>Check eligibility, fees, deadlines and the documents required.</p></div><MessageCircle size={21}/></article>
          <article className="process-step"><span>03</span><div><h3>Prepare your documents</h3><p>Bring the relevant documents using the process agreed with the centre.</p></div><ScanLine size={21}/></article>
          <article className="process-step"><span>04</span><div><h3>Get assistance</h3><p>Receive support with the agreed application or digital service.</p></div><CheckCircle2 size={21}/></article>
        </div>
      </div>
    </section>
  );
}
