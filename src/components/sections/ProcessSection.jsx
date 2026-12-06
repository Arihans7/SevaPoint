import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import useReveal from '../../lib/useReveal';

const STEPS = [
  { title: 'Choose a service', text: 'Tell us which form, document or digital task you need help with.' },
  { title: 'Confirm requirements', text: 'Check eligibility, fees, deadlines and the documents required.' },
  { title: 'Prepare your documents', text: 'Bring the documents we agreed on, or upload them from your account.' },
  { title: 'Get assistance', text: 'We complete the application or service and keep you updated on its status.' },
];

/** The four steps, joined by a line that draws itself the first time it scrolls into view. */
export default function ProcessSection() {
  const stepsRef = useRef(null);
  useReveal(stepsRef, { once: true });

  return (
    <section className="sp-band sp-band--soft" id="process" aria-labelledby="process-title">
      <div className="sp-wrap">
        <div className="sp-head">
          <h2 id="process-title">One step at a time</h2>
          <p className="sp-lead">We keep the process simple and tell you what comes next at every step.</p>
        </div>
        <div className="sp-steps-wrap sp-reveal" ref={stepsRef}>
          <div className="sp-steps-line" aria-hidden="true"><i /></div>
          <ol className="sp-steps">
            {STEPS.map((step, index) => (
              <li className="sp-step" key={step.title}><span className="sp-step-no">{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>
            ))}
          </ol>
        </div>
        <div className="sp-process-cta"><Link className="ui-btn ui-btn--primary" to="/contact#enquiry">Speak with our team</Link><span>Not sure where to start? A short call is often enough.</span></div>
      </div>
    </section>
  );
}
