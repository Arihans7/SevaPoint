// Light / dark theme for the whole app: public website, login and register, customer portal and admin console.
// The choice lives on <html data-theme>, so index.html can set it before the first paint (no flash).
// A visitor who never pressed the button follows the phone or computer setting.

export const THEME_KEY = 'sevapoint-theme';
const THEME_COLOR = { light: '#1f658d', dark: '#0b1119' };

export function storedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

export function systemTheme() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

/** Puts the theme on the page right away, with no animation. */
export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
}

export function saveTheme(theme) {
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* private mode: the choice lasts for this visit only */ }
}

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Switches theme with an animation. Where the browser has View Transitions, the new theme spreads out in a
 * circle from the button (origin = its centre). Elsewhere the colours fade. Reduced motion: switches straight away.
 * `commit` runs inside the transition so React can draw the new icon into the same frame.
 */
export function switchTheme(theme, origin, commit = () => {}) {
  const run = () => { applyTheme(theme); saveTheme(theme); commit(); };
  if (prefersReducedMotion()) { run(); return; }

  const root = document.documentElement;
  if (typeof document.startViewTransition !== 'function') {
    root.classList.add('theme-fading');
    run();
    window.setTimeout(() => root.classList.remove('theme-fading'), 520);
    return;
  }

  const x = origin?.x ?? window.innerWidth - 40;
  const y = origin?.y ?? 40;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.classList.add('theme-switching');
  const transition = document.startViewTransition(run);
  transition.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 720, easing: 'cubic-bezier(.65, 0, .35, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  }).catch(() => {});
  transition.finished.finally(() => root.classList.remove('theme-switching'));
}
