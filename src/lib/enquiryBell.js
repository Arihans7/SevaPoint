/**
 * Enquiries for the admin notification bell: new ones first, then replied ones still open,
 * each kept newest first (the order watchEnquiries gives). Closed enquiries are left out.
 */
export function bellEnquiries(enquiries, max = 6) {
  const list = enquiries || [];
  return [
    ...list.filter(item => item.status === 'New'),
    ...list.filter(item => item.status === 'Replied'),
  ].slice(0, max);
}
