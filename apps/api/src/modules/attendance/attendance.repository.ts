import type { CheckinMethod } from '@gymcore/contracts';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Attendance, Member, Membership } from '@prisma/client';

import type { PaginatedResult } from '../../common/pagination/paginate';
import { paginate } from '../../common/pagination/paginate';
import { PrismaService } from '../../infra/prisma/prisma.service';

import type { AttendanceListFilter } from './domain/attendance-list-filter';

export interface CreateAttendanceInput {
  memberId: string;
  method: CheckinMethod;
  allowed: boolean;
  deniedReason: string | null;
  checkedInAt: Date;
}

@Injectable()
export class AttendanceRepository {
  constructor(private readonly prisma: PrismaService) {}

  runInTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(fn);
  }

  findMemberForCheckin(
    tx: Prisma.TransactionClient,
    method: CheckinMethod,
    value: string,
  ): Promise<Member | null> {
    // QR matches the member's stored qrCode; DOCUMENT and CODE both resolve
    // against documentId (see contracts/attendance.schema.ts).
    const where: Prisma.MemberWhereInput =
      method === 'QR' ? { qrCode: value, deletedAt: null } : { documentId: value, deletedAt: null };

    return tx.member.findFirst({ where });
  }

  findLatestMembership(tx: Prisma.TransactionClient, memberId: string): Promise<Membership | null> {
    return tx.membership.findFirst({
      where: { memberId, deletedAt: null },
      orderBy: { endDate: 'desc' },
    });
  }

  findLatestAttendance(tx: Prisma.TransactionClient, memberId: string): Promise<Attendance | null> {
    return tx.attendance.findFirst({
      where: { memberId },
      orderBy: { checkedInAt: 'desc' },
    });
  }

  createAttendance(tx: Prisma.TransactionClient, data: CreateAttendanceInput): Promise<Attendance> {
    return tx.attendance.create({ data });
  }

  paginate(
    params: { page: number; pageSize: number } & AttendanceListFilter,
  ): Promise<PaginatedResult<Attendance>> {
    const where: Prisma.AttendanceWhereInput = {};

    if (params.memberId !== undefined) {
      where.memberId = params.memberId;
    }
    if (params.allowed !== undefined) {
      where.allowed = params.allowed;
    }
    if (params.dateFrom !== undefined || params.dateTo !== undefined) {
      where.checkedInAt = {
        ...(params.dateFrom !== undefined ? { gte: params.dateFrom } : {}),
        ...(params.dateTo !== undefined ? { lte: params.dateTo } : {}),
      };
    }

    return paginate(
      {
        findMany: (args: { skip: number; take: number }) =>
          this.prisma.attendance.findMany({
            where,
            skip: args.skip,
            take: args.take,
            orderBy: { checkedInAt: 'desc' },
          }),
        count: () => this.prisma.attendance.count({ where }),
      },
      { page: params.page, pageSize: params.pageSize },
    );
  }
}
