import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Plan } from '@prisma/client';

import type { PaginatedResult } from '../../common/pagination/paginate';
import { paginate } from '../../common/pagination/paginate';
import { PrismaService } from '../../infra/prisma/prisma.service';

import type { PlanListFilter } from './domain/plan-list-filter';

export interface PlanListParams extends PlanListFilter {
  page: number;
  pageSize: number;
  q?: string | undefined;
}

@Injectable()
export class PlansRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<Plan | null> {
    return this.prisma.plan.findFirst({ where: { id, deletedAt: null } });
  }

  create(data: Prisma.PlanUncheckedCreateInput): Promise<Plan> {
    return this.prisma.plan.create({ data });
  }

  update(id: string, data: Prisma.PlanUpdateInput): Promise<Plan> {
    return this.prisma.plan.update({ where: { id }, data });
  }

  runInTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(fn);
  }

  countActiveMembershipsInTx(tx: Prisma.TransactionClient, planId: string): Promise<number> {
    return tx.membership.count({ where: { planId, deletedAt: null } });
  }

  softDeleteInTx(tx: Prisma.TransactionClient, id: string): Promise<Plan> {
    return tx.plan.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  paginate(params: PlanListParams): Promise<PaginatedResult<Plan>> {
    const where: Prisma.PlanWhereInput = { deletedAt: null };

    if (params.q) {
      where.name = { contains: params.q, mode: 'insensitive' };
    }
    if (params.type !== undefined) {
      where.type = params.type;
    }
    if (params.isActive !== undefined) {
      where.isActive = params.isActive;
    }

    return paginate(
      {
        findMany: (args: { skip: number; take: number }) =>
          this.prisma.plan.findMany({
            where,
            skip: args.skip,
            take: args.take,
            orderBy: { createdAt: 'desc' },
          }),
        count: () => this.prisma.plan.count({ where }),
      },
      { page: params.page, pageSize: params.pageSize },
    );
  }
}
