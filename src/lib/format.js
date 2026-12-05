// Display helpers shared by public pages.

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });

/** ₹ amount for display, or null when the amount is not set (null/undefined/''). */
export const formatRupees = (amount) => {
  if (amount === null || amount === undefined || amount === '') return null;
  const value = Number(amount);
  return Number.isFinite(value) ? rupees.format(value) : null;
};

/** URL of a service's detail page. */
export const servicePath = (service) => `/services/${service.slug || service.id}`;

/** URL of a category page. */
export const categoryPath = (category) => `/categories/${category.slug || category.id}`;
