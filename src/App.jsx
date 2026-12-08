import React, { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import Layout from './components/Layout';
import RequireAuth from './components/RequireAuth';
import ScrollManager from './components/ScrollManager';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import NoticesPage from './pages/NoticesPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ThankYouPage from './pages/ThankYouPage';
import NotFoundPage from './pages/NotFoundPage';
import FaqPage from './pages/FaqPage';
import PolicyPage from './pages/PolicyPage';
import { policyOrder } from './data/policies';
import AuthPage from './portal/AuthPage';
import Skeleton from './components/Skeleton';

// The customer portal and the admin console load only when someone opens them,
// so a visitor reading the public site downloads far less JavaScript.
const page = (load, name = 'default') => lazy(() => load().then(module => ({ default: module[name] })));
const customerPages = () => import('./portal/CustomerPages');
const adminPages = () => import('./admin/AdminPages');
const adminCustomers = () => import('./admin/AdminCustomers');
const adminApplications = () => import('./admin/AdminApplications');
const adminServiceEdit = () => import('./admin/AdminServiceEdit');
const CustomerLayout = page(() => import('./portal/CustomerLayout'));
const CustomerOverview = page(customerPages, 'CustomerOverview');
const CustomerApplications = page(customerPages, 'CustomerApplications');
const CustomerApplicationDetail = page(customerPages, 'CustomerApplicationDetail');
const CustomerNotifications = page(customerPages, 'CustomerNotifications');
const CustomerProfile = page(customerPages, 'CustomerProfile');
const ApplicationPage = page(() => import('./portal/ApplicationPage'));
const CustomerApply = page(() => import('./portal/CustomerApply'));
const AdminLayout = page(() => import('./admin/AdminLayout'));
const AdminOverview = page(adminPages, 'AdminOverview');
const AdminServices = page(adminPages, 'AdminServices');
const AdminCustomerList = page(adminCustomers, 'AdminCustomerList');
const AdminCustomerProfile = page(adminCustomers, 'AdminCustomerProfile');
const AdminApplicationList = page(adminApplications, 'AdminApplicationList');
const AdminApplicationDetail = page(adminApplications, 'AdminApplicationDetail');
const AdminWalkIn = page(() => import('./admin/AdminWalkIn'));
const AdminServiceEdit = page(adminServiceEdit, 'AdminServiceEdit');
const AdminCategoryEdit = page(adminServiceEdit, 'AdminCategoryEdit');
const AdminNotices = page(() => import('./admin/AdminNotices'));
const AdminEnquiries = page(() => import('./admin/AdminEnquiries'));
const AdminSettings = page(() => import('./admin/AdminSettings'));
const AdminAccounts = page(() => import('./admin/AdminAccounts'));
const AdminAuditLog = page(() => import('./admin/AdminAuditLog'));

export default function App() {
  return (
    <>
      <ScrollManager />
      <Suspense fallback={<Skeleton label="Loading…" />}>
      <Routes>
        {/* Public website */}
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="services/:slug" element={<ServiceDetailPage />} />
          <Route path="categories/:slug" element={<CategoryRedirect />} />
          <Route path="notices" element={<NoticesPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="contact/thank-you" element={<ThankYouPage />} />
          <Route path="faq" element={<FaqPage />} />
          {policyOrder.map(key => <Route key={key} path={key} element={<PolicyPage policyKey={key} />} />)}
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Accounts */}
        <Route path="login" element={<AuthPage mode="login" />} />
        <Route path="register" element={<AuthPage mode="register" />} />
        {/* Old link: there is one login for everyone now */}
        <Route path="admin/login" element={<Navigate to="/login" replace />} />

        {/* Customer portal */}
        <Route path="customer" element={<RequireAuth role="customer"><CustomerLayout /></RequireAuth>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CustomerOverview />} />
          <Route path="apply" element={<CustomerApply />} />
          <Route path="applications" element={<CustomerApplications />} />
          {/* Separate keys: saving a new draft moves to …/edit and must remount to show the "saved" message. */}
          <Route path="applications/new" element={<ApplicationPage key="new" />} />
          <Route path="applications/:id" element={<CustomerApplicationDetail />} />
          <Route path="applications/:id/edit" element={<ApplicationPage key="edit" />} />
          <Route path="notifications" element={<CustomerNotifications />} />
          <Route path="profile" element={<CustomerProfile />} />
          <Route path="security" element={<Navigate to="/customer/profile#password" replace />} />
        </Route>

        {/* Admin console */}
        <Route path="admin" element={<RequireAuth role="admin"><AdminLayout /></RequireAuth>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminOverview />} />
          <Route path="applications" element={<AdminApplicationList />} />
          <Route path="applications/new" element={<AdminWalkIn />} />
          <Route path="applications/:id" element={<AdminApplicationDetail />} />
          <Route path="customers" element={<AdminCustomerList />} />
          <Route path="customers/:id" element={<AdminCustomerProfile />} />
          <Route path="notices" element={<AdminNotices />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          {/* Superadmin only (T-30): staff are sent back to the overview. */}
          <Route path="services" element={<RequireAuth role="superadmin"><AdminServices /></RequireAuth>} />
          <Route path="services/:id/edit" element={<RequireAuth role="superadmin"><AdminServiceEdit /></RequireAuth>} />
          <Route path="categories/:id/edit" element={<RequireAuth role="superadmin"><AdminCategoryEdit /></RequireAuth>} />
          <Route path="settings" element={<RequireAuth role="superadmin"><AdminSettings /></RequireAuth>} />
          <Route path="accounts" element={<RequireAuth role="superadmin"><AdminAccounts /></RequireAuth>} />
          <Route path="audit-log" element={<RequireAuth role="superadmin"><AdminAuditLog /></RequireAuth>} />
        </Route>
      </Routes>
      </Suspense>
    </>
  );
}

/** Old category pages now open the Services page with that category picked. */
function CategoryRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/services?category=${encodeURIComponent(slug)}`} replace />;
}
