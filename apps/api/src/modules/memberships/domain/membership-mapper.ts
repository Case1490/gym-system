import type { MembershipResponse, MembershipStatus } from '@gymcore/contracts';
import type { Membership } from '@prisma/client';

export function toMembershipResponse(
  membership: Membership,
  displayStatus: MembershipStatus,
): MembershipResponse {
  return {
    id: membership.id,
    memberId: membership.memberId,
    planId: membership.planId,
    status: membership.status,
    displayStatus,
    startDate: membership.startDate.toISOString(),
    endDate: membership.endDate.toISOString(),
    priceCentsSnapshot: membership.priceCentsSnapshot,
    freezeDaysUsed: membership.freezeDaysUsed,
    sessionsRemaining: membership.sessionsRemaining,
    cancelledAt: membership.cancelledAt ? membership.cancelledAt.toISOString() : null,
    createdAt: membership.createdAt.toISOString(),
    updatedAt: membership.updatedAt.toISOString(),
  };
}
