import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { iconForName } from '../data/services';
import * as authService from '../services/authService';
import { defaultCatalog, watchCatalog } from '../services/catalogService';
import { ADMIN_PAGE_SIZE, watchAllApplications, watchCustomerApplications } from '../services/applicationService';
import { logAction } from '../services/auditService';
import { watchBusinessSettings } from '../services/settingsService';
import { site } from '../data/site';
import { friendlyError } from '../services/helpers';
import { isStaffRole } from '../lib/roles';

const AppContext = createContext(null);

const withIcons = (categories) => categories.map(category => ({ ...category, icon: iconForName(category.iconName) }));

export function AppProvider({ children }) {
  const navigate = useNavigate();
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [serviceCatalog, setServiceCatalog] = useState(() => withIcons(defaultCatalog()));
  const [catalogSeeded, setCatalogSeeded] = useState(false);
  // False until the first answer from Firestore (or an error), so detail pages do not show 404 too early.
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [applications, setApplications] = useState([]);
  const [applicationsLoaded, setApplicationsLoaded] = useState(false);
  // Admin: open applications always, plus this many of the newest ("Load older" adds a page).
  const [applicationsPage, setApplicationsPage] = useState(ADMIN_PAGE_SIZE);
  const [hasOlderApplications, setHasOlderApplications] = useState(false);
  const loadOlderApplications = useCallback(() => setApplicationsPage(size => size + ADMIN_PAGE_SIZE), []);
  const [dataError, setDataError] = useState('');
  const [business, setBusiness] = useState(site);
  // While registering, the auth listener fires before users/{uid} exists; ignore it until register() finishes.
  const registering = useRef(false);

  // Login state
  useEffect(() => authService.watchAuth((user) => {
    if (!registering.current) setCurrentUser(user);
    setAuthReady(true);
  }), []);

  // Service catalogue (public)
  useEffect(() => watchCatalog(
    ({ categories, seeded }) => { setServiceCatalog(withIcons(categories)); setCatalogSeeded(seeded); setCatalogLoaded(true); },
    (error) => { console.warn('Catalogue could not be loaded; showing built-in list.', error); setCatalogLoaded(true); },
  ), []);

  // Business details (address, phone, hours) — admin-editable
  useEffect(() => watchBusinessSettings(setBusiness, (error) => console.warn('Business settings could not be loaded; using defaults.', error)), []);

  // Applications: the customer's own, or all of them for the admin
  useEffect(() => {
    if (!currentUser) return undefined;
    const onError = (error) => { setDataError(friendlyError(error)); setApplicationsLoaded(true); };
    const receive = (list, hasOlder = false) => { setApplications(list); setHasOlderApplications(hasOlder); setApplicationsLoaded(true); };
    return isStaffRole(currentUser.role)
      ? watchAllApplications(receive, onError, applicationsPage)
      : watchCustomerApplications(currentUser.uid, receive, onError);
  }, [currentUser?.uid, currentUser?.role, applicationsPage]);
  // A different person (or signed out): start empty. "Load older" keeps the current list on screen.
  useEffect(() => { setApplications([]); setApplicationsLoaded(false); setApplicationsPage(ADMIN_PAGE_SIZE); }, [currentUser?.uid, currentUser?.role]);

  /** Each returns an error message, or null on success. */
  const register = useCallback(async (fields) => {
    registering.current = true;
    try { setCurrentUser(await authService.register(fields)); return null; } catch (error) { return friendlyError(error); } finally { registering.current = false; }
  }, []);

  /** One login for everyone. Returns { error } or { user } (the page sends admins and customers to their own area). */
  const login = useCallback(async (email, password) => {
    try {
      const user = await authService.login(email, password);
      setCurrentUser(user);
      logAction(user, isStaffRole(user.role) ? 'auth.admin_login' : 'auth.login');
      return { user };
    } catch (error) { return { error: friendlyError(error) }; }
  }, []);

  /** Signs out and goes to `to` (the home page by default). */
  const logout = useCallback(async (to = '/') => {
    await authService.logout();
    setCurrentUser(null);
    navigate(typeof to === 'string' ? to : '/');
  }, [navigate]);

  /** Re-reads the signed-in user's profile after it is saved. */
  const updateCurrentUser = useCallback((changes) => {
    setCurrentUser(user => (user ? { ...user, ...changes, profile: { ...user.profile, ...changes } } : user));
  }, []);

  /** Open the application form, sending visitors through login first and back afterwards. */
  const startApplication = useCallback((serviceName) => {
    const target = `/customer/applications/new?service=${encodeURIComponent(serviceName)}`;
    if (!currentUser) {
      navigate(`/login?next=${encodeURIComponent(target)}`, { state: { pendingService: serviceName } });
      return;
    }
    navigate(target);
  }, [currentUser, navigate]);

  const findService = useCallback((name) => {
    for (const category of serviceCatalog) {
      const service = category.services?.find(item => item.name === name);
      if (service) return service;
    }
    return { id: null, name };
  }, [serviceCatalog]);

  /** A visible service by its URL slug (or id), with its category; null if not found. */
  const findServiceBySlug = useCallback((slug) => {
    for (const category of serviceCatalog) {
      const service = category.services?.find(item => (item.slug || item.id) === slug || item.id === slug);
      if (service) return { service, category };
    }
    return null;
  }, [serviceCatalog]);

  const profile = useMemo(() => ({ ...(currentUser?.profile || {}), email: currentUser?.email || '' }), [currentUser]);

  const value = useMemo(() => ({
    authReady, currentUser, profile, updateCurrentUser,
    applications, applicationsLoaded, dataError, hasOlderApplications, loadOlderApplications,
    serviceCatalog, catalogSeeded, catalogLoaded, findService, findServiceBySlug, business,
    register, login, logout, startApplication,
  }), [authReady, currentUser, profile, updateCurrentUser, applications, applicationsLoaded, dataError, hasOlderApplications, loadOlderApplications, serviceCatalog, catalogSeeded, catalogLoaded, findService, findServiceBySlug, business, register, login, logout, startApplication]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside <AppProvider>');
  return context;
};
