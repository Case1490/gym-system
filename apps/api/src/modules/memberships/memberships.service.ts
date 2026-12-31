import type {
  FreezeMembershipRequest,
  MembershipResponse,
  SellMembershipRequest,
} from '@gymcore/contracts';
import { Injectable } from '@nestjs/common';
import type { Membership, Plan } from '@prisma/client';

import type { PaginatedResult } from '../../common/pagination/paginate';
import type { PaginationQueryDto } from '../../common/pagination/pagination-query.dto';
import { AppConfigService } from '../../config/app-config.service';
import { deriveMembershipDisplayStatus } from '../members/domain/membership-status-engine';

import { exceedsFreezeLimit, extendEndDateByFreezeDays } from './domain/membership-freeze';
import { parseMembershipListFilters } from './domain/membership-list-filter';
import { toMembershipResponse } from './domain/membership-mapper';
import { membershipRangesOverlap } from './domain/membership-overlap';
import { computeMembershipEndDate, computeRenewalStartDate } from './domain/membership-renewal';
import {
  FreezeLimitExceededDomainError,
  MembershipMemberNotFoundDomainError,
  MembershipNotFoundDomainError,
  MembershipNotFrozenDomainError,
  MembershipOverlapDomainError,
  MembershipPlanNotFoundDomainError,
  PlanMissingDurationDomainError,
} from './domain/membership.errors';
import { MembershipsRepository } from './memberships.repository';

@Injectable()
export class MembershipsService {
  constructor(
    private readonly repository: MembershipsRepository,
    private readonly config: AppConfigService,
  ) {}

  sell(input: SellMembershipRequest): Promise<MembershipResponse> {
    const now = new Date();

    return this.repository.runInTransaction(async (tx) => {
      const member = await this.repository.findMemberInTx(tx, input.memberId);
      if (!member) {
        throw new MembershipMemberNotFoundDomainError();
      }

      const plan = await this.repository.findPlanInTx(tx, input.planId);
      if (!plan) {
        throw new MembershipPlanNotFoundDomainError();
      }
      const durationDays = this.requireDurationDays(plan);

      const startDate = now;
      const endDate = computeMembershipEndDate(startDate, durationDays);

      const activeMemberships = await this.repository.findActiveByMemberInTx(tx, input.memberId);
      const overlaps = activeMemberships.some((existing) =>
        membershipRangesOverlap(
          { startDate, endDate },
          { startDate: existing.startDate, endDate: existing.endDate },
        ),
      );
      if (overlaps) {
        throw new MembershipOverlapDomainError();
      }

      const membership = await this.repository.createInTx(tx, {
        memberId: input.memberId,
        planId: input.planId,
        status: 'ACTIVE',
        startDate,
        endDate,
        priceCentsSnapshot: plan.priceCents,
        freezeDaysUsed: 0,
        sessionsRemaining: plan.sessionsCount,
      });

      return this.toResponse(membership, now);
    });
  }

  // Deliberately skips the overlap check: renewing the member's own current
  // membership is the one case meant to chain back-to-back (or from `now`
  // if it already expired), not collide with itself.
  renew(id: string): Promise<MembershipResponse> {
    const now = new Date();

    return this.repository.runInTransaction(async (tx) => {
      const current = await this.repository.findByIdInTx(tx, id);
      if (!current) {
        throw new MembershipNotFoundDomainError();
      }

      const plan = await this.repository.findPlanInTx(tx, current.planId);
      if (!plan) {
        throw new MembershipPlanNotFoundDomainError();
      }
      const durationDays = this.requireDurationDays(plan);

      const startDate = computeRenewalStartDate(current.endDate, now);
      const endDate = computeMembershipEndDate(startDate, durationDays);

      const membership = await this.repository.createInTx(tx, {
        memberId: current.memberId,
        planId: current.planId,
        status: 'ACTIVE',
        startDate,
        endDate,
        priceCentsSnapshot: plan.priceCents,
        freezeDaysUsed: 0,
        sessionsRemaining: plan.sessionsCount,
      });

      return this.toResponse(membership, now);
    });
  }

