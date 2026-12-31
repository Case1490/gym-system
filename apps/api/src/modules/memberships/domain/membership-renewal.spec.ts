import { describe, expect, it } from 'vitest';

import { computeMembershipEndDate, computeRenewalStartDate } from './membership-renewal';

describe('computeRenewalStartDate', () => {
  it('chains from the current endDate when it has not expired yet (no days lost)', () => {
    const now = new Date('2027-01-10T00:00:00.000Z');
    const currentEndDate = new Date('2027-01-20T00:00:00.000Z');

    expect(computeRenewalStartDate(currentEndDate, now)).toEqual(currentEndDate);
  });

  it('starts from now when the current membership already expired', () => {
    const now = new Date('2027-01-10T00:00:00.000Z');
    const currentEndDate = new Date('2027-01-01T00:00:00.000Z');

    expect(computeRenewalStartDate(currentEndDate, now)).toEqual(now);
  });

  it('starts from now when the current membership expires exactly at this instant', () => {
    const now = new Date('2027-01-10T00:00:00.000Z');

    expect(computeRenewalStartDate(now, now)).toEqual(now);
  });
});

describe('computeMembershipEndDate', () => {
  it('adds the plan duration in whole days', () => {
    const startDate = new Date('2027-01-20T00:00:00.000Z');

    expect(computeMembershipEndDate(startDate, 30).toISOString()).toBe('2027-02-19T00:00:00.000Z');
  });
});
