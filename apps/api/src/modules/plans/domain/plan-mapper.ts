import type { PlanResponse } from '@gymcore/contracts';
import type { Plan } from '@prisma/client';

export function toPlanResponse(plan: Plan): PlanResponse {
  return {
    id: plan.id,
    name: plan.name,
    type: plan.type,
    durationDays: plan.durationDays,
    sessionsCount: plan.sessionsCount,
    priceCents: plan.priceCents,
    freezeDaysAllowed: plan.freezeDaysAllowed,
    isActive: plan.isActive,
    createdAt: plan.createdAt.toISOString(),
    updatedAt: plan.updatedAt.toISOString(),
  };
}
