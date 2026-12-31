import { describe, expect, it } from 'vitest';

import { membershipRangesOverlap } from './membership-overlap';

describe('membershipRangesOverlap', () => {
  it('returns true for two ACTIVE ranges that overlap', () => {
    const a = { startDate: new Date('2027-01-01'), endDate: new Date('2027-01-31') };
    const b = { startDate: new Date('2027-01-15'), endDate: new Date('2027-02-15') };

    expect(membershipRangesOverlap(a, b)).toBe(true);
  });

  it('returns true when one range is fully contained in the other', () => {
    const a = { startDate: new Date('2027-01-01'), endDate: new Date('2027-03-01') };
    const b = { startDate: new Date('2027-01-15'), endDate: new Date('2027-01-20') };

    expect(membershipRangesOverlap(a, b)).toBe(true);
  });

  it('returns false for ranges that only touch at an endpoint', () => {
    const a = { startDate: new Date('2027-01-01'), endDate: new Date('2027-01-31') };
    const b = { startDate: new Date('2027-01-31'), endDate: new Date('2027-02-28') };

    expect(membershipRangesOverlap(a, b)).toBe(false);
  });

  it('returns false for ranges that are fully disjoint', () => {
    const a = { startDate: new Date('2027-01-01'), endDate: new Date('2027-01-31') };
    const b = { startDate: new Date('2027-03-01'), endDate: new Date('2027-03-31') };

    expect(membershipRangesOverlap(a, b)).toBe(false);
  });
});
