import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, MapPin, Menu, MessageCircle, X } from 'lucide-react';
import Brand from './Brand';
import ThemeToggle from './ThemeToggle';
import { isPlaceholder, whatsappLink } from '../lib/business';
import { useApp } from '../context/AppContext';
import { safeExternalUrl } from '../lib/safeUrl';
import { isStaffRole } from '../lib/roles';

const navItems = [
  { to: '/services', label: 'Services' },
  { to: '/notices', label: 'Jobs & Forms' },
  { to: '/#tools', label: 'Digital Tools' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

/** Public website shell: top strip, header, footer and floating helpers around each page. */
export default function Layout() {
  const { currentUser, business: site } = useApp();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickContactOpen, setQuickContactOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  useEffect(() => { setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const accountPath = currentUser ? (isStaffRole(currentUser.role) ? '/admin/dashboard' : '/customer/dashboard') : '/login';
  const closeMenu = () => setMenuOpen(false);
  const wa = whatsappLink(site.whatsapp, 'Hello SevaPoint, I need help with a service.');

  return (
    <div className="sp-site">
      <a className="sp-skip" href="#main">Skip to content</a>
      <div className="sp-strip">
        <div className="sp-wrap">
          <span>Your neighbourhood digital service desk in {site.city || 'Amravati'}</span>
          <span><b>{site.hours}</b>{site.sundayNote ? `, ${site.sundayNote}` : ''}</span>
        </div>
      </div>
      <header className="sp-header">
        <div className="sp-wrap">
          <Brand onClick={closeMenu} />
          <nav className={menuOpen ? 'sp-nav open' : 'sp-nav'} id="sp-nav" aria-label="Main">
            {navItems.map(item => (
              item.to.includes('#')
                ? <Link key={item.to} to={item.to} onClick={closeMenu}>{item.label}</Link>
                : <NavLink key={item.to} to={item.to} onClick={closeMenu}>{item.label}</NavLink>
            ))}
          </nav>
          <div className="sp-header-actions">
            <ThemeToggle />
            <Link className="ui-btn ui-btn--outline sp-login" to={accountPath}>{currentUser ? 'My account' : 'Login'}</Link>
            <Link className="ui-btn ui-btn--primary sp-enquire" to="/contact#enquiry">Send an enquiry</Link>
          </div>
          <button type="button" className="sp-menu-btn" onClick={() => setMenuOpen(open => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="sp-nav">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </header>

      <main id="main">
        <Outlet />
      </main>

      <footer className="sp-footer">
        <div className="sp-wrap sp-footer-grid">
          <div>
            <Brand />
            <p>Your local starting point for online applications, document services and everyday digital work.</p>
          </div>
          <div><h4>Explore</h4><ul><li><Link to="/services">Services</Link></li><li><Link to="/notices">Jobs &amp; Forms</Link></li><li><Link to="/#tools">Digital tools</Link></li><li><Link to="/about">About us</Link></li><li><Link to="/faq">FAQ</Link></li></ul></div>
          <div><h4>Get in touch</h4><ul><li><Link to="/contact">Contact the centre</Link></li><li><Link to="/contact#enquiry">Send an enquiry</Link></li>{site.mapUrl && <li><a href={safeExternalUrl(site.mapUrl) || undefined} target="_blank" rel="noopener noreferrer">Get directions</a></li>}{wa && <li><a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}</ul></div>
          <div><h4>Opening hours</h4><ul><li>{site.hoursShort || site.hours}</li>{site.sundayNote && <li>{site.sundayNote}</li>}{site.shortAddress && !isPlaceholder(site.shortAddress) && <li>{site.shortAddress}</li>}</ul></div>
        </div>
        <div className="sp-wrap sp-footer-bottom">
          <span>© {new Date().getFullYear()} {site.name}. A private service centre, not a government office.</span>
          <nav aria-label="Policies"><Link to="/privacy-policy">Privacy policy</Link><Link to="/terms">Terms</Link><Link to="/refund-policy">Refund policy</Link></nav>
        </div>
      </footer>

      <div className="floating-contact">
        {quickContactOpen && (
          <div className="quick-contact-panel">
            <div className="quick-contact-heading">
              <h3>Need a hand?</h3>
              <button type="button" className="quick-contact-close" onClick={() => setQuickContactOpen(false)} aria-label="Close contact options"><X size={17} /></button>
            </div>
            <Link to="/contact#enquiry" className="quick-contact-option" onClick={() => setQuickContactOpen(false)}>
              <span className="quick-contact-icon"><MessageCircle size={18} /></span>
              <span><strong>Send an enquiry</strong><small>Tell us what you need help with</small></span><ArrowUpRight size={16} />
            </Link>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="quick-contact-option">
                <span className="quick-contact-icon"><MessageCircle size={18} /></span>
                <span><strong>WhatsApp us</strong><small>Quick questions, quick replies</small></span><ArrowUpRight size={16} />
              </a>
            )}
            <a href={safeExternalUrl(site.mapUrl) || undefined} target="_blank" rel="noopener noreferrer" className="quick-contact-option">
              <span className="quick-contact-icon"><MapPin size={18} /></span>
              <span><strong>Get directions</strong><small>Find our centre in {site.city}</small></span><ArrowUpRight size={16} />
            </a>
          </div>
        )}
        <button type="button" className={`floating-contact-button ${quickContactOpen ? 'is-open' : ''}`} onClick={() => setQuickContactOpen(open => !open)} aria-expanded={quickContactOpen} aria-label={quickContactOpen ? 'Close contact options' : 'Open contact options'}>
          {quickContactOpen ? <X size={22} /> : <MessageCircle size={22} />}<span>{quickContactOpen ? 'Close' : 'Need help?'}</span>
        </button>
      </div>
      {showBackToTop && <button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Scroll to top"><ArrowUp size={19} /></button>}
    </div>
  );
}
