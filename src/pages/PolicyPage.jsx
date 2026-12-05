import React from 'react';
import { NavLink } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import usePageTitle from '../lib/usePageTitle';
import WithPlaceholders from '../components/Placeholder';
import { policies, policyOrder } from '../data/policies';

/** Renders one of the policy documents in src/data/policies.js. `policyKey` is also its URL path. */
export default function PolicyPage({ policyKey }) {
  const policy = policies[policyKey];
  usePageTitle(policy.title, policy.summary);

  return (
    <section className="section info-page">
      <div className="container info-narrow">
        <div className="eyebrow">POLICIES</div>
        <h1 className="info-title">{policy.title}</h1>
        <p className="info-lead">{policy.summary}</p>
        <p className="policy-updated">Last updated: <WithPlaceholders text={policy.lastUpdated} /></p>

        <div className="policy-draft-note" role="note">
          <ShieldCheck size={18}/>
          <p><strong>Draft for review.</strong> This policy has not yet been approved by SevaPoint. Highlighted <mark className="placeholder-mark">[items]</mark> must be confirmed before launch.</p>
        </div>

        <nav className="policy-tabs" aria-label="Policies">
          {policyOrder.map(key => <NavLink key={key} to={`/${key}`}>{policies[key].title}</NavLink>)}
        </nav>

        <article className="policy-body">
          {policy.sections.map((section, index) => (
            <section key={section.heading}>
              <h2>{index + 1}. {section.heading}</h2>
              {section.paragraphs?.map(text => <p key={text}><WithPlaceholders text={text} /></p>)}
              {section.bullets && <ul>{section.bullets.map(text => <li key={text}><WithPlaceholders text={text} /></li>)}</ul>}
              {section.after?.map(text => <p key={text}><WithPlaceholders text={text} /></p>)}
            </section>
          ))}
        </article>
      </div>
    </section>
  );
}