  freeze(id: string, input: FreezeMembershipRequest): Promise<MembershipResponse> {
    const now = new Date();

    return this.repository.runInTransaction(async (tx) => {
      const membership = await this.repository.findByIdInTx(tx, id);
      if (!membership) {
        throw new MembershipNotFoundDomainError();
      }

      const plan = await this.repository.findPlanInTx(tx, membership.planId);
      if (!plan) {
        throw new MembershipPlanNotFoundDomainError();
      }

      if (exceedsFreezeLimit(membership.freezeDaysUsed, input.days, plan.freezeDaysAllowed)) {
        throw new FreezeLimitExceededDomainError();
      }

      const updated = await this.repository.updateInTx(tx, id, {
        endDate: extendEndDateByFreezeDays(membership.endDate, input.days),
        freezeDaysUsed: membership.freezeDaysUsed + input.days,
        status: 'FROZEN',
      });

      return this.toResponse(updated, now);
    });
  }

  reactivate(id: string): Promise<MembershipResponse> {
    const now = new Date();

    return this.repository.runInTransaction(async (tx) => {
      const membership = await this.repository.findByIdInTx(tx, id);
      if (!membership) {
        throw new MembershipNotFoundDomainError();
      }
      if (membership.status !== 'FROZEN') {
        throw new MembershipNotFrozenDomainError();
      }

      // 'ACTIVE' here is only a placeholder input status: the engine passes
      // through FROZEN unchanged, so this forces it to recompute from
      // `endDate` instead, which is exactly "vuelve a status derivado por
      // fecha" (ROADMAP T-4.2).
      const derivedStatus = deriveMembershipDisplayStatus(
        { status: 'ACTIVE', endDate: membership.endDate },
        now,
        this.config.membership.expiringSoonDays,
      );

      const updated = await this.repository.updateInTx(tx, id, { status: derivedStatus });

      return this.toResponse(updated, now);
    });
  }

  cancel(id: string): Promise<MembershipResponse> {
    const now = new Date();

    return this.repository.runInTransaction(async (tx) => {
      const membership = await this.repository.findByIdInTx(tx, id);
      if (!membership) {
        throw new MembershipNotFoundDomainError();
      }

      const updated = await this.repository.updateInTx(tx, id, {
        status: 'CANCELLED',
        cancelledAt: now,
      });

      return this.toResponse(updated, now);
    });
  }

  async findCurrentForMember(memberId: string): Promise<MembershipResponse> {
    const member = await this.repository.findMember(memberId);
    if (!member) {
      throw new MembershipMemberNotFoundDomainError();
    }

    const membership = await this.repository.findLatestForMember(memberId);
    if (!membership) {
      throw new MembershipNotFoundDomainError();
    }

    return this.toResponse(membership, new Date());
  }

  async list(query: PaginationQueryDto): Promise<PaginatedResult<MembershipResponse>> {
    const filters = parseMembershipListFilters(query.filters);
    const now = new Date();

    const result = await this.repository.paginate({
      page: query.page,
      pageSize: query.pageSize,
      ...filters,
    });

    return {
      ...result,
      data: result.data.map((membership) => this.toResponse(membership, now)),
    };
  }

  private toResponse(membership: Membership, now: Date): MembershipResponse {
    const displayStatus = deriveMembershipDisplayStatus(
      { status: membership.status, endDate: membership.endDate },
      now,
      this.config.membership.expiringSoonDays,
    );
    return toMembershipResponse(membership, displayStatus);
  }

  private requireDurationDays(plan: Plan): number {
    if (plan.durationDays === null) {
      throw new PlanMissingDurationDomainError();
    }
    return plan.durationDays;
  }
}
