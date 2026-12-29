import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Member, MembershipStatus } from '@prisma/client';

import type { PaginatedResult } from '../../common/pagination/paginate';
import { paginate } from '../../common/pagination/paginate';
import { PrismaService } from '../../infra/prisma/prisma.service';

export interface MemberListParams {
  page: number;
  pageSize: number;
  q?: string | undefined;
  membershipStatus?: MembershipStatus | undefined;
}

@Injectable()
export class MembersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByDocumentId(documentId: string): Promise<Member | null> {
    return this.prisma.member.findFirst({ where: { documentId, deletedAt: null } });
  }

  findById(id: string): Promise<Member | null> {
    return this.prisma.member.findFirst({ where: { id, deletedAt: null } });
  }

  create(data: Prisma.MemberUncheckedCreateInput): Promise<Member> {
    return this.prisma.member.create({ data });
  }

  update(id: string, data: Prisma.MemberUpdateInput): Promise<Member> {
    return this.prisma.member.update({ where: { id }, data });
  }

  softDelete(id: string): Promise<Member> {
    return this.prisma.member.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  paginate(params: MemberListParams): Promise<PaginatedResult<Member>> {
    const where: Prisma.MemberWhereInput = { deletedAt: null };

    if (params.q) {
      where.OR = [
        { fullName: { contains: params.q, mode: 'insensitive' } },
        { documentId: { contains: params.q, mode: 'insensitive' } },
      ];
    }

    if (params.membershipStatus) {
      where.memberships = { some: { status: params.membershipStatus } };
    }

    return paginate(
      {
        findMany: (args: { skip: number; take: number }) =>
          this.prisma.member.findMany({
            where,
            skip: args.skip,
            take: args.take,
            orderBy: { createdAt: 'desc' },
          }),
        count: () => this.prisma.member.count({ where }),
      },
      { page: params.page, pageSize: params.pageSize },
    );
  }
}

export function isUniqueConstraintViolation(error: unknown, field: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002' &&
    Boolean((error.meta?.target as string[] | undefined)?.includes(field))
  );
}
