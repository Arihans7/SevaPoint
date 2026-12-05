import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Clock3, FileCheck2, FileText, MessageCircle, ScanLine, Search, ShieldCheck, Zap } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="hero section" id="home">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-icon"><Zap size={14}/></span> Fast, friendly & local digital assistance</div>
          <h1>Your online work,<br/><span>made simpler.</span></h1>
          <p className="hero-lead">From government forms to document services, get practical help with everyday digital work — all in one convenient place.</p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/services">Explore services <ArrowRight size={17}/></Link>
            <Link className="button button-outline" to="/contact"><MessageCircle size={16}/> Contact the centre</Link>
          </div>
          <div className="trust-row">
            <div className="trust-icon"><ShieldCheck size={18}/></div>
            <div><strong>Guidance you can count on</strong><span>Clear steps. Document support. Local assistance.</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="service-desk">
            <div className="desk-heading">
              <div><span className="desk-kicker">SEVAPOINT SERVICE DESK</span><h3>What can we help<br/>you with today?</h3></div>
              <div className="desk-mark"><FileCheck2 size={22}/></div>
            </div>
            <div className="desk-search"><Search size={16}/><span>Find a service or application</span></div>
            <div className="desk-list">
              <Link to="/services" className="desk-row"><span className="desk-row-icon"><FileText size={17}/></span><span><strong>Government applications</strong><small>Forms, schemes & certificates</small></span><ArrowUpRight size={16}/></Link>
              <Link to="/notices" className="desk-row"><span className="desk-row-icon amber"><BriefcaseBusiness size={17}/></span><span><strong>Jobs & examination forms</strong><small>Recruitment and application support</small></span><ArrowUpRight size={16}/></Link>
              <Link to="/services" className="desk-row"><span className="desk-row-icon blue"><ScanLine size={17}/></span><span><strong>Document services</strong><small>Print, scan, photo & PDF</small></span><ArrowUpRight size={16}/></Link>
            </div>
            <div className="desk-footer"><span className="desk-live"></span><span>Local assistance, in person</span><span className="desk-hours"><Clock3 size={13}/> Mon–Sat</span></div>
          </div>
          <div className="hero-note"><span className="note-star"><ShieldCheck size={19}/></span><div><strong>Clear help, without the guesswork.</strong><span>Confirm requirements before you apply.</span></div></div>
        </div>
      </div>
      <div className="container hero-bottom"><span>ASSISTANCE FOR</span><div>Individuals <i/> Students <i/> Job seekers <i/> Families <i/> Local businesses</div><Link to="/services">Find your service <ArrowRight size={14}/></Link></div>
    </section>
  );
}
