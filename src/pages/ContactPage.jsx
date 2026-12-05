import React from 'react';
import usePageTitle from '../lib/usePageTitle';
import ContactSection from '../components/sections/ContactSection';

export default function ContactPage() {
  usePageTitle('Contact Us', 'Contact SevaPoint Digital Service Centre — address, phone, opening hours and enquiry form.');
  return <ContactSection />;
}
