import { useMemo } from 'react';
import { useApp } from '../context/AppContext';

/** Processing days of each service (for overdue), looked up by service id, then by name. */
export default function useProcessingDays() {
  const { serviceCatalog } = useApp();
  return useMemo(() => {
    const byId = new Map();
    const byName = new Map();
    serviceCatalog.forEach(group => (group.services || []).forEach(service => {
      if (service.id) byId.set(service.id, service.processingDays);
      byName.set(service.name, service.processingDays);
    }));
    return (application) => byId.get(application.serviceId) ?? byName.get(application.service) ?? null;
  }, [serviceCatalog]);
}
