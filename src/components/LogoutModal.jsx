import React from 'react';

export default function LogoutModal({ title = 'Log out of SevaPoint?', message = 'You can log in again any time.', onCancel, onConfirm }) {
  return (
    <div className="portal-modal-backdrop" role="presentation">
      <section className="portal-modal logout-modal" role="alertdialog" aria-modal="true" aria-labelledby="logout-title">
        <div className="eyebrow">END SESSION</div>
        <h2 id="logout-title">{title}</h2>
        <p>{message}</p>
        <div className="portal-modal-actions">
          <button type="button" className="button button-outline" onClick={onCancel}>Stay logged in</button>
          <button type="button" className="button button-dark" onClick={onConfirm}>Yes, log out</button>
        </div>
      </section>
    </div>
  );
}
