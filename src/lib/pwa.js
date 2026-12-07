// Customer app (PWA) helpers: service worker registration and updates, the install prompt,
// online/offline state, and a one-time reload when an old lazy chunk is gone after a release.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { isChunkLoadError, reloadOnceForChunkError } from './chunkReload';

// ---------- updates ----------
let registration = null;
let updateReady = false;
const updateListeners = new Set();
const setUpdateReady = () => { updateReady = true; updateListeners.forEach(fn => fn()); };

/**
 * Registers /sw.js (production builds only; call from main.jsx). `onUpdate` runs when a new version
 * is installed and waiting; by default it shows the AppUpdateBanner.
 */
export function registerServiceWorker(onUpdate = setUpdateReady) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      // A worker already waiting from an earlier visit.
      if (registration.waiting && navigator.serviceWorker.controller) onUpdate();
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          // "installed" while a controller exists = an update, not the first install.
          if (worker.state === 'installed' && navigator.serviceWorker.controller) onUpdate();
        });
      });
      // Installed apps stay open for days: look for a new version when the app comes back to the front.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => {});
      });
    } catch (error) {
      console.warn('Service worker not registered.', error);
    }
  });
}

/** Switches to the waiting version and reloads once it has taken over. */
export function applyUpdate() {
  const waiting = registration?.waiting;
  if (!waiting) { window.location.reload(); return; }
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  });
  waiting.postMessage('SKIP_WAITING');
}

/** True once a new version is waiting. */
export function useUpdateAvailable() {
  return useSyncExternalStore(
    (fn) => { updateListeners.add(fn); return () => updateListeners.delete(fn); },
    () => updateReady,
    () => false,
  );
}

// ---------- install ----------
// beforeinstallprompt can fire before React mounts, so it is caught here at module load.
let deferredPrompt = null;
const installListeners = new Set();
const notifyInstall = () => installListeners.forEach(fn => fn());
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); deferredPrompt = event; notifyInstall(); });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; notifyInstall(); });
}
export const isStandalone = () => typeof window !== 'undefined'
  && (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true);

/** { canInstall, isIos, installed, promptInstall } for the "Install the SevaPoint app" card. */
export function useInstallPrompt() {
  const [, force] = useState(0);
  useEffect(() => {
    const fn = () => force(n => n + 1);
    installListeners.add(fn);
    return () => installListeners.delete(fn);
  }, []);
  const installed = isStandalone();
  const isIos = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent) && !installed;
  return {
    canInstall: !!deferredPrompt && !installed,
    isIos,
    installed,
    promptInstall: async () => {
      if (!deferredPrompt) return;
      const event = deferredPrompt;
      deferredPrompt = null;
      await event.prompt();
      await event.userChoice.catch(() => null);
      notifyInstall();
    },
  };
}

// ---------- online ----------
/** False while the device has no network. */
export function useOnline() {
  return useSyncExternalStore(
    (fn) => { window.addEventListener('online', fn); window.addEventListener('offline', fn); return () => { window.removeEventListener('online', fn); window.removeEventListener('offline', fn); }; },
    () => navigator.onLine,
    () => true,
  );
}

// ---------- old chunks after a release ----------
/** Reloads once per session when a lazy chunk from the previous release cannot be loaded. */
export function installChunkErrorReload() {
  const reload = () => {
    let storage;
    try { storage = window.sessionStorage; } catch { return false; }
    return reloadOnceForChunkError(storage, () => window.location.reload());
  };
  window.addEventListener('vite:preloadError', (event) => { if (reload()) event.preventDefault(); });
  window.addEventListener('unhandledrejection', (event) => {
    if (isChunkLoadError(event.reason?.message || event.reason)) reload();
  });
}
