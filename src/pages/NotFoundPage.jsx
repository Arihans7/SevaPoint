import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import usePageTitle from '../lib/usePageTitle';

export default function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <section className="section not-found">
      <div className="container not-found-inner">
        <div className="eyebrow">Error 404</div>
        <h1 className="info-title">This page could not be found.</h1>
        <p>The link may be old or mistyped. You can browse our services or go back to the home page.</p>
        <div className="hero-actions">
          <Link className="button button-primary" to="/services">Browse services <ArrowRight size={16}/></Link>
          <Link className="button button-outline" to="/">Go to home page</Link>
        </div>
      </div>
    </section>
  );
}
