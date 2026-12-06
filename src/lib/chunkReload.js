// After a new release, an open tab may ask for an old /assets chunk that no longer exists.
// Reloading picks up the new files. Only once per session, so a truly broken release cannot loop.

const FLAG = 'sevapoint:chunk-reload';

/** True for the "could not load a lazy chunk" errors of Chrome, Safari and Firefox. */
export function isChunkLoadError(message) {
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(String(message || ''));
}

/** Reloads (via `reload`) if this session has not already done so. Returns whether it reloaded. */
export function reloadOnceForChunkError(storage, reload) {
  try {
    if (storage.getItem(FLAG)) return false;
    storage.setItem(FLAG, '1');
  } catch {
    return false;
  }
  reload();
  return true;
}
