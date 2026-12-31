import { addUtcDays } from './membership-dates';

/**
 * Chains a renewal from the current membership's `endDate` when it hasn't
 * expired yet (no remaining days are lost), or from `now` when it already
 * has.
 */
export function computeRenewalStartDate(currentEndDate: Date, now: Date): Date {
  return currentEndDate.getTime() > now.getTime() ? currentEndDate : now;
}

export function computeMembershipEndDate(startDate: Date, durationDays: number): Date {
  return addUtcDays(startDate, durationDays);
}
