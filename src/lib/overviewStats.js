// Numbers for the admin overview (T-33), worked out from the applications already loaded (every open one
// plus the newest page), so they cost no extra reads.

export const startOfToday = (now = new Date()) => new Date(now.getFullYear(), now.getMonth(), now.getDate());
/** Monday 00:00 of this week. */
export function startOfWeek(now = new Date()) {
  const day = startOfToday(now);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day;
}

const submittedAt = (item) => item.submittedAt || item.createdAt || null;

/** The `count` services with the most requests submitted since `since`, as [{ name, count }]. */
export function topServices(applications, since, count = 5) {
  const totals = new Map();
  for (const item of applications) {
    const date = submittedAt(item);
    if (item.status === 'Draft' || !(date instanceof Date) || date < since || !item.service) continue;
    totals.set(item.service, (totals.get(item.service) || 0) + 1);
  }
  return [...totals].map(([name, total]) => ({ name, count: total }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, count);
}
