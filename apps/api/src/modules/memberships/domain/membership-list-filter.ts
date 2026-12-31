import type { MembershipStatus } from '@gymcore/contracts';
import { membershipStatusSchema } from '@gymcore/contracts';

import { MembershipInvalidFilterDomainError } from './membership.errors';

export interface MembershipListFilter {
  memberId?: string;
  status?: MembershipStatus;
  dateFrom?: Date;
  dateTo?: Date;
}

function parseDate(field: string, value: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new MembershipInvalidFilterDomainError(field, value);
  }
  return date;
}

function parseStatus(value: string): MembershipStatus {
  const result = membershipStatusSchema.safeParse(value);
  if (!result.success) {
    throw new MembershipInvalidFilterDomainError('status', value);
  }
  return result.data;
}

// dateFrom/dateTo bound `startDate` (when the membership period began), the
// same role `checkedInAt` plays in attendance-list-filter.ts — see
// STATUS.md decisiones T-4.2.
export function parseMembershipListFilters(
  filters: Record<string, string> | undefined,
): MembershipListFilter {
  if (!filters) {
    return {};
  }

  const result: MembershipListFilter = {};

  if (filters.memberId !== undefined) {
    result.memberId = filters.memberId;
  }
  if (filters.status !== undefined) {
    result.status = parseStatus(filters.status);
  }
  if (filters.dateFrom !== undefined) {
    result.dateFrom = parseDate('dateFrom', filters.dateFrom);
  }
  if (filters.dateTo !== undefined) {
    result.dateTo = parseDate('dateTo', filters.dateTo);
  }

  return result;
}
