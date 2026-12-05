import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import RequireAuth from './components/RequireAuth';
import ScrollManager from './components/ScrollManager';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import NoticesPage from './pages/NoticesPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';
import FaqPage from './pages/FaqPage';
import PolicyPage from './pages/PolicyPage';
import { policyOrder } from './data/policies';
import AuthPage from './portal/AuthPage';
import CustomerDashboard from './portal/CustomerDashboard';
import ApplicationPage from './portal/ApplicationPage';
import AdminLayout from './admin/AdminLayout';
import { AdminApplications, AdminCustomers, AdminOverview, AdminServices } from './admin/AdminPages';

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        {/* Public website */}
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="notices" element={<NoticesPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="faq" element={<FaqPage />} />
          {policyOrder.map(key => <Route key={key} path={key} element={<PolicyPage policyKey={key} />} />)}
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Accounts */}
        <Route path="login" element={<AuthPage mode="login" />} />
        <Route path="register" element={<AuthPage mode="register" />} />
        <Route path="admin/login" element={<AuthPage mode="admin" />} />

        {/* Customer portal */}
        <Route path="customer">
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<RequireAuth role="customer"><CustomerDashboard /></RequireAuth>} />
          <Route path="applications/new" element={<RequireAuth role="customer"><ApplicationPage /></RequireAuth>} />
        </Route>

        {/* Admin console */}
        <Route path="admin" element={<RequireAuth role="admin"><AdminLayout /></RequireAuth>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminOverview />} />
          <Route path="applications" element={<AdminApplications />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="services" element={<AdminServices />} />
        </Route>
      </Routes>
    </>
  );
}
