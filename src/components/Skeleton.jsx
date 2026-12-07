import React from 'react';

/**
 * Grey placeholder bars while something loads, so the page keeps its shape.
 * `label` is read by screen readers; `page` makes it fill the page area.
 */
export default function Skeleton({ label = 'Loading…', lines = 3, page = false }) {
  return (
    <div className={page ? 'skeleton is-page' : 'skeleton'} role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      {Array.from({ length: lines }, (_, i) => <span key={i} className="skeleton-bar" aria-hidden="true" style={{ width: `${[92, 76, 84, 60, 70][i % 5]}%` }} />)}
    </div>
  );
}
