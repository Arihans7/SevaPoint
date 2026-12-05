import React from 'react';
import usePageTitle from '../lib/usePageTitle';
import UpdatesSection from '../components/sections/UpdatesSection';

export default function NoticesPage() {
  usePageTitle('Notices & Jobs', 'Latest recruitment, examination and scholarship notices. Always verify dates with the official source.');
  return <UpdatesSection />;
}
