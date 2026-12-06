import { useEffect } from 'react';

/**
 * Adds `.is-visible` to `element` when it scrolls into view (public pages only).
 * Reduced motion: does nothing, and the CSS never hides `.sp-reveal` in that case.
 * No IntersectionObserver: shows the element at once. Returns a cleanup function.
 */
export function watchReveal(element, { once = true, threshold = 0.15, win = globalThis.window } = {}) {
  if (!element || !win) return () => {};
  if (win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {};
  if (!win.IntersectionObserver) { element.classList.add('is-visible'); return () => {}; }
  const observer = new win.IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      if (once) observer.unobserve(entry.target);
    });
  }, { threshold });
  observer.observe(element);
  return () => observer.disconnect();
}

/** React hook form of watchReveal: `useReveal(ref, { once: true })`. */
export default function useReveal(ref, { once = true, threshold = 0.15 } = {}) {
  useEffect(() => watchReveal(ref.current, { once, threshold }), [ref, once, threshold]);
}
