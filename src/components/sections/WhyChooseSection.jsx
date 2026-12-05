import React from 'react';
import { BadgeIndianRupee, FileSearch, LockKeyhole, MapPinned } from 'lucide-react';

// Only statements about how the website/service works; business claims (years, customers served) need client approval.
const reasons = [
  { icon: BadgeIndianRupee, title: 'Charges shown upfront', text: 'Our service charge and the government fee are shown separately for each service, before you apply.' },
  { icon: FileSearch, title: 'Track your application', text: 'Get a reference number and follow the status of your request from your account.' },
  { icon: LockKeyhole, title: 'Your documents stay private', text: 'Only you and authorised centre staff can see the documents you upload.' },
  { icon: MapPinned, title: 'Local help, in person', text: 'Prefer to talk it through? Visit the centre and we will guide you step by step.' },
];

export default function WhyChooseSection() {
  return (
    <section className="section why-section" id="why-us">
      <div className="container">
        <div className="eyebrow">WHY SEVAPOINT</div>
        <h2>Clear help, from the first step.</h2>
        <div className="why-grid">
          {reasons.map(({ icon: Icon, title, text }) => (
            <article key={title}><span className="why-icon"><Icon size={20} /></span><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </div>
    </section>
  );
}
