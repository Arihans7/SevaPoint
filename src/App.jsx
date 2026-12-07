import React from 'react';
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
import CustomerLayout from './portal/CustomerLayout';
import { CustomerApplicationDetail, CustomerApplications, CustomerNotifications, CustomerOverview, CustomerProfile } from './portal/CustomerPages';
import ApplicationPage from './portal/ApplicationPage';
import CustomerApply from './portal/CustomerApply';
import AdminLayout from './admin/AdminLayout';
import { AdminOverview, AdminServices } from './admin/AdminPages';
import { AdminCustomerList, AdminCustomerProfile } from './admin/AdminCustomers';
import { AdminApplicationDetail, AdminApplicationList } from './admin/AdminApplications';
import AdminWalkIn from './admin/AdminWalkIn';
import { AdminCategoryEdit, AdminServiceEdit } from './admin/AdminServiceEdit';
import AdminNotices from './admin/AdminNotices';
import AdminEnquiries from './admin/AdminEnquiries';
import AdminSettings from './admin/AdminSettings';
import AdminAccounts from './admin/AdminAccounts';

export default function App() {
  return (
    <>
      <ScrollManager />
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
          <Route path="services" element={<AdminServices />} />
          <Route path="services/:id/edit" element={<AdminServiceEdit />} />
          <Route path="categories/:id/edit" element={<AdminCategoryEdit />} />
          <Route path="notices" element={<AdminNotices />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="accounts" element={<AdminAccounts />} />
        </Route>
      </Routes>
    </>
  );
}

/** Old category pages now open the Services page with that category picked. */
function CategoryRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/services?category=${encodeURIComponent(slug)}`} replace />;
}
