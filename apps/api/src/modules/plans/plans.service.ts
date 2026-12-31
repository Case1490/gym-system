import type { CreatePlanRequest, PlanResponse, UpdatePlanRequest } from '@gymcore/contracts';
import { Injectable } from '@nestjs/common';

import type { PaginatedResult } from '../../common/pagination/paginate';
import type { PaginationQueryDto } from '../../common/pagination/pagination-query.dto';

import { parsePlanListFilters } from './domain/plan-list-filter';
import { toPlanResponse } from './domain/plan-mapper';
import { PlanInUseDomainError, PlanNotFoundDomainError } from './domain/plan.errors';
import { PlansRepository } from './plans.repository';

@Injectable()
export class PlansService {
  constructor(private readonly repository: PlansRepository) {}

  async list(query: PaginationQueryDto): Promise<PaginatedResult<PlanResponse>> {
    const filters = parsePlanListFilters(query.filters);

    const result = await this.repository.paginate({
      page: query.page,
      pageSize: query.pageSize,
      q: query.q,
      ...filters,
    });

    return {
      ...result,
      data: result.data.map(toPlanResponse),
    };
  }

  async findOne(id: string): Promise<PlanResponse> {
    const plan = await this.repository.findById(id);
    if (!plan) {
      throw new PlanNotFoundDomainError();
    }

    return toPlanResponse(plan);
  }

  async create(input: CreatePlanRequest): Promise<PlanResponse> {
    const plan = await this.repository.create({
      name: input.name,
      type: input.type,
      durationDays: input.durationDays ?? null,
      sessionsCount: input.sessionsCount ?? null,
      priceCents: input.priceCents,
      freezeDaysAllowed: input.freezeDaysAllowed,
      isActive: input.isActive,
    });

    return toPlanResponse(plan);
  }

  async update(id: string, input: UpdatePlanRequest): Promise<PlanResponse> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new PlanNotFoundDomainError();
    }

    // Updating priceCents here never touches Membership.priceCentsSnapshot: a sold
    // membership keeps the price it was sold at (see STATUS.md decisiones T-4.1).
    const plan = await this.repository.update(id, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.type !== undefined ? { type: input.type } : {}),
      ...(input.durationDays !== undefined ? { durationDays: input.durationDays } : {}),
      ...(input.sessionsCount !== undefined ? { sessionsCount: input.sessionsCount } : {}),
      ...(input.priceCents !== undefined ? { priceCents: input.priceCents } : {}),
      ...(input.freezeDaysAllowed !== undefined
        ? { freezeDaysAllowed: input.freezeDaysAllowed }
        : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    });

    return toPlanResponse(plan);
  }

  async remove(id: string): Promise<{ id: string }> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new PlanNotFoundDomainError();
    }

    const plan = await this.repository.runInTransaction(async (tx) => {
      const activeMembershipCount = await this.repository.countActiveMembershipsInTx(tx, id);
      if (activeMembershipCount > 0) {
        throw new PlanInUseDomainError();
      }

      return this.repository.softDeleteInTx(tx, id);
    });

    return { id: plan.id };
  }
}
