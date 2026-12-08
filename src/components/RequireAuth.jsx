import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { isStaffRole, isSuperadminRole } from '../lib/roles';
import Skeleton from './Skeleton';

/**
 * Route guard. role="customer" needs a signed-in customer, role="admin" any staff member (staff or superadmin),
 * role="superadmin" only a superadmin (staff are sent to the admin overview).
 * This only hides screens; Firestore Security Rules are what actually protect the data.
 */
export default function RequireAuth({ role, children }) {
  const { authReady, currentUser } = useApp();
  const location = useLocation();
  const next = encodeURIComponent(location.pathname + location.search);

  if (!authReady) return <Skeleton page label="Loading your account…" lines={4} />;
  if (!currentUser) return <Navigate to={`/login?next=${next}`} replace />;
  const staff = isStaffRole(currentUser.role);
  if (role === 'superadmin') return isSuperadminRole(currentUser.role) ? children : <Navigate to={staff ? '/admin/dashboard' : '/customer/dashboard'} replace />;
  if (role === 'admin') return staff ? children : <Navigate to="/customer/dashboard" replace />;
  if (staff) return <Navigate to="/admin/dashboard" replace />;
  return children;
}
