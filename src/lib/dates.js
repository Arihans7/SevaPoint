// Friendly date-times for the whole app: "Today, 10:15 am", "Yesterday, 6:05 pm", "27 Nov 2026, 9:00 am".
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const clock = (date) => {
  const h = date.getHours();
  return `${h % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};

/** Date → short readable text; anything that is not a valid Date → "—". */
export function formatDateTime(date, now = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '—';
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
  if (sameDay(date, now)) return `Today, ${clock(date)}`;
  if (sameDay(date, yesterday)) return `Yesterday, ${clock(date)}`;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${clock(date)}`;
}
