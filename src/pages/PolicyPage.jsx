import React from 'react';
import { NavLink } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import usePageTitle from '../lib/usePageTitle';
import usePolicySettings from '../lib/usePolicySettings';
import { useApp } from '../context/AppContext';
import WithPlaceholders from '../components/Placeholder';
import { POLICY_FIELDS, policies, policyOrder } from '../data/policies';
import { resolvePolicyValues } from '../services/settingsService';
import { formatDay } from '../lib/useNotices';

/** Replaces {{field}} with its value, or with a highlighted [label] while it is not filled in. */
const fill = (text, values) => String(text).replace(/\{\{(\w+)\}\}/g, (_, key) => {
  const value = values[key];
  if (!value) return `[${POLICY_FIELDS[key]?.label || key}]`;
  return POLICY_FIELDS[key]?.type === 'date' ? formatDay(value) : value;
});

/** Renders one of the policy documents in src/data/policies.js. `policyKey` is also its URL path. */
export default function PolicyPage({ policyKey }) {
  const policy = policies[policyKey];
  usePageTitle(policy.title, policy.summary);
  const { business } = useApp();
  const settings = usePolicySettings();
  const values = resolvePolicyValues(settings.values, business);
  const missing = Object.keys(POLICY_FIELDS).filter(key => !values[key]);
  const isDraft = !settings.approved || missing.length > 0;
  const Text = ({ text }) => <WithPlaceholders text={fill(text, values)} />;

  return (
    <section className="section info-page">
      <div className="container info-narrow">
        <div className="eyebrow">Policies</div>
        <h1 className="info-title">{policy.title}</h1>
        <p className="info-lead">{policy.summary}</p>
        <p className="policy-updated">Last updated: <Text text={policy.lastUpdated} /></p>

        {!settings.loading && isDraft && (
          <div className="policy-draft-note" role="note">
            <ShieldCheck size={18}/>
            <p><strong>Draft for review.</strong> This policy has not yet been approved by SevaPoint. Highlighted <mark className="placeholder-mark">[items]</mark> must be confirmed before launch.</p>
          </div>
        )}

        <nav className="policy-tabs" aria-label="Policies">
          {policyOrder.map(key => <NavLink key={key} to={`/${key}`}>{policies[key].title}</NavLink>)}
        </nav>

        <article className="policy-body">
          {policy.sections.map((section, index) => (
            <section key={section.heading}>
              <h2>{index + 1}. {section.heading}</h2>
              {section.paragraphs?.map(text => <p key={text}><Text text={text} /></p>)}
              {section.bullets && <ul>{section.bullets.map(text => <li key={text}><Text text={text} /></li>)}</ul>}
              {section.after?.map(text => <p key={text}><Text text={text} /></p>)}
            </section>
          ))}
        </article>
      </div>
    </section>
  );
}
