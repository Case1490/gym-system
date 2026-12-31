import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Member, Membership, Plan } from '@prisma/client';

import type { PaginatedResult } from '../../common/pagination/paginate';
import { paginate } from '../../common/pagination/paginate';
import { PrismaService } from '../../infra/prisma/prisma.service';

import type { MembershipListFilter } from './domain/membership-list-filter';

export interface MembershipListParams extends MembershipListFilter {
  page: number;
  pageSize: number;
}

@Injectable()
export class MembershipsRepository {
  constructor(private readonly prisma: PrismaService) {}

  runInTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(fn);
  }

  findById(id: string): Promise<Membership | null> {
    return this.prisma.membership.findFirst({ where: { id, deletedAt: null } });
  }

  findByIdInTx(tx: Prisma.TransactionClient, id: string): Promise<Membership | null> {
    return tx.membership.findFirst({ where: { id, deletedAt: null } });
  }

  // Only ACTIVE memberships participate in the overlap check (ROADMAP T-4.2),
  // regardless of plan — a member can't hold two overlapping ACTIVE periods.
  findActiveByMemberInTx(tx: Prisma.TransactionClient, memberId: string): Promise<Membership[]> {
    return tx.membership.findMany({ where: { memberId, deletedAt: null, status: 'ACTIVE' } });
  }

  findLatestForMember(memberId: string): Promise<Membership | null> {
    return this.prisma.membership.findFirst({
      where: { memberId, deletedAt: null },
      orderBy: { endDate: 'desc' },
    });
  }

  // Queries Member/Plan directly instead of going through
  // MembersRepository/PlansRepository (neither is exported by its module) —
  // same precedent as AttendanceRepository querying Member/Membership
  // directly for checkin. Keeps the read inside this module's own
  // transaction, required to check overlap/limits and write atomically.
  findMember(memberId: string): Promise<Member | null> {
    return this.prisma.member.findFirst({ where: { id: memberId, deletedAt: null } });
  }

  findMemberInTx(tx: Prisma.TransactionClient, memberId: string): Promise<Member | null> {
    return tx.member.findFirst({ where: { id: memberId, deletedAt: null } });
  }

  findPlanInTx(tx: Prisma.TransactionClient, planId: string): Promise<Plan | null> {
    return tx.plan.findFirst({ where: { id: planId, deletedAt: null } });
  }

  createInTx(
    tx: Prisma.TransactionClient,
    data: Prisma.MembershipUncheckedCreateInput,
  ): Promise<Membership> {
    return tx.membership.create({ data });
  }

  updateInTx(
    tx: Prisma.TransactionClient,
    id: string,
    data: Prisma.MembershipUpdateInput,
  ): Promise<Membership> {
    return tx.membership.update({ where: { id }, data });
  }

  paginate(params: MembershipListParams): Promise<PaginatedResult<Membership>> {
    const where: Prisma.MembershipWhereInput = { deletedAt: null };

    if (params.memberId !== undefined) {
      where.memberId = params.memberId;
    }
    if (params.status !== undefined) {
      where.status = params.status;
    }
    if (params.dateFrom !== undefined || params.dateTo !== undefined) {
      where.startDate = {
        ...(params.dateFrom !== undefined ? { gte: params.dateFrom } : {}),
        ...(params.dateTo !== undefined ? { lte: params.dateTo } : {}),
      };
    }

    return paginate(
      {
        findMany: (args: { skip: number; take: number }) =>
          this.prisma.membership.findMany({
            where,
            skip: args.skip,
            take: args.take,
            orderBy: { createdAt: 'desc' },
          }),
        count: () => this.prisma.membership.count({ where }),
      },
      { page: params.page, pageSize: params.pageSize },
    );
  }
}
