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
    <section className="sp-band sp-band--white" id="why-us" aria-labelledby="why-title">
      <div className="sp-wrap sp-why">
        <div>
          <h2 id="why-title">Clear help, from the first step</h2>
          <p className="sp-lead">SevaPoint is a private service centre. We help you apply correctly; the government department makes the decision.</p>
        </div>
        <div className="sp-why-list">
          {reasons.map(({ icon: Icon, title, text }) => (
            <article className="sp-why-item" key={title}><Icon size={26} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </div>
    </section>
  );
}
