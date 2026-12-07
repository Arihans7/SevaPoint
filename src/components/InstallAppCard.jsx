import React, { useEffect, useRef, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { useInstallPrompt } from '../lib/pwa';

const DISMISS_KEY = 'sevapoint:install-card-dismissed';
const wasDismissed = () => { try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch { return false; } };

/**
 * "Install the SevaPoint app" popup on the customer dashboard. Android/Chrome get an Install button;
 * iPhones get the Share → Add to Home Screen steps. Closing it (×, "Not now", Esc or outside) hides it for good.
 */
export default function InstallAppCard() {
  const { canInstall, isIos, installed, promptInstall } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(wasDismissed);
  const dialogRef = useRef(null);
  const show = !installed && !dismissed && (canInstall || isIos);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!show || !dialog) return undefined;
    const timer = setTimeout(() => { if (!dialog.open) dialog.showModal?.(); }, 800);
    return () => clearTimeout(timer);
  }, [show]);

  if (!show) return null;
  const dismiss = () => { try { localStorage.setItem(DISMISS_KEY, '1'); } catch { /* private mode */ } dialogRef.current?.close(); setDismissed(true); };
  const install = async () => { await promptInstall(); dismiss(); };

  return (
    <dialog ref={dialogRef} className="pwa-install-dialog" aria-labelledby="install-title"
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="pwa-install-box">
        <button type="button" className="pwa-dismiss" onClick={dismiss} aria-label="Close"><X size={18} /></button>
        <img src="/icons/icon-192.png" alt="" width="64" height="64" />
        <h3 id="install-title">Install the SevaPoint app</h3>
        {canInstall
          ? <p>Open your applications straight from your home screen, like any other app.</p>
          : <p>On iPhone: tap <Share size={15} aria-label="Share" className="pwa-inline-icon" /> <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</p>}
        <div className="pwa-install-actions">
          <button type="button" className="button button-outline" onClick={dismiss}>Not now</button>
          {canInstall && <button type="button" className="button button-primary" onClick={install}><Download size={16} /> Install</button>}
        </div>
      </div>
    </dialog>
  );
}
