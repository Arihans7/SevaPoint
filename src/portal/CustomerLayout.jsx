import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, FileCheck2, Home, LogOut, Phone, Plus, ShieldCheck, UserRound } from 'lucide-react';
import Brand from '../components/Brand';
import ThemeToggle from '../components/ThemeToggle';
import LogoutModal from '../components/LogoutModal';
import { useApp } from '../context/AppContext';
import { markAllNotificationsRead, markNotificationRead, watchNotifications } from '../services/notificationService';
import { formatDateTime, friendlyError } from '../services/helpers';
import usePageTitle from '../lib/usePageTitle';
import useIdleLogout from '../lib/useIdleLogout';
import { isStandalone } from '../lib/pwa';
import IdleWarning from '../components/IdleWarning';
import AppUpdateBanner from '../components/AppUpdateBanner';
import OfflineBanner from '../components/OfflineBanner';
import Skeleton from '../components/Skeleton';
import { IS_PRODUCTION } from '../lib/appEnv';

const nav = [
  { to: '/customer/dashboard', label: 'Overview', short: 'Home', title: 'Overview', icon: Home },
  { to: '/customer/applications', label: 'My applications', short: 'Requests', title: 'My applications', icon: FileCheck2 },
  { to: '/customer/notifications', label: 'Notifications', short: 'Alerts', title: 'Notifications', icon: Bell },
  { to: '/customer/profile', label: 'My profile', short: 'Profile', title: 'My profile', icon: UserRound },
];

const titleFor = (pathname) => {
  if (pathname.startsWith('/customer/apply') || pathname.startsWith('/customer/applications/new')) return 'Apply for a service';
  if (/^\/customer\/applications\/[^/]+\/edit/.test(pathname)) return 'Continue your draft';
  if (/^\/customer\/applications\/[^/]+$/.test(pathname)) return 'Application details';
  return (nav.find(item => pathname.startsWith(item.to)) || nav[0]).title;
};
const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('') || 'SP';

/** Customer portal shell: sidebar, top bar with notifications, and the page. Pages get { notifications } via the outlet context. */
export default function CustomerLayout() {
  const { currentUser, logout, applications, business } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [notifications, setNotifications] = useState(null);
  const [notificationsError, setNotificationsError] = useState('');
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);
  const title = titleFor(pathname);
  // 15 minutes on the website; the installed app (PWA) stays signed in like any phone app.
  const idle = useIdleLogout(isStandalone() ? 0 : 15, () => logout('/login?reason=idle'));
  usePageTitle(`My Account · ${title}`);

  useEffect(() => watchNotifications(currentUser.uid, setNotifications, error => { setNotifications([]); setNotificationsError(friendlyError(error)); }), [currentUser.uid]);

  // Close the notification popover on outside click, Escape, or page change.
  useEffect(() => {
    if (!bellOpen) return undefined;
    const onClick = (event) => { if (!bellRef.current?.contains(event.target)) setBellOpen(false); };
    const onKey = (event) => { if (event.key === 'Escape') setBellOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey); };
  }, [bellOpen]);
  useEffect(() => { setBellOpen(false); }, [pathname]);

  const unread = (notifications || []).filter(item => !item.readAt).length;
  const actionCount = applications.filter(item => item.status === 'Action required').length;
  const openNotification = (item) => {
    if (!item.readAt) markNotificationRead(item.id).catch(() => {});
    setBellOpen(false);
    navigate(item.applicationId ? `/customer/applications/${item.applicationId}` : '/customer/notifications');
  };
  const phone = business?.phone && !business.phone.startsWith('[') ? business.phone : '';

  return (
    <div className="cust-shell">
      <aside className="cust-sidebar">
        <Brand className="cust-brand" to="/" subtitle="My account" />
        <nav className="cust-nav" aria-label="My account">
          {nav.map(({ to, label, short, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
              <Icon size={17} aria-hidden="true"/> <span className="cust-nav-label">{label}</span><span className="cust-nav-short" aria-hidden="true">{short}</span>
              {to === '/customer/applications' && actionCount > 0 && <span className="cust-nav-count is-alert" title="Need your reply">{actionCount}</span>}
              {to === '/customer/notifications' && unread > 0 && <span className="cust-nav-count">{unread}</span>}
            </NavLink>
          ))}
        </nav>
        <Link className="cust-apply-link" to="/customer/apply"><Plus size={16}/> Apply for a service</Link>
        <div className="cust-sidebar-bottom">
          <div className="cust-help"><strong>Need help?</strong><span>{phone ? <a href={`tel:${phone}`}><Phone size={12}/> {phone}</a> : 'Visit the SevaPoint centre.'}</span><small>{business?.hoursShort}</small></div>
          <div className="cust-user"><span className="cust-avatar">{initials(currentUser.fullName)}</span><span><strong>{currentUser.fullName || 'Customer'}</strong><small>{currentUser.email}</small></span></div>
          <button type="button" className="cust-logout" onClick={() => setShowLogout(true)}><LogOut size={15}/> Log out</button>
        </div>
      </aside>

      <main className="cust-main">
        <header className="cust-topbar">
          <h1>{title}</h1>
          <div className="cust-topbar-right">
            <ThemeToggle />
            <Link className="cust-top-link" to="/">Website</Link>
            <div className="cust-bell" ref={bellRef}>
              <button type="button" className="cust-bell-button" aria-expanded={bellOpen} aria-haspopup="true" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} onClick={() => setBellOpen(open => !open)}>
                <Bell size={18}/>{unread > 0 && <span>{unread > 9 ? '9+' : unread}</span>}
              </button>
              {bellOpen && (
                <div className="cust-bell-panel" role="dialog" aria-label="Latest notifications">
                  <div className="cust-bell-head"><strong>Notifications</strong>{unread > 0 && <button type="button" onClick={() => markAllNotificationsRead(notifications).catch(() => {})}><CheckCheck size={14}/> Mark all read</button>}</div>
                  {notifications === null && <p className="cust-empty-line">Loading…</p>}
                  {notifications?.length === 0 && <p className="cust-empty-line">{notificationsError || 'No notifications yet.'}</p>}
                  {notifications?.length > 0 && <ul>{notifications.slice(0, 6).map(item => (
                    <li key={item.id}><button type="button" className={item.readAt ? '' : 'is-unread'} onClick={() => openNotification(item)}><strong>{item.title}</strong>{item.body && <span>{item.body}</span>}<small>{formatDateTime(item.createdAt)}</small></button></li>
                  ))}</ul>}
                  <Link className="cust-bell-all" to="/customer/notifications">See all notifications</Link>
                </div>
              )}
            </div>
            <button type="button" className="cust-top-logout" onClick={() => setShowLogout(true)} aria-label="Log out"><LogOut size={17}/></button>
          </div>
        </header>
        <OfflineBanner />
        <AppUpdateBanner />
        <Suspense fallback={<Skeleton label="Loading…" />}><Outlet context={{ notifications, notificationsError }} /></Suspense>
        {!IS_PRODUCTION && <div className="cust-dev-note"><ShieldCheck size={16}/><p><strong>Development version:</strong> your details are saved to the SevaPoint test system. Please do not upload real Aadhaar, PAN, bank or other sensitive documents yet.</p></div>}
      </main>
      {idle.secondsLeft !== null && <IdleWarning secondsLeft={idle.secondsLeft} onStay={idle.stay} onLogout={() => logout()} />}
      {showLogout && <LogoutModal message="You can log in again any time to follow your requests." onCancel={() => setShowLogout(false)} onConfirm={() => { setShowLogout(false); logout(); }} />}
    </div>
  );
}
