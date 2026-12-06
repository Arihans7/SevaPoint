// Working days for the overdue check (PRD A-15).
// - The centre works Monday to Saturday: Sundays are skipped.
// - Holidays from Admin → Settings → Holidays are skipped. Each line starts with a date:
//     "26 Jan – Republic Day"         → every year
//     "8 Nov 2026 – Diwali"           → that year only
//     "8-10 Nov 2026 – Diwali"        → a range
//     "2026-11-08 Diwali"             → ISO date also works
//   Lines that do not start with a date are only shown on the website.
// - Days the application spent waiting for the customer ("Action required") do not count.

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAY_MS = 24 * 60 * 60 * 1000;
const pad = (n) => String(n).padStart(2, '0');
const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const endOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
const keyOf = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Holiday lines → { yearly: Set('MM-DD'), dated: Set('YYYY-MM-DD'), notDates: [lines] }. */
export function parseHolidays(lines = []) {
  const yearly = new Set();
  const dated = new Set();
  const notDates = [];
  (lines || []).forEach(raw => {
    const line = String(raw || '').trim();
    if (!line) return;
    const iso = line.match(/^(\d{4})-(\d{2})-(\d{2})\b/);
    if (iso) { dated.add(`${iso[1]}-${iso[2]}-${iso[3]}`); return; }
    const m = line.match(/^(\d{1,2})(?:\s*(?:-|–|to)\s*(\d{1,2}))?\s+([A-Za-z]{3,9})\.?,?(?:\s+(\d{4}))?\b/);
    const month = m ? MONTHS.indexOf(m[3].slice(0, 3).toLowerCase()) : -1;
    if (!m || month < 0) { notDates.push(line); return; }
    const from = Number(m[1]);
    const to = Math.max(from, Number(m[2] || m[1]));
    if (from < 1 || to > 31) { notDates.push(line); return; }
    for (let day = from; day <= to; day += 1) {
      if (m[4]) dated.add(`${m[4]}-${pad(month + 1)}-${pad(day)}`);
      else yearly.add(`${pad(month + 1)}-${pad(day)}`);
    }
  });
  return { yearly, dated, notDates };
}

export function isHoliday(date, holidays) {
  if (!holidays) return false;
  const key = keyOf(date);
  return holidays.dated.has(key) || holidays.yearly.has(key.slice(5));
}

/** Monday–Saturday and not a holiday. */
export const isWorkingDay = (date, holidays) => date.getDay() !== 0 && !isHoliday(date, holidays);

/** True when the application was waiting for the customer at the end of this day. */
function pausedOn(date, pauses) {
  const end = endOfDay(date).getTime();
  return pauses.some(({ from, to }) => from <= end && (to === null || to > end));
}

const toTime = (value) => (value instanceof Date ? value.getTime() : typeof value === 'number' ? value : null);

/** The application's pauses as [{ from, to }] in milliseconds; an open pause has to = null. */
export function pausesOf(application) {
  const list = (application.pauses || [])
    .map(item => ({ from: toTime(item?.from), to: toTime(item?.to) }))
    .filter(item => item.from !== null && item.to !== null && item.to > item.from);
  const open = toTime(application.pausedAt);
  if (open !== null) list.push({ from: open, to: null });
  return list;
}

/**
 * The last working day to finish the work: `days` working days after `start`, not counting
 * Sundays, holidays and days paused. The submission day itself is not counted.
 */
export function addWorkingDays(start, days, { holidays, pauses = [] } = {}) {
  let date = startOfDay(start);
  let counted = 0;
  for (let guard = 0; guard < 800 && counted < days; guard += 1) {
    date = new Date(date.getTime() + DAY_MS + 2 * 60 * 60 * 1000); // +1 day, safe across DST
    date = startOfDay(date);
    if (isWorkingDay(date, holidays) && !pausedOn(date, pauses)) counted += 1;
  }
  return date;
}

/** Working days from `start` to `end` (not counting start), for "x working days late". */
export function workingDaysBetween(start, end, { holidays, pauses = [] } = {}) {
  let date = startOfDay(start);
  const last = startOfDay(end).getTime();
  let count = 0;
  for (let guard = 0; guard < 800 && date.getTime() < last; guard += 1) {
    date = startOfDay(new Date(date.getTime() + DAY_MS + 2 * 60 * 60 * 1000));
    if (isWorkingDay(date, holidays) && !pausedOn(date, pauses)) count += 1;
  }
  return count;
}

export { startOfDay, endOfDay };
