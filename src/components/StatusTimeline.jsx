import React, { useEffect, useState } from 'react';
import { listStatusHistory } from '../services/applicationService';
import { formatDateTime, friendlyError } from '../services/helpers';
import Skeleton from './Skeleton';

/**
 * Status history of one application, oldest first.
 * viewer="customer" shows "You" or "SevaPoint team"; viewer="admin" shows who (customer or staff) made each change.
 * `refreshKey` reloads the list (pass the application's status so a new change appears).
 */
export default function StatusTimeline({ applicationId, viewer = 'customer', refreshKey }) {
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    listStatusHistory(applicationId)
      .then(list => { if (active) setEntries(list); })
      .catch(err => { if (active) { setEntries([]); setError(friendlyError(err)); } });
    return () => { active = false; };
  }, [applicationId, refreshKey]);

  if (entries === null) return <Skeleton label="Loading history…" />;
  if (error) return <p className="status-timeline-empty">{error}</p>;
  if (!entries.length) return <p className="status-timeline-empty">No status changes yet.</p>;

  const who = (entry) => {
    if (entry.changedByRole === 'admin') return viewer === 'admin' ? 'Staff' : 'SevaPoint team';
    return viewer === 'admin' ? 'Customer' : 'You';
  };

  return (
    <ol className="status-timeline">
      {entries.map((entry, index) => (
        <li key={entry.id} className={index === entries.length - 1 ? 'is-latest' : ''}>
          <span className="status-timeline-dot" aria-hidden="true" />
          <div>
            <strong>{entry.to}</strong>
            <small>{formatDateTime(entry.at)} · {who(entry)}</small>
            {entry.reason && entry.to !== 'Submitted' && <p>{entry.reason}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
