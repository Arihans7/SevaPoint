import React, { useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { servicePath } from '../lib/format';

/** Search box with live suggestions. Enter opens /services?q=…, a suggestion opens the service page. */
export default function ServiceSearch({ className = '', placeholder = 'Find a service or application' }) {
  const { serviceCatalog } = useApp();
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const suggestions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle.length < 2) return [];
    return serviceCatalog
      .flatMap(group => (group.services || []).map(service => ({ service, group })))
      .filter(({ service, group }) => `${service.name} ${group.title} ${group.tag || ''}`.toLowerCase().includes(needle))
      // Names that start with the search come first.
      .sort((a, b) => Number(!a.service.name.toLowerCase().startsWith(needle)) - Number(!b.service.name.toLowerCase().startsWith(needle)))
      .slice(0, 6);
  }, [query, serviceCatalog]);

  const showList = open && query.trim().length >= 2;

  const submit = (event) => {
    event.preventDefault();
    if (active >= 0 && suggestions[active]) { navigate(servicePath(suggestions[active].service)); return; }
    const value = query.trim();
    navigate(value ? `/services?q=${encodeURIComponent(value)}` : '/services');
  };

  const onKeyDown = (event) => {
    if (!showList || !suggestions.length) return;
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive(index => (index + 1) % suggestions.length); }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActive(index => (index <= 0 ? suggestions.length - 1 : index - 1)); }
    if (event.key === 'Escape') { setOpen(false); setActive(-1); }
  };

  return (
    <form className={`service-search ${className}`} role="search" onSubmit={submit}>
      <Search size={20} className="service-search-icon" />
      <input
        value={query}
        onChange={event => { setQuery(event.target.value); setOpen(true); setActive(-1); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label="Search services"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
      />
      <button type="submit" className="ui-btn ui-btn--primary service-search-go" aria-label="Find service"><Search size={18} /><span>Find service</span></button>
      {showList && (
        <ul className="service-search-list" id={listId} role="listbox">
          {suggestions.map(({ service, group }, index) => (
            <li key={service.id} id={`${listId}-${index}`} role="option" aria-selected={index === active}>
              <button type="button" className={index === active ? 'active' : ''} onMouseDown={event => event.preventDefault()} onClick={() => navigate(servicePath(service))}>
                <span><strong>{service.name}</strong><small>{group.title}</small></span><ArrowUpRight size={14} />
              </button>
            </li>
          ))}
          {!suggestions.length && <li className="service-search-empty">No matching service. Press Enter to search all services.</li>}
          {suggestions.length > 0 && <li className="service-search-all"><button type="button" onMouseDown={event => event.preventDefault()} onClick={submit}>See all results for “{query.trim()}”</button></li>}
        </ul>
      )}
    </form>
  );
}
