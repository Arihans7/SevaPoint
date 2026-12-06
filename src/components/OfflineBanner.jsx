import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnline } from '../lib/pwa';

/** Tells the customer they are offline: new changes cannot be saved or loaded until the network is back. */
export default function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div className="pwa-banner pwa-offline" role="status">
      <WifiOff size={18} aria-hidden="true" />
      <p><strong>You are offline.</strong> You can look around, but new updates and changes need the internet.</p>
    </div>
  );
}
