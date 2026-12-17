import React, { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { currentTheme, applyTheme, storedTheme, switchTheme, systemTheme } from '../lib/theme';

/** Sun / moon button that switches the website between light and dark. The icon morphs; the page spreads from the button. */
export default function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState(currentTheme);
  const dark = theme === 'dark';

  // Until the visitor picks one, follow the device setting live (e.g. phone switches to dark at sunset).
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return undefined;
    const onChange = () => {
      if (storedTheme()) return;
      const next = systemTheme();
      applyTheme(next);
      setTheme(next);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const toggle = (event) => {
    const next = dark ? 'light' : 'dark';
    const box = event.currentTarget.getBoundingClientRect();
    const origin = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    switchTheme(next, origin, () => flushSync(() => setTheme(next)));
  };

  const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
  return (
    <button type="button" className={`sp-theme-toggle ${dark ? 'is-dark' : ''} ${className}`.trim()} onClick={toggle} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
        <mask id="sp-theme-moon-mask">
          <rect x="0" y="0" width="24" height="24" fill="#fff" />
          <circle className="sp-theme-moon-cut" cx="17" cy="7" r="6" fill="#000" />
        </mask>
        <circle className="sp-theme-core" cx="12" cy="12" r="5.5" fill="currentColor" mask="url(#sp-theme-moon-mask)" />
        <g className="sp-theme-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="12" y1="1.5" x2="12" y2="3.5" />
          <line x1="12" y1="20.5" x2="12" y2="22.5" />
          <line x1="1.5" y1="12" x2="3.5" y2="12" />
          <line x1="20.5" y1="12" x2="22.5" y2="12" />
          <line x1="4.6" y1="4.6" x2="6" y2="6" />
          <line x1="18" y1="18" x2="19.4" y2="19.4" />
          <line x1="4.6" y1="19.4" x2="6" y2="18" />
          <line x1="18" y1="6" x2="19.4" y2="4.6" />
        </g>
      </svg>
    </button>
  );
}
