import { describe, expect, it } from 'vitest';

import { MemberInvalidMembershipStatusFilterDomainError } from './member.errors';
import { parseMembershipStatusFilter } from './membership-status-filter';

describe('parseMembershipStatusFilter', () => {
  it('returns undefined when no filter is given', () => {
    expect(parseMembershipStatusFilter(undefined)).toBeUndefined();
  });

  it('accepts a valid membership status', () => {
    expect(parseMembershipStatusFilter('OVERDUE')).toBe('OVERDUE');
  });

  it('throws a domain error for an invalid status', () => {
    expect(() => parseMembershipStatusFilter('NOT_A_STATUS')).toThrow(
      MemberInvalidMembershipStatusFilterDomainError,
    );
  });
});
