import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Clock3, MapPin, Menu, MessageCircle, UserRound, X } from 'lucide-react';
import Brand from './Brand';
import { whatsappLink } from '../lib/business';
import { useApp } from '../context/AppContext';

const navItems = [
  { to: '/services', label: 'Services' },
  { to: '/notices', label: 'Jobs & Forms' },
  { to: '/#tools', label: 'Digital Tools' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

/** Public website shell: top strip, header, footer and floating helpers around each page. */
export default function Layout() {
  const { currentUser, business: site } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickContactOpen, setQuickContactOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const accountPath = currentUser ? (currentUser.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard') : '/login';
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell">
      <div className="top-strip">
        <div className="container top-inner"><span><span className="live-dot" /> Your neighbourhood digital service desk</span><span className="top-hours"><Clock3 size={13}/> {site.hours} <span className="top-sep">|</span> {site.sundayNote}</span></div>
      </div>
      <header className="header">
        <div className="container nav-wrap">
          <Brand onClick={closeMenu} />
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button>
          <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
            {navItems.map(item => (
              item.to.includes('#')
                ? <Link key={item.to} to={item.to} onClick={closeMenu}>{item.label}</Link>
                : <NavLink key={item.to} to={item.to} onClick={closeMenu}>{item.label}</NavLink>
            ))}
          </nav>
          <Link className="button button-dark nav-cta account-cta" to={accountPath}>
            {currentUser ? 'My Account' : 'User Login'} <UserRound size={16}/>
          </Link>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="footer"><div className="container"><div className="footer-main">
        <div className="footer-brand"><Brand className="brand-footer" /><p>Your local starting point for online applications, document services and everyday digital work.</p><div className="footer-pill"><span/> Local service. Clear guidance.</div></div>
        <div className="footer-links"><h4>EXPLORE</h4><Link to="/services">Services</Link><Link to="/notices">Jobs & Forms</Link><Link to="/#tools">Digital Tools</Link><Link to="/about">About us</Link><Link to="/faq">FAQ</Link></div>
        <div className="footer-links"><h4>GET IN TOUCH</h4><Link to="/contact">Contact the centre</Link><Link to="/contact">Opening hours</Link><a href={site.mapUrl} target="_blank" rel="noopener noreferrer">Get directions</a><Link to="/contact#enquiry">Send an enquiry</Link></div>
        <div className="footer-contact"><h4>VISIT OR CALL</h4><p><MapPin size={15}/> {site.shortAddress}</p><p><MessageCircle size={15}/> {site.whatsapp}</p><p><Clock3 size={15}/> {site.hoursShort}</p></div>
      </div><div className="footer-bottom"><span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span><span className="footer-legal"><Link to="/privacy-policy">Privacy policy</Link> · <Link to="/terms">Terms</Link> · <Link to="/refund-policy">Refund policy</Link> <i/> Built to make digital tasks simpler.</span></div></div></footer>

      <div className="floating-contact">
        {quickContactOpen && (
          <div className="quick-contact-panel">
            <div className="quick-contact-heading">
              <div><span className="eyebrow">NEED A HAND?</span><h3>Let’s make it simple.</h3></div>
              <button type="button" className="quick-contact-close" onClick={() => setQuickContactOpen(false)} aria-label="Close contact options"><X size={17} /></button>
            </div>
            <Link to="/contact#enquiry" className="quick-contact-option" onClick={() => setQuickContactOpen(false)}>
              <span className="quick-contact-icon"><MessageCircle size={18} /></span>
              <span><strong>Send an enquiry</strong><small>Tell us what you need help with</small></span><ArrowUpRight size={16} />
            </Link>
            {whatsappLink(site.whatsapp) && (
              <a href={whatsappLink(site.whatsapp, 'Hello SevaPoint, I need help with a service.')} target="_blank" rel="noopener noreferrer" className="quick-contact-option">
                <span className="quick-contact-icon"><MessageCircle size={18} /></span>
                <span><strong>WhatsApp us</strong><small>Quick questions, quick replies</small></span><ArrowUpRight size={16} />
              </a>
            )}
            <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className="quick-contact-option">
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
