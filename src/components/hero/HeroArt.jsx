import React, { useEffect, useRef } from 'react';
import { StampIcon } from '../Brand';
import PaperStack from './PaperStack';
import { canUse3D, readDevice } from '../../lib/deviceCapability';
import { useApp } from '../../context/AppContext';

/**
 * Home hero picture. The CSS paper stack shows straight away; on capable devices the 3D stamp
 * scene loads after the page is idle and fades in over it. On any error the stack stays.
 * Phones on data saver, reduced motion, low memory/cores or no WebGL never download three.js.
 */
export default function HeroArt() {
  const ref = useRef(null);
  const { business } = useApp();
  const city = business?.city || 'Amravati';

  useEffect(() => {
    let cancelled = false;
    let cleanup = null;
    const run = () => {
      if (cancelled || !ref.current || !canUse3D(readDevice())) return;
      import('./stampScene.js')
        .then(({ mountStampScene }) => { if (!cancelled && ref.current) cleanup = mountStampScene(ref.current, { city }); })
        .catch(error => console.warn('3D hero could not load, keeping the flat picture.', error));
    };
    const idle = window.requestIdleCallback;
    const handle = idle ? idle(run, { timeout: 2500 }) : window.setTimeout(run, 1200);
    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle); else window.clearTimeout(handle);
      cleanup?.();
    };
  }, [city]);

  return (
    <div className="sp-hero-art" ref={ref} aria-hidden="true">
      <PaperStack />
      <div className="sp-art-caption"><StampIcon /><div><b>Checked at the counter</b><span>Documents confirmed before you apply</span></div></div>
    </div>
  );
}
