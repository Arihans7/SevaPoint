import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { iconForName } from '../data/services';
import * as authService from '../services/authService';
import { defaultCatalog, watchCatalog } from '../services/catalogService';
import { watchAllApplications, watchCustomerApplications } from '../services/applicationService';
import { logAction } from '../services/auditService';
import { friendlyError } from '../services/helpers';

const AppContext = createContext(null);

const withIcons = (categories) => categories.map(category => ({ ...category, icon: iconForName(category.iconName) }));

export function AppProvider({ children }) {
  const navigate = useNavigate();
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [serviceCatalog, setServiceCatalog] = useState(() => withIcons(defaultCatalog()));
  const [catalogSeeded, setCatalogSeeded] = useState(false);
  const [applications, setApplications] = useState([]);
  const [dataError, setDataError] = useState('');
  // While registering, the auth listener fires before users/{uid} exists; ignore it until register() finishes.
  const registering = useRef(false);

  // Login state
  useEffect(() => authService.watchAuth((user) => {
    if (!registering.current) setCurrentUser(user);
    setAuthReady(true);
  }), []);

  // Service catalogue (public)
  useEffect(() => watchCatalog(
    ({ categories, seeded }) => { setServiceCatalog(withIcons(categories)); setCatalogSeeded(seeded); },
    (error) => console.warn('Catalogue could not be loaded; showing built-in list.', error),
  ), []);

  // Applications: the customer's own, or all of them for the admin
  useEffect(() => {
    setApplications([]);
    if (!currentUser) return undefined;
    const onError = (error) => setDataError(friendlyError(error));
    return currentUser.role === 'admin'
      ? watchAllApplications(setApplications, onError)
      : watchCustomerApplications(currentUser.uid, setApplications, onError);
  }, [currentUser?.uid, currentUser?.role]);

  /** Each returns an error message, or null on success. */
  const register = useCallback(async (fields) => {
    registering.current = true;
    try { setCurrentUser(await authService.register(fields)); return null; } catch (error) { return friendlyError(error); } finally { registering.current = false; }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const user = await authService.login(email, password);
      setCurrentUser(user);
      logAction(user, 'auth.login');
      return null;
    } catch (error) { return friendlyError(error); }
  }, []);

  const adminLogin = useCallback(async (email, password) => {
    try {
      const user = await authService.login(email, password);
      if (user.role !== 'admin') {
        await authService.logout();
        return 'This account does not have administrator access.';
      }
      setCurrentUser(user);
      logAction(user, 'auth.admin_login');
      return null;
    } catch (error) { return friendlyError(error); }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setCurrentUser(null);
    navigate('/');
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

  const profile = useMemo(() => ({ ...(currentUser?.profile || {}), email: currentUser?.email || '' }), [currentUser]);

  const value = useMemo(() => ({
    authReady, currentUser, profile, updateCurrentUser,
    applications, dataError,
    serviceCatalog, catalogSeeded, findService,
    register, login, adminLogin, logout, startApplication,
  }), [authReady, currentUser, profile, updateCurrentUser, applications, dataError, serviceCatalog, catalogSeeded, findService, register, login, adminLogin, logout, startApplication]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside <AppProvider>');
  return context;
};
