import { describe, expect, it } from 'vitest';

import { exceedsFreezeLimit, extendEndDateByFreezeDays } from './membership-freeze';

describe('extendEndDateByFreezeDays', () => {
  it('moves endDate exactly +10 when freezing 10 days', () => {
    const endDate = new Date('2027-01-01T00:00:00.000Z');

    const extended = extendEndDateByFreezeDays(endDate, 10);

    expect(extended.toISOString()).toBe('2027-01-11T00:00:00.000Z');
  });

  it('carries the extension across a month boundary', () => {
    const endDate = new Date('2027-01-25T00:00:00.000Z');

    const extended = extendEndDateByFreezeDays(endDate, 10);

    expect(extended.toISOString()).toBe('2027-02-04T00:00:00.000Z');
  });
});

describe('exceedsFreezeLimit', () => {
  it('returns false when the requested days fit exactly at the limit', () => {
    expect(exceedsFreezeLimit(0, 5, 5)).toBe(false);
  });

  it('returns false when usage plus request stays under the limit', () => {
    expect(exceedsFreezeLimit(2, 2, 5)).toBe(false);
  });

  it('returns true when usage plus request exceeds the plan allowance', () => {
    expect(exceedsFreezeLimit(0, 6, 5)).toBe(true);
  });

  it('returns true when prior usage alone already exhausted the allowance', () => {
    expect(exceedsFreezeLimit(5, 1, 5)).toBe(true);
  });
});
