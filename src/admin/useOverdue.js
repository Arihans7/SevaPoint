import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { dueDate, isOverdue, isPaused, workingDaysLate } from '../services/applicationService';
import { parseHolidays } from '../lib/workingDays';
import useProcessingDays from './useProcessingDays';

/**
 * Overdue helpers for admin pages, using each service's processing days and the holidays from
 * Admin → Settings: { dueFor(app), overdue(app), lateBy(app), paused(app), daysFor(app) }.
 */
export default function useOverdue() {
  const { business } = useApp();
  const daysFor = useProcessingDays();
  const holidaysKey = (business?.holidays || []).join('\n');
  // eslint-disable-next-line react-hooks/exhaustive-deps -- holidaysKey stands for business.holidays
  const holidays = useMemo(() => parseHolidays(business?.holidays || []), [holidaysKey]);
  return useMemo(() => ({
    daysFor,
    dueFor: (app) => dueDate(app, daysFor(app), holidays),
    overdue: (app) => isOverdue(app, daysFor(app), holidays),
    lateBy: (app) => workingDaysLate(app, daysFor(app), holidays),
    paused: (app) => isPaused(app),
  }), [daysFor, holidays]);
}
