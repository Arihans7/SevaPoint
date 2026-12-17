import React, { Suspense, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AlertCircle, ArrowUpRight, BriefcaseBusiness, CheckCircle2, FileCheck2, History, Inbox, KeyRound, Landmark, LogOut, Megaphone, Menu, Settings, ShieldCheck, UserRound, X } from 'lucide-react';
import { watchEnquiries } from '../services/enquiryService';
import { OPEN_STATUSES } from '../services/applicationService';
import { friendlyError } from '../services/helpers';
import Brand from '../components/Brand';
import ThemeToggle from '../components/ThemeToggle';
import LogoutModal from '../components/LogoutModal';
import { useApp } from '../context/AppContext';
import usePageTitle from '../lib/usePageTitle';
import useIdleLogout from '../lib/useIdleLogout';
import IdleWarning from '../components/IdleWarning';
import EnquiryBell from './EnquiryBell';
import Skeleton from '../components/Skeleton';
import { DOCUMENT_STORAGE } from '../services/documentService';
import { isSuperadminRole, roleLabel } from '../lib/roles';
import { backfillSearchKeys } from '../services/userService';
import { IS_PRODUCTION } from '../lib/appEnv';

const ENQUIRY_PAGE = 100;

const adminNav = [
  { to: '/admin/dashboard', label: 'Overview', title: 'Overview', icon: Landmark },
  { to: '/admin/applications', label: 'Applications', title: 'Application requests', icon: FileCheck2 },
  { to: '/admin/customers', label: 'Customers', title: 'Customer directory', icon: UserRound },
  { to: '/admin/enquiries', label: 'Enquiries', title: 'Website enquiries', icon: Inbox },
  { to: '/admin/notices', label: 'Notices', title: 'Jobs & forms notices', icon: Megaphone },
  // Superadmin only (T-30); the routes are guarded too, and firestore.rules refuse staff writes.
  { to: '/admin/services', label: 'Services', title: 'Service catalogue', icon: BriefcaseBusiness, superadmin: true },
  { to: '/admin/accounts', label: 'Staff & accounts', title: 'Staff, logins and roles', icon: KeyRound, superadmin: true },
  { to: '/admin/audit-log', label: 'Audit log', title: 'Audit log', icon: History, superadmin: true },
  { to: '/admin/settings', label: 'Settings', title: 'Business details', icon: Settings, superadmin: true },
];

