import type { PlanType } from '@gymcore/contracts';
import { planTypeSchema } from '@gymcore/contracts';

import { PlanInvalidFilterDomainError } from './plan.errors';

export interface PlanListFilter {
  type?: PlanType;
  isActive?: boolean;
}

function parseBoolean(field: string, value: string): boolean {
  if (value !== 'true' && value !== 'false') {
    throw new PlanInvalidFilterDomainError(field, value);
  }
  return value === 'true';
}

function parseType(value: string): PlanType {
  const result = planTypeSchema.safeParse(value);
  if (!result.success) {
    throw new PlanInvalidFilterDomainError('type', value);
  }
  return result.data;
}

export function parsePlanListFilters(filters: Record<string, string> | undefined): PlanListFilter {
  if (!filters) {
    return {};
  }

  const result: PlanListFilter = {};

  if (filters.type !== undefined) {
    result.type = parseType(filters.type);
  }
  if (filters.isActive !== undefined) {
    result.isActive = parseBoolean('isActive', filters.isActive);
  }

  return result;
}
