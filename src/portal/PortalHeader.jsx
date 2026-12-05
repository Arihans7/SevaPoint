import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import Brand from '../components/Brand';
import LogoutModal from '../components/LogoutModal';
import { useApp } from '../context/AppContext';

/** Header used on customer portal screens. `secondary` is the outline button ({ to, label }). */
export default function PortalHeader({ subtitle, brandTo, secondary }) {
  const { currentUser, logout } = useApp();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  return (
    <>
      <header className="portal-header">
        <Brand to={brandTo} subtitle={subtitle} />
        <div className="portal-header-actions">
          <span className="portal-user-label"><UserRound size={16}/> {currentUser?.fullName}</span>
          <Link className="button button-outline" to={secondary.to}>{secondary.label}</Link>
          <button className="button button-dark" type="button" onClick={() => setShowLogoutConfirm(true)}>Log out</button>
        </div>
      </header>
      {showLogoutConfirm && <LogoutModal onCancel={() => setShowLogoutConfirm(false)} onConfirm={() => { setShowLogoutConfirm(false); logout(); }} />}
    </>
  );
}