/** Admin console shell. Child pages get { setAdminMessage } through the outlet context. */
export default function AdminLayout() {
  const { applications, currentUser, logout } = useApp();
  const { pathname } = useLocation();
  const [adminMessage, setAdminMessage] = useState('');
  // Messages show as a toast that clears itself after 6 seconds (× closes it sooner).
  useEffect(() => {
    if (!adminMessage) return undefined;
    const timer = setTimeout(() => setAdminMessage(''), 6000);
    return () => clearTimeout(timer);
  }, [adminMessage]);
  // Superadmin, once ever: search keys for accounts made before customer search existed (userService).
  useEffect(() => {
    if (!isSuperadminRole(currentUser?.role)) return;
    backfillSearchKeys().catch(error => console.error('Could not prepare customer search', error));
  }, [currentUser?.role]);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  // Enquiries are watched here so the sidebar can show the number of new ones.
  const [enquiries, setEnquiries] = useState(null);
  const [enquiriesError, setEnquiriesError] = useState('');
  // Every New or Replied enquiry, plus the newest page; "Load older" adds a page.
  const [enquiryPage, setEnquiryPage] = useState(ENQUIRY_PAGE);
  const [hasOlderEnquiries, setHasOlderEnquiries] = useState(false);
  useEffect(() => watchEnquiries((list, hasOlder) => { setEnquiries(list); setHasOlderEnquiries(hasOlder); }, error => { setEnquiries([]); setEnquiriesError(friendlyError(error)); }, enquiryPage), [enquiryPage]);
  const loadOlderEnquiries = () => setEnquiryPage(size => size + ENQUIRY_PAGE);
  const newEnquiries = (enquiries || []).filter(item => item.status === 'New').length;
  const section = pathname.replace('/admin/categories', '/admin/services');
  const nav = adminNav.filter(item => !item.superadmin || isSuperadminRole(currentUser?.role));
  const current = adminNav.find(item => section.startsWith(item.to)) || adminNav[0];
  usePageTitle(`Admin · ${current.label}`);
  // Staff screens hold customer data, so they sign out sooner than customers (PRD C-05).
  const idle = useIdleLogout(15, () => logout('/login?reason=idle'));
  // Phone: the sections sit behind a menu button; it closes on navigation and on Escape.
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  useEffect(() => { setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') { setMenuOpen(false); menuButtonRef.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className="admin-shell">
      <aside className={menuOpen ? 'admin-sidebar is-menu-open' : 'admin-sidebar'}>
        <Brand className="admin-brand" to="/admin/dashboard" subtitle="Admin console" />
        <button type="button" className="admin-menu-button" ref={menuButtonRef} aria-expanded={menuOpen} aria-controls="admin-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(value => !value)}>
          {menuOpen ? <X size={20}/> : <Menu size={20}/>}
        </button>
        <div className="admin-sidebar-label">Workspace</div>
        <nav className="admin-nav" id="admin-menu" aria-label="Admin navigation">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive || section.startsWith(to) ? 'active' : '')} onClick={() => setAdminMessage('')}>
              <Icon size={17}/> {label}
              {to === '/admin/applications' && <span title="Open applications">{applications.filter(item => OPEN_STATUSES.includes(item.status)).length}</span>}
              {to === '/admin/enquiries' && newEnquiries > 0 && <span className="admin-nav-new">{newEnquiries}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom"><div className="admin-user-chip"><span className="admin-avatar">SP</span><span><strong>{currentUser?.fullName || roleLabel(currentUser?.role)}</strong><small>{roleLabel(currentUser?.role)} · {currentUser?.email}</small></span></div><div className="admin-account-actions"><button type="button" className="admin-logout" onClick={() => setShowLogoutConfirm(true)} aria-label="Log out"><span>Log out</span> <ArrowUpRight size={15} className="admin-logout-arrow"/><LogOut size={18} className="admin-logout-icon"/></button><EnquiryBell enquiries={enquiries} error={enquiriesError} /></div></div>
      </aside>
      {menuOpen && <button type="button" className="admin-menu-backdrop" aria-label="Close menu" tabIndex={-1} onClick={() => setMenuOpen(false)} />}
      <main className="admin-main">
        <header className="admin-topbar"><div><span className="eyebrow">SevaPoint management</span><h1>{current.title}</h1></div><div className="admin-topbar-right"><ThemeToggle />{!IS_PRODUCTION && <span className="admin-live"><i/> Development workspace</span>}<span className="admin-top-avatar">SP</span></div></header>
        {/* A string is a confirmation; { type: 'error', text } is shown as an error. */}
        {adminMessage && <div className={`admin-feedback${adminMessage.type === 'error' ? ' is-error' : ''}`} role={adminMessage.type === 'error' ? 'alert' : 'status'}>{adminMessage.type === 'error' ? <AlertCircle size={16}/> : <CheckCircle2 size={16}/>}{adminMessage.text ?? adminMessage}<button type="button" onClick={() => setAdminMessage('')} aria-label="Dismiss message">×</button></div>}
        <Suspense fallback={<Skeleton label="Loading…" />}><Outlet context={{ setAdminMessage, enquiries, enquiriesError, hasOlderEnquiries, loadOlderEnquiries }} /></Suspense>
        {!IS_PRODUCTION && <div className="admin-demo-warning"><ShieldCheck size={17}/><p><strong>Development workspace:</strong> Data is saved in the sevapoint-dev Firebase project.{DOCUMENT_STORAGE === 'local' ? ' Uploaded files are still kept in the browser they were uploaded from, so they can only be downloaded on that browser until Cloud Storage is enabled.' : ''} Do not use real customer data until the system is approved for live use.</p></div>}
      </main>
      {idle.secondsLeft !== null && <IdleWarning secondsLeft={idle.secondsLeft} onStay={idle.stay} onLogout={() => logout()} />}
      {showLogoutConfirm && <LogoutModal title="Log out of admin?" message="You'll return to the public SevaPoint website." onCancel={() => setShowLogoutConfirm(false)} onConfirm={() => { setShowLogoutConfirm(false); logout(); }} />}
    </div>
  );
}
