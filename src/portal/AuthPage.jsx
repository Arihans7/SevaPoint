import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, FileCheck2, MessageCircle, ShieldCheck, UserRound } from 'lucide-react';
import Brand from '../components/Brand';
import ThemeToggle from '../components/ThemeToggle';
import { useApp } from '../context/AppContext';
import { sendPasswordReset } from '../services/authService';
import { friendlyError } from '../services/helpers';
import { safeNextPath } from '../lib/storage';
import OfflineBanner from '../components/OfflineBanner';
import usePageTitle from '../lib/usePageTitle';
import { isStaffRole } from '../lib/roles';
import { IS_PRODUCTION } from '../lib/appEnv';
import { MIN_PASSWORD, passwordProblem } from '../lib/password';

/** Login and registration. One login for everyone: admins go to the admin console, customers to their account. `mode` is 'login' | 'register'. */
export default function AuthPage({ mode }) {
  const { register, login, findService } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [authMessage, setAuthMessage] = useState(''); // problems (shown in red)
  const [authInfo, setAuthInfo] = useState(''); // good news (shown in blue)
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  usePageTitle(mode === 'register' ? 'Create account' : 'Login');

  const nextPath = safeNextPath(searchParams.get('next'));
  const pendingService = nextPath?.startsWith('/customer/applications/new')
    ? new URLSearchParams(nextPath.split('?')[1]).get('service')
    : null;
  // Why the visitor is here: friendly information, not an error.
  const notice = searchParams.get('reason') === 'idle'
    ? 'You were logged out because there was no activity for a while. Please log in again.'
    : (pendingService || location.state?.pendingService)
      // The name comes from the link, so it is shown only when it is one of our services.
      ? (findService(pendingService || location.state.pendingService).id
          ? `To apply for ${findService(pendingService || location.state.pendingService).name}, log in or create a free account. You will come straight back to the form.`
          : 'To continue with your application, log in or create a free account. You will come straight back to the form.')
      : '';
  const withNext = (path) => (nextPath ? `${path}?next=${encodeURIComponent(nextPath)}` : path);

  const finish = (fallback) => navigate(nextPath || fallback, { replace: true });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim().toLowerCase();
    const password = String(form.get('password') || '');

    if (mode === 'register') {
      const weak = passwordProblem(password);
      if (weak) { setAuthMessage(weak); return; }
      if (password !== String(form.get('confirmPassword') || '')) {
        setAuthMessage('Passwords do not match. Please try again.');
        return;
      }
      setBusy(true);
      const error = await register({
        fullName: String(form.get('fullName') || '').trim(),
        mobile: String(form.get('mobile') || '').trim(),
        email,
        password,
      });
      setBusy(false);
      if (error) { setAuthMessage(error); return; }
      finish('/customer/dashboard');
      return;
    }
    setBusy(true);
    const { error, user } = await login(email, password);
    setBusy(false);
    if (error) { setAuthMessage(error); return; }
    // Admins only follow an /admin link; customers never get sent into /admin.
    const isAdmin = isStaffRole(user.role);
    const allowedNext = nextPath && (isAdmin ? nextPath.startsWith('/admin') : !nextPath.startsWith('/admin'));
    navigate(allowedNext ? nextPath : (isAdmin ? '/admin/dashboard' : '/customer/dashboard'), { replace: true });
  };

  const handleForgotPassword = async (event) => {
    const email = String(event.currentTarget.form?.elements.email?.value || '').trim();
    if (!email) { setAuthMessage('Enter your email address above, then click “Forgot password?” again.'); return; }
    try {
      await sendPasswordReset(email);
      setAuthMessage('');
      setAuthInfo(`If an account exists for ${email}, a password reset link has been sent. Please check your inbox and spam folder.`);
    } catch (error) {
      setAuthMessage(friendlyError(error));
    }
  };

  const switchMode = (path) => { setAuthMessage(''); setAuthInfo(''); setShowPassword(false); navigate(withNext(path)); };

  return (
    <div className="auth-page sp-site">
      <div className="auth-topbar">
        <Brand />
        <div className="auth-topbar-actions">
          <ThemeToggle />
          <Link className="auth-back" to="/"><ArrowRight size={15}/> Back to website</Link>
        </div>
      </div>
      <div className="auth-layout">
        <section className="auth-welcome">
          <div className="auth-welcome-badge"><ShieldCheck size={15}/> Your digital service companion</div>
          <h1>{mode === 'register' ? <>Get started with<br/><span>SevaPoint.</span></> : <>Welcome back<br/><span>to SevaPoint.</span></>}</h1>
          <p>Keep your service journey organised. Create your account to prepare for applications, save your basic details and access your services in one place.</p>
          <div className="auth-benefits">
            <div><CheckCircle2 size={17}/><span>Explore services and application assistance</span></div>
            <div><CheckCircle2 size={17}/><span>Save your basic details for future forms</span></div>
            <div><CheckCircle2 size={17}/><span>Keep track of your service requests</span></div>
          </div>
          <div className="auth-help-card"><MessageCircle size={18}/><span><strong>Need help?</strong><small>Visit or contact the SevaPoint service centre.</small></span></div>
        </section>
        <section className="auth-card">
          <OfflineBanner />
          <div className="auth-card-mark"><UserRound size={21}/></div>
          <div className="eyebrow">{mode === 'register' ? 'Create your account' : 'Sign in'}</div>
          <h2>{mode === 'register' ? 'Create an account' : 'Sign in to continue'}</h2>
          <p className="auth-card-intro">{mode === 'register' ? 'A few details to get your SevaPoint account ready.' : 'Customers and SevaPoint staff sign in here with the same form.'}</p>
          {pendingService && <div className="auth-redirect-note"><FileCheck2 size={16}/><span>After signing in, you’ll continue to <strong>{pendingService}</strong>.</span></div>}
          <form className="auth-form" onSubmit={handleSubmit} key={mode}>
            {mode === 'register' && <>
              <label>Full name<input name="fullName" type="text" autoComplete="name" placeholder="Enter your full name" required minLength="2" maxLength="100"/></label>
              <label>Mobile number<input name="mobile" type="tel" autoComplete="tel" inputMode="numeric" pattern="[0-9+\(\) \-]{10,15}" maxLength="15" placeholder="Enter mobile number" required/></label>
            </>}
            <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></label>
            <label>Password<span className="auth-password-wrap"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} placeholder="Enter your password" required minLength={mode === 'register' ? MIN_PASSWORD : undefined}/><button type="button" className="auth-password-toggle" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>
            {mode === 'register' && <label>Confirm password<span className="auth-password-wrap"><input name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter your password" required minLength={mode === 'register' ? MIN_PASSWORD : undefined}/></span></label>}
            {mode === 'register' && <label className="auth-terms"><input name="acceptTerms" type="checkbox" required/><span>I agree to the <Link to="/terms" target="_blank" rel="noopener">Terms and Conditions</Link> and <Link to="/privacy-policy" target="_blank" rel="noopener">Privacy Policy</Link>.</span></label>}
            {mode === 'login' && <button className="auth-forgot" type="button" onClick={handleForgotPassword}>Forgot password?</button>}
            {authMessage
              ? <div className="auth-error" role="alert">{authMessage}</div>
              : (authInfo || notice) && <div className="auth-info" role="status">{authInfo || notice}</div>}
            <button className="button button-primary auth-submit" type="submit" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Login to account'} <ArrowRight size={16}/>
            </button>
          </form>
          <div className="auth-switch">
            {mode === 'register' ? 'Already have an account?' : 'New to SevaPoint?'}
            <button type="button" onClick={() => switchMode(mode === 'register' ? '/login' : '/register')}>
              {mode === 'register' ? 'Log in' : 'Create account'}
            </button>
          </div>
          {!IS_PRODUCTION && <p className="auth-demo-note">Development version: accounts are stored in the SevaPoint test system. Please do not enter real Aadhaar, PAN, bank or other sensitive information yet.</p>}
        </section>
      </div>
      <div className="auth-footer">© {new Date().getFullYear()} SevaPoint Digital Service Centre</div>
    </div>
  );
}
