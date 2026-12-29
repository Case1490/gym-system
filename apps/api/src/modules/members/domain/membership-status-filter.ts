import type { MemberMembershipStatusFilter } from '@gymcore/contracts';
import { memberMembershipStatusFilterSchema } from '@gymcore/contracts';

import { MemberInvalidMembershipStatusFilterDomainError } from './member.errors';

export function parseMembershipStatusFilter(
  value: string | undefined,
): MemberMembershipStatusFilter | undefined {
  if (value === undefined) {
    return undefined;
  }

  const result = memberMembershipStatusFilterSchema.safeParse(value);
  if (!result.success) {
    throw new MemberInvalidMembershipStatusFilterDomainError(value);
  }

  return result.data;
}
