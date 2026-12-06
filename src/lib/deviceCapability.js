// Decides whether the home hero may load the 3D scene (three.js, ~150 KB gzip).
// Phones on data saver, people who asked for less motion, low-memory or few-core devices and
// browsers without WebGL keep the light CSS picture and never download three.js.

/** True only for a device that can comfortably run the 3D hero. Unknown memory/cores count as 4. */
export function canUse3D({ saveData, reducedMotion, deviceMemory, hardwareConcurrency, hasWebGL } = {}) {
  return !saveData && !reducedMotion && hasWebGL === true
    && (deviceMemory ?? 4) >= 4 && (hardwareConcurrency ?? 4) >= 4;
}

function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** What this browser reports, in the shape canUse3D expects. */
export function readDevice() {
  const nav = typeof navigator === 'undefined' ? {} : navigator;
  return {
    saveData: !!nav.connection?.saveData,
    reducedMotion: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    hasWebGL: typeof document !== 'undefined' && webglAvailable(),
  };
}
