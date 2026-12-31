import { z } from 'zod';

export const planTypeSchema = z.enum([
  'DAY_PASS',
  'SESSION_PACK',
  'MONTHLY',
  'QUARTERLY',
  'ANNUAL',
]);
export type PlanType = z.infer<typeof planTypeSchema>;

const planBaseSchema = z.object({
  name: z.string().min(1).max(200),
  type: planTypeSchema,
  durationDays: z.number().int().positive().optional(),
  sessionsCount: z.number().int().positive().optional(),
  priceCents: z.number().int().nonnegative(),
  freezeDaysAllowed: z.number().int().nonnegative().default(0),
  isActive: z.boolean().default(true),
});

function hasConsistentDurationFields(data: {
  type: PlanType;
  durationDays?: number | undefined;
  sessionsCount?: number | undefined;
}): boolean {
  // SESSION_PACK is sold by session count; every other plan type is sold by a day duration.
  return data.type === 'SESSION_PACK'
    ? data.sessionsCount !== undefined
    : data.durationDays !== undefined;
}

export const createPlanSchema = planBaseSchema.refine(hasConsistentDurationFields, {
  message: 'SESSION_PACK requiere sessionsCount; los demas tipos de plan requieren durationDays',
  path: ['durationDays'],
});
export type CreatePlanRequest = z.infer<typeof createPlanSchema>;

export const updatePlanSchema = planBaseSchema.partial();
export type UpdatePlanRequest = z.infer<typeof updatePlanSchema>;

export const planSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  type: planTypeSchema,
  durationDays: z.number().nullable(),
  sessionsCount: z.number().nullable(),
  priceCents: z.number(),
  freezeDaysAllowed: z.number(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type PlanResponse = z.infer<typeof planSchema>;
