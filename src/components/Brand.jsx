import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

/** SevaPoint logo + wordmark. `subtitle` is the small caps line next to the name. */
export default function Brand({ to = '/', subtitle = 'DIGITAL SERVICE CENTRE', className = '', onClick }) {
  return (
    <Link className={`brand ${className}`.trim()} to={to} aria-label="SevaPoint home" onClick={onClick}>
      <span className="brand-mark"><Sparkles size={20}/></span>
      <span>Seva<span>Point</span><small> {subtitle}</small></span>
    </Link>
  );
}
