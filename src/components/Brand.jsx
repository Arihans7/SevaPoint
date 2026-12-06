import React from 'react';
import { Link } from 'react-router-dom';

/** The centre's rubber stamp, used as the logo mark. */
export function StampIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 3h6l-1 7h-4z" /><path d="M5 14a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3H5z" /><path d="M4 21h16" />
    </svg>
  );
}

/** SevaPoint logo + wordmark. `subtitle` is the small line under the name. */
export default function Brand({ to = '/', subtitle = 'Digital Service Centre', className = '', onClick }) {
  return (
    <Link className={`sp-brand ${className}`.trim()} to={to} aria-label="SevaPoint home" onClick={onClick}>
      <span className="sp-brand-mark"><StampIcon /></span>
      <span className="sp-brand-name">SevaPoint<small>{subtitle}</small></span>
    </Link>
  );
}
