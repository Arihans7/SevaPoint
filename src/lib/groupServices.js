/**
 * Services page: puts a (filtered, sorted) list of services under their category headings,
 * categories in catalogue order, keeping each list's own order. Empty categories are left out.
 */
export function groupServices(services, catalog) {
  const byId = new Map((catalog || []).map(group => [group.id, { category: group, services: [] }]));
  for (const service of services) byId.get(service.category?.id)?.services.push(service);
  return [...byId.values()].filter(group => group.services.length);
}
