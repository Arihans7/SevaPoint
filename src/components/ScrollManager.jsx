import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** On every navigation: scroll to the #hash target if there is one, otherwise to the top. */
export default function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      // Wait a frame so the new page has rendered its sections.
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
