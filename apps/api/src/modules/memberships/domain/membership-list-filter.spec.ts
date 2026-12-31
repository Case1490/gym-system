import { describe, expect, it } from 'vitest';

import { parseMembershipListFilters } from './membership-list-filter';
import { MembershipInvalidFilterDomainError } from './membership.errors';

describe('parseMembershipListFilters', () => {
  it('returns an empty filter when no filters are given', () => {
    expect(parseMembershipListFilters(undefined)).toEqual({});
  });

  it('parses memberId, status and a date range', () => {
    expect(
      parseMembershipListFilters({
        memberId: 'member-1',
        status: 'ACTIVE',
        dateFrom: '2027-01-01',
        dateTo: '2027-01-31',
      }),
    ).toEqual({
      memberId: 'member-1',
      status: 'ACTIVE',
      dateFrom: new Date('2027-01-01'),
      dateTo: new Date('2027-01-31'),
    });
  });

  it('throws a domain error for an invalid status', () => {
    expect(() => parseMembershipListFilters({ status: 'NOT_A_STATUS' })).toThrow(
      MembershipInvalidFilterDomainError,
    );
  });

  it('throws a domain error for an invalid date', () => {
    expect(() => parseMembershipListFilters({ dateFrom: 'not-a-date' })).toThrow(
      MembershipInvalidFilterDomainError,
    );
  });
});
