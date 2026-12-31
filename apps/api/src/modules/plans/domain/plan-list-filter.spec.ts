import { describe, expect, it } from 'vitest';

import { parsePlanListFilters } from './plan-list-filter';
import { PlanInvalidFilterDomainError } from './plan.errors';

describe('parsePlanListFilters', () => {
  it('returns an empty filter when no filters are given', () => {
    expect(parsePlanListFilters(undefined)).toEqual({});
  });

  it('parses a valid type and isActive filter', () => {
    expect(parsePlanListFilters({ type: 'MONTHLY', isActive: 'true' })).toEqual({
      type: 'MONTHLY',
      isActive: true,
    });
  });

  it('throws a domain error for an invalid type', () => {
    expect(() => parsePlanListFilters({ type: 'NOT_A_TYPE' })).toThrow(
      PlanInvalidFilterDomainError,
    );
  });

  it('throws a domain error for an invalid isActive value', () => {
    expect(() => parsePlanListFilters({ isActive: 'maybe' })).toThrow(PlanInvalidFilterDomainError);
  });
});
