// Admin lists load every open item plus one page of the newest items, so the
// dashboard counts stay right without reading the whole collection each time.

const time = (item) => (item?.createdAt instanceof Date ? item.createdAt.getTime() : -Infinity);

/** One list from `open` and `recent` (no duplicates; the `recent` copy wins), newest first. */
export function mergeNewestFirst(open = [], recent = []) {
  const byId = new Map();
  for (const item of [...open, ...recent]) byId.set(item.id, item);
  return [...byId.values()].sort((a, b) => time(b) - time(a));
}
