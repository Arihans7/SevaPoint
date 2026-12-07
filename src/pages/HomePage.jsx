import React from 'react';
import usePageTitle from '../lib/usePageTitle';
import HeroSection from '../components/sections/HeroSection';
import ServicesMarquee from '../components/sections/ServicesMarquee';
import ServicesSection from '../components/sections/ServicesSection';
import UpdatesSection from '../components/sections/UpdatesSection';
import ProcessSection from '../components/sections/ProcessSection';
import ToolsSection from '../components/sections/ToolsSection';
import WhyChooseSection from '../components/sections/WhyChooseSection';
import AboutBand from '../components/sections/AboutBand';
import FaqPreview from '../components/sections/FaqPreview';
import ContactSection from '../components/sections/ContactSection';

/** Home page, in the order of the approved design (webpage/index.html). */
export default function HomePage() {
  usePageTitle(null, 'SevaPoint Digital Service Centre — assistance with online applications, government forms and everyday digital services.');
  return (
    <>
      <HeroSection />
      <ServicesMarquee />
      <ServicesSection />
      <UpdatesSection limit={4} />
      <ProcessSection />
      <ToolsSection />
      <WhyChooseSection />
      <AboutBand />
      <FaqPreview />
      <ContactSection />
    </>
  );
}
