import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, BriefcaseBusiness, CheckCircle2, FileCheck2, Inbox, KeyRound, Landmark, Megaphone, Settings, ShieldCheck, UserRound } from 'lucide-react';
import { watchEnquiries } from '../services/enquiryService';
import { friendlyError } from '../services/helpers';
import Brand from '../components/Brand';
import LogoutModal from '../components/LogoutModal';
import { useApp } from '../context/AppContext';
import usePageTitle from '../lib/usePageTitle';
import { DOCUMENT_STORAGE } from '../services/documentService';

const adminNav = [
  { to: '/admin/dashboard', label: 'Overview', title: 'Overview', icon: Landmark },
  { to: '/admin/applications', label: 'Applications', title: 'Application requests', icon: FileCheck2 },
  { to: '/admin/customers', label: 'Customers', title: 'Customer directory', icon: UserRound },
  { to: '/admin/services', label: 'Services', title: 'Service catalogue', icon: BriefcaseBusiness },
  { to: '/admin/enquiries', label: 'Enquiries', title: 'Website enquiries', icon: Inbox },
  { to: '/admin/notices', label: 'Notices', title: 'Jobs & forms notices', icon: Megaphone },
  { to: '/admin/accounts', label: 'Accounts', title: 'Logins and roles', icon: KeyRound },
  { to: '/admin/settings', label: 'Settings', title: 'Business details', icon: Settings },
];

/** Admin console shell. Child pages get { setAdminMessage } through the outlet context. */
export default function AdminLayout() {
  const { applications, currentUser, logout } = useApp();
  const { pathname } = useLocation();
  const [adminMessage, setAdminMessage] = useState('');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  // Enquiries are watched here so the sidebar can show the number of new ones.
  const [enquiries, setEnquiries] = useState(null);
  const [enquiriesError, setEnquiriesError] = useState('');
  useEffect(() => watchEnquiries(setEnquiries, error => { setEnquiries([]); setEnquiriesError(friendlyError(error)); }), []);
  const newEnquiries = (enquiries || []).filter(item => item.status === 'New').length;
  const section = pathname.replace('/admin/categories', '/admin/services');
  const current = adminNav.find(item => section.startsWith(item.to)) || adminNav[0];
  usePageTitle(`Admin · ${current.label}`);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Brand className="admin-brand" to="/admin/dashboard" subtitle="ADMIN CONSOLE" />
        <div className="admin-sidebar-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {adminNav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive || section.startsWith(to) ? 'active' : '')} onClick={() => setAdminMessage('')}>
              <Icon size={17}/> {label}
              {to === '/admin/applications' && <span>{applications.length}</span>}
              {to === '/admin/enquiries' && newEnquiries > 0 && <span className="admin-nav-new">{newEnquiries}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom"><div className="admin-user-chip"><span className="admin-avatar">SP</span><span><strong>Administrator</strong><small>{currentUser?.email}</small></span></div><button type="button" className="admin-logout" onClick={() => setShowLogoutConfirm(true)}>Log out <ArrowUpRight size={15}/></button></div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar"><div><span className="eyebrow">SEVAPOINT MANAGEMENT</span><h1>{current.title}</h1></div><div className="admin-topbar-right"><span className="admin-live"><i/> Development workspace</span><span className="admin-top-avatar">SP</span></div></header>
        {adminMessage && <div className="admin-feedback" role="status"><CheckCircle2 size={16}/>{adminMessage}<button type="button" onClick={() => setAdminMessage('')} aria-label="Dismiss message">×</button></div>}
        <Outlet context={{ setAdminMessage, enquiries, enquiriesError }} />
        <div className="admin-demo-warning"><ShieldCheck size={17}/><p><strong>Development workspace:</strong> Data is saved in the sevapoint-dev Firebase project.{DOCUMENT_STORAGE === 'local' ? ' Uploaded files are still kept in the browser they were uploaded from, so they can only be downloaded on that browser until Cloud Storage is enabled.' : ''} Do not use real customer data until the system is approved for live use.</p></div>
      </main>
      {showLogoutConfirm && <LogoutModal title="Log out of admin?" message="You'll return to the public SevaPoint website." onCancel={() => setShowLogoutConfirm(false)} onConfirm={() => { setShowLogoutConfirm(false); logout(); }} />}
    </div>
  );
}
