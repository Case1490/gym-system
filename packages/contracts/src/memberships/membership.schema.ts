import { z } from 'zod';

import { memberMembershipStatusFilterSchema } from '../members/member.schema';

// Reuses the same status union the member engine (T-3.2) already derives
// display status into — a persisted Membership.status is always one of
// these six values, so a second enum here would just drift from it.
export const membershipStatusSchema = memberMembershipStatusFilterSchema;
export type MembershipStatus = z.infer<typeof membershipStatusSchema>;

export const sellMembershipSchema = z.object({
  memberId: z.string().uuid(),
  planId: z.string().uuid(),
});
export type SellMembershipRequest = z.infer<typeof sellMembershipSchema>;

export const freezeMembershipSchema = z.object({
  days: z.number().int().positive(),
});
export type FreezeMembershipRequest = z.infer<typeof freezeMembershipSchema>;

export const membershipSchema = z.object({
  id: z.string().uuid(),
  memberId: z.string().uuid(),
  planId: z.string().uuid(),
  status: membershipStatusSchema,
  displayStatus: membershipStatusSchema,
  startDate: z.string(),
  endDate: z.string(),
  priceCentsSnapshot: z.number(),
  freezeDaysUsed: z.number(),
  sessionsRemaining: z.number().nullable(),
  cancelledAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type MembershipResponse = z.infer<typeof membershipSchema>;
