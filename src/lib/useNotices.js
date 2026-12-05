import { useEffect, useState } from 'react';
import { watchPublicNotices } from '../services/noticeService';

/** Live public notices: { notices, loading, error }. */
export default function useNotices() {
  const [state, setState] = useState({ notices: [], loading: true, error: false });
  useEffect(() => watchPublicNotices(
    notices => setState({ notices, loading: false, error: false }),
    error => { console.warn('Notices could not be loaded', error); setState({ notices: [], loading: false, error: true }); },
  ), []);
  return state;
}

/** '2027-01-12' → '12 Jan 2027' */
export const formatDay = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};
