import React from 'react';
import usePageTitle from '../lib/usePageTitle';
import AboutBand from '../components/sections/AboutBand';
import ProcessSection from '../components/sections/ProcessSection';

export default function AboutPage() {
  usePageTitle('About Us', 'About SevaPoint Digital Service Centre — local help with online applications and document services.');
  return (
    <>
      <AboutBand />
      <ProcessSection />
    </>
  );
}
