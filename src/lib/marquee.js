/**
 * Service names for the home page's moving rows, shared out one by one over `rowCount` rows
 * so each row mixes categories. Hidden services, blank names and repeats are left out.
 */
export function marqueeRows(catalog, rowCount = 2) {
  const names = [];
  const seen = new Set();
  for (const group of catalog || []) {
    for (const service of group.services || []) {
      const name = String(service.name || '').trim();
      if (!name || service.isVisible === false || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      names.push(name);
    }
  }
  const rows = Array.from({ length: rowCount }, () => []);
  names.forEach((name, index) => rows[index % rowCount].push(name));
  return rows.filter(row => row.length);
}
