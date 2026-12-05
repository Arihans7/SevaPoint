import React from 'react';
import usePageTitle from '../lib/usePageTitle';
import ServicesSection from '../components/sections/ServicesSection';

export default function ServicesPage() {
  usePageTitle('Services', 'Browse SevaPoint services: government forms, certificates, ID services, recruitment forms, scholarships and document services.');
  return <ServicesSection />;
}
