// The services a signed-in customer can apply for from the app: open and visible only,
// grouped by category, filtered by a search word. Empty groups are dropped.

/** @returns {Array<{ id, title, services: object[] }>} */
export function applyCatalog(catalog, query = '') {
  const needle = String(query).trim().toLowerCase();
  return (catalog || [])
    .map(group => ({
      ...group,
      services: (group.services || []).filter(service => service.isOpen !== false && service.isVisible !== false
        && (!needle || `${service.name} ${service.shortDescription || ''} ${group.title || ''}`.toLowerCase().includes(needle))),
    }))
    .filter(group => group.services.length > 0);
}
