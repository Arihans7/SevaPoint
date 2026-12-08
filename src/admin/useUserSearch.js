import { useEffect, useState } from 'react';
import { searchUsers } from '../services/userService';
import { searchKeyFor } from '../lib/searchKeys';
import { friendlyError } from '../services/helpers';

const WAIT_MS = 400;

/**
 * Searches accounts on Firestore once staff stop typing (one query per pause, not per key press).
 * Returns { results, searching, error, active }: `active` is false while the text is too short to search;
 * `results` is null until the first answer for the current text arrives.
 */
export default function useUserSearch(text, { role } = {}) {
  const active = Boolean(searchKeyFor(text));
  const [state, setState] = useState({ text: '', results: null, error: '' });

  useEffect(() => {
    if (!active) return undefined;
    let live = true;
    const timer = setTimeout(() => {
      searchUsers(text, { role })
        .then(results => live && setState({ text, results, error: '' }))
        .catch(err => live && setState({ text, results: [], error: friendlyError(err) }));
    }, WAIT_MS);
    return () => { live = false; clearTimeout(timer); };
  }, [text, role, active]);

  const current = active && state.text === text;
  return { active, searching: active && !current, results: current ? state.results : null, error: current ? state.error : '' };
}
