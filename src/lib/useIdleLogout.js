import { useCallback, useEffect, useRef, useState } from 'react';

// Shared by all open tabs, so working in one tab keeps the others signed in too.
const KEY = 'sevapoint-last-activity';
const EVENTS = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart', 'wheel'];
const WARNING_MS = 60 * 1000;

const lastActivity = () => Number(localStorage.getItem(KEY)) || Date.now();
const touch = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch { /* storage full or blocked */ } };

/**
 * Signs the user out after `minutes` without activity (PRD C-05), with a one-minute warning.
 * Returns { secondsLeft, stay }: secondsLeft is a number while the warning is due, otherwise null.
 */
export default function useIdleLogout(minutes, onLogout) {
  const [secondsLeft, setSecondsLeft] = useState(null);
  const warning = useRef(false);
  const logoutRef = useRef(onLogout);
  logoutRef.current = onLogout;

  useEffect(() => {
    if (!minutes) return undefined; // 0 = never (installed customer app)
    const limit = minutes * 60 * 1000;
    let lastWrite = 0;
    const onActivity = () => {
      // While the warning is open only its button counts, so a stray mouse move does not hide it.
      if (warning.current) return;
      const now = Date.now();
      if (now - lastWrite > 5000) { lastWrite = now; touch(); }
    };
    touch();
    const timer = window.setInterval(() => {
      const idle = Date.now() - lastActivity();
      if (idle >= limit) {
        window.clearInterval(timer);
        warning.current = false;
        setSecondsLeft(null);
        logoutRef.current();
      } else if (idle >= limit - WARNING_MS) {
        warning.current = true;
        setSecondsLeft(Math.ceil((limit - idle) / 1000));
      } else if (warning.current) {
        // Another tab was used: close the warning here too.
        warning.current = false;
        setSecondsLeft(null);
      }
    }, 1000);
    EVENTS.forEach(name => window.addEventListener(name, onActivity, { passive: true }));
    return () => {
      window.clearInterval(timer);
      EVENTS.forEach(name => window.removeEventListener(name, onActivity));
    };
  }, [minutes]);

  const stay = useCallback(() => { touch(); warning.current = false; setSecondsLeft(null); }, []);
  return { secondsLeft, stay };
}
