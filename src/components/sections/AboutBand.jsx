import React from 'react';
import { Sparkles } from 'lucide-react';

export default function AboutBand() {
  return (
    <section className="section about-band" id="about">
      <div className="container about-inner"><div className="about-symbol"><Sparkles size={30}/></div><div><div className="eyebrow">LOCAL SUPPORT, HUMAN APPROACH</div><h2>Digital services should feel<br/>a little less complicated.</h2></div><p>SevaPoint is designed to be a helpful local starting point for online applications, document services and everyday digital work. We’ll keep the guidance clear and the next step simple.</p></div>
    </section>
  );
}
