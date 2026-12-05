import React from 'react';
import usePageTitle from '../lib/usePageTitle';
import HeroSection from '../components/sections/HeroSection';
import ServicesSection from '../components/sections/ServicesSection';
import PopularServices from '../components/sections/PopularServices';
import WhyChooseSection from '../components/sections/WhyChooseSection';
import UpdatesSection from '../components/sections/UpdatesSection';
import ToolsSection from '../components/sections/ToolsSection';
import ProcessSection from '../components/sections/ProcessSection';
import AboutBand from '../components/sections/AboutBand';
import ContactSection from '../components/sections/ContactSection';

export default function HomePage() {
  usePageTitle(null, 'SevaPoint Digital Service Centre — assistance with online applications, government forms and everyday digital services.');
  return (
    <>
      <HeroSection />
      <PopularServices />
      <ServicesSection />
      <UpdatesSection limit={4} />
      <ToolsSection />
      <WhyChooseSection />
      <ProcessSection />
      <AboutBand />
      <ContactSection />
    </>
  );
}
