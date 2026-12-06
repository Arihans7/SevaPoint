import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { applyUpdate, useUpdateAvailable } from '../lib/pwa';

/** "A new version of SevaPoint is ready" with an Update button. Shown only when a new release is waiting. */
export default function AppUpdateBanner() {
  const available = useUpdateAvailable();
  const [busy, setBusy] = useState(false);
  if (!available) return null;
  return (
    <div className="pwa-banner pwa-update" role="status">
      <RefreshCw size={18} aria-hidden="true" />
      <p><strong>Update available.</strong> A new version of SevaPoint is ready.</p>
      <button type="button" className="button button-primary" disabled={busy} onClick={() => { setBusy(true); applyUpdate(); }}>{busy ? 'Updating…' : 'Update'}</button>
    </div>
  );
}
