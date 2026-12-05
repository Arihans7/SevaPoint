import { useEffect, useState } from 'react';
import { watchPolicySettings } from '../services/settingsService';

/** Live policy details: { values, approved, updatedAt, loading }. */
export default function usePolicySettings() {
  const [state, setState] = useState({ values: {}, approved: false, updatedAt: null, loading: true });
  useEffect(() => watchPolicySettings(
    settings => setState({ ...settings, loading: false }),
    error => { console.warn('Policy details could not be loaded', error); setState(current => ({ ...current, loading: false })); },
  ), []);
  return state;
}
