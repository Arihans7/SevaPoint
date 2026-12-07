import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Skeleton from './Skeleton';

/**
 * Route guard. role="customer" needs any signed-in non-admin user, role="admin" needs an admin.
 * This only hides screens; Firestore Security Rules are what actually protect the data.
 */
export default function RequireAuth({ role, children }) {
  const { authReady, currentUser } = useApp();
  const location = useLocation();
  const next = encodeURIComponent(location.pathname + location.search);

  if (!authReady) return <Skeleton page label="Loading your account…" lines={4} />;
  if (role === 'admin') {
    if (!currentUser) return <Navigate to={`/login?next=${next}`} replace />;
    return currentUser.role === 'admin' ? children : <Navigate to="/customer/dashboard" replace />;
  }
  if (!currentUser) return <Navigate to={`/login?next=${next}`} replace />;
  if (currentUser.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return children;
}
