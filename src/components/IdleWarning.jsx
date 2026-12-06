import React, { useEffect, useRef } from 'react';

/** "Are you still there?" dialog shown one minute before an automatic logout. */
export default function IdleWarning({ secondsLeft, onStay, onLogout }) {
  const stayRef = useRef(null);
  useEffect(() => { stayRef.current?.focus(); }, []);
  return (
    <div className="portal-modal-backdrop" role="presentation">
      <section className="portal-modal logout-modal" role="alertdialog" aria-modal="true" aria-labelledby="idle-title" aria-describedby="idle-text">
        <h2 id="idle-title">Are you still there?</h2>
        <p id="idle-text">For your security you will be logged out in <strong>{secondsLeft} second{secondsLeft === 1 ? '' : 's'}</strong>. Anything you have not saved will be lost.</p>
        <div className="portal-modal-actions">
          <button type="button" className="button button-outline" onClick={onLogout}>Log out now</button>
          <button type="button" className="button button-dark" ref={stayRef} onClick={onStay}>Stay logged in</button>
        </div>
      </section>
    </div>
  );
}
