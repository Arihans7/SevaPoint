// Small helpers for showing business details safely.

/** True when a value is still a [placeholder] or empty. */
export const isPlaceholder = (value) => !value || /\[[^\]]+\]/.test(String(value));

/** wa.me link for a 10-digit Indian mobile, or null. */
export const whatsappLink = (number, text = '') => (/^\d{10}$/.test(String(number || '')) ? `https://wa.me/91${number}${text ? `?text=${encodeURIComponent(text)}` : ''}` : null);

/** tel: link from a phone string, or null for placeholders. */
export const phoneLink = (phone) => {
  if (isPlaceholder(phone)) return null;
  const digits = String(phone).replace(/[^\d+]/g, '');
  return digits.length >= 10 ? `tel:${digits}` : null;
};

/** Google Maps embed URL (no API key needed), or null when there is no real address yet. */
export const mapEmbedUrl = (business) => {
  const query = business.mapEmbedQuery || (isPlaceholder(business.address) ? '' : business.address);
  return query ? `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed` : null;
};
