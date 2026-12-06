import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { useInstallPrompt } from '../lib/pwa';

const DISMISS_KEY = 'sevapoint:install-card-dismissed';
const wasDismissed = () => { try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch { return false; } };

/**
 * "Install the SevaPoint app" on the customer overview. Android/Chrome get an Install button;
 * iPhones get the Share → Add to Home Screen steps. Hidden once installed or dismissed.
 */
export default function InstallAppCard() {
  const { canInstall, isIos, installed, promptInstall } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(wasDismissed);
  if (installed || dismissed || !(canInstall || isIos)) return null;
  const dismiss = () => { try { localStorage.setItem(DISMISS_KEY, '1'); } catch { /* private mode */ } setDismissed(true); };

  return (
    <section className="cust-card pwa-install" aria-labelledby="install-title">
      <img src="/icons/icon-192.png" alt="" width="48" height="48" />
      <div>
        <h3 id="install-title">Install the SevaPoint app</h3>
        {canInstall
          ? <p>Open your applications straight from your home screen, like any other app.</p>
          : <p>On iPhone: tap <Share size={15} aria-label="Share" className="pwa-inline-icon" /> <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</p>}
      </div>
      {canInstall && <button type="button" className="button button-primary" onClick={promptInstall}><Download size={16} /> Install</button>}
      <button type="button" className="pwa-dismiss" onClick={dismiss} aria-label="Hide this"><X size={16} /></button>
    </section>
  );
}
