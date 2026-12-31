import { addUtcDays } from './membership-dates';

export function extendEndDateByFreezeDays(endDate: Date, freezeDays: number): Date {
  return addUtcDays(endDate, freezeDays);
}

export function exceedsFreezeLimit(
  freezeDaysUsed: number,
  requestedDays: number,
  freezeDaysAllowed: number,
): boolean {
  return freezeDaysUsed + requestedDays > freezeDaysAllowed;
}
