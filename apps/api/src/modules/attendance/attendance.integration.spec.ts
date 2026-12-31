import { randomUUID } from 'node:crypto';

import type { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuditInterceptor } from '../../common/audit/audit.interceptor';
import { AllExceptionsFilter } from '../../common/filters/all-exceptions.filter';
import { PoliciesGuard } from '../../common/guards/policies.guard';
import { AppConfigService } from '../../config/app-config.service';
import { PrismaService } from '../../infra/prisma/prisma.service';
import { AbilityFactory } from '../auth/ability/ability.factory';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { AttendanceController } from './attendance.controller';
import { AttendanceRepository } from './attendance.repository';
import { AttendanceService } from './attendance.service';

interface FakeMemberRow {
  id: string;
  documentId: string;
  fullName: string;
  photoUrl: string | null;
  qrCode: string | null;
  deletedAt: Date | null;
}

interface FakeMembershipRow {
  id: string;
  memberId: string;
  status: string;
  endDate: Date;
  deletedAt: Date | null;
}

interface FakeAttendanceRow {
  id: string;
  memberId: string;
  method: string;
  allowed: boolean;
  deniedReason: string | null;
  checkedInAt: Date;
  createdAt: Date;
}

class FakePrismaService {
  members: FakeMemberRow[] = [];
  memberships: FakeMembershipRow[] = [];
  attendances: FakeAttendanceRow[] = [];

  member = {
    findFirst: ({
      where,
    }: {
      where: { documentId?: string; qrCode?: string; deletedAt: null };
    }): Promise<FakeMemberRow | null> => {
      const found = this.members.find(
        (row) =>
          row.deletedAt === null &&
          (where.documentId !== undefined
            ? row.documentId === where.documentId
            : row.qrCode === where.qrCode),
      );
      return Promise.resolve(found ?? null);
    },
  };

  membership = {
    findFirst: ({
      where,
    }: {
      where: { memberId: string; deletedAt: null };
    }): Promise<FakeMembershipRow | null> => {
      const rows = this.memberships
        .filter((row) => row.memberId === where.memberId && row.deletedAt === null)
        .sort((a, b) => b.endDate.getTime() - a.endDate.getTime());
      return Promise.resolve(rows[0] ?? null);
    },
  };

  attendance = {
    findFirst: ({ where }: { where: { memberId: string } }): Promise<FakeAttendanceRow | null> => {
      const rows = this.attendances
        .filter((row) => row.memberId === where.memberId)
        .sort((a, b) => b.checkedInAt.getTime() - a.checkedInAt.getTime());
      return Promise.resolve(rows[0] ?? null);
    },
    create: ({
      data,
    }: {
      data: Omit<FakeAttendanceRow, 'id' | 'createdAt'>;
    }): Promise<FakeAttendanceRow> => {
      const row: FakeAttendanceRow = { ...data, id: randomUUID(), createdAt: new Date() };
      this.attendances.push(row);
      return Promise.resolve(row);
    },
    findMany: ({ skip, take }: { skip: number; take: number }): Promise<FakeAttendanceRow[]> => {
      const sorted = [...this.attendances].sort(
        (a, b) => b.checkedInAt.getTime() - a.checkedInAt.getTime(),
      );
      return Promise.resolve(sorted.slice(skip, skip + take));
    },
    count: (): Promise<number> => Promise.resolve(this.attendances.length),
  };

  auditLog = {
    create: vi.fn().mockResolvedValue({ id: randomUUID() }),
  };

  $transaction<T>(fn: (tx: this) => Promise<T>): Promise<T> {
    return fn(this);
  }
}

function asRole(role: string): { 'x-test-role': string } {
  return { 'x-test-role': role };
}

function addMember(
  prisma: FakePrismaService,
  overrides: Partial<FakeMemberRow> = {},
): FakeMemberRow {
  const member: FakeMemberRow = {
    id: randomUUID(),
    documentId: `DOC-${randomUUID().slice(0, 8)}`,
    fullName: 'Socio de prueba',
    photoUrl: null,
    qrCode: null,
    deletedAt: null,
    ...overrides,
  };
  prisma.members.push(member);
  return member;
}

function addMembership(
  prisma: FakePrismaService,
  memberId: string,
  overrides: Partial<FakeMembershipRow> = {},
): void {
  prisma.memberships.push({
    id: randomUUID(),
    memberId,
    status: 'ACTIVE',
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    deletedAt: null,
    ...overrides,
  });
}

describe('Attendance module (integration)', () => {
  let app: INestApplication;
  let prisma: FakePrismaService;

  beforeAll(async () => {
    prisma = new FakePrismaService();

    const moduleRef = await Test.createTestingModule({
      controllers: [AttendanceController],
      providers: [
        AttendanceService,
        AttendanceRepository,
        PoliciesGuard,
        AbilityFactory,
        Reflector,
        AuditInterceptor,
        { provide: PrismaService, useValue: prisma },
        {
          provide: AppConfigService,
          useValue: {
            attendance: { checkinDebounceMinutes: 60 },
            membership: { expiringSoonDays: 7 },
          },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(new ZodValidationPipe());

    app.use(
      (
        req: { headers: Record<string, string | undefined>; user?: unknown },
        _res: unknown,
        next: () => void,
      ) => {
        const role = req.headers['x-test-role'];
        if (typeof role === 'string') {
          req.user = { id: 'tester', email: 'tester@gymcore.pe', role };
        }
        next();
      },
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    prisma.members = [];
    prisma.memberships = [];
    prisma.attendances = [];
    prisma.auditLog.create.mockClear();
  });

  it('allows check-in for an ACTIVE member and audits it', async () => {
    const member = addMember(prisma);
    addMembership(prisma, member.id, { status: 'ACTIVE' });

    const response = await request(app.getHttpServer())
      .post('/attendance/checkin')
      .set(asRole('RECEPTION'))
      .send({ method: 'DOCUMENT', value: member.documentId });

    expect(response.status).toBe(201);
    expect(response.body.allowed).toBe(true);
    expect(response.body.deniedReason).toBeNull();
    expect(response.body.member.documentId).toBe(member.documentId);

    await vi.waitFor(() => {
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ action: 'CREATE', entityType: 'Attendance' }),
      });
    });
  });

  it('denies check-in for an OVERDUE member with a readable reason, still logging the attempt', async () => {
    const member = addMember(prisma);
    addMembership(prisma, member.id, {
      status: 'ACTIVE',
      endDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    });

    const response = await request(app.getHttpServer())
      .post('/attendance/checkin')
      .set(asRole('RECEPTION'))
      .send({ method: 'DOCUMENT', value: member.documentId });

    expect(response.status).toBe(201);
    expect(response.body.allowed).toBe(false);
    expect(response.body.deniedReason).toBe('Membresia vencida');
    expect(prisma.attendances).toHaveLength(1);
  });

  it('rejects a second check-in within the debounce window with 409 ATTENDANCE_DUPLICATE', async () => {
    const member = addMember(prisma);
    addMembership(prisma, member.id, { status: 'ACTIVE' });

    const first = await request(app.getHttpServer())
      .post('/attendance/checkin')
      .set(asRole('RECEPTION'))
      .send({ method: 'DOCUMENT', value: member.documentId });
    expect(first.status).toBe(201);

    const second = await request(app.getHttpServer())
      .post('/attendance/checkin')
      .set(asRole('RECEPTION'))
      .send({ method: 'DOCUMENT', value: member.documentId });

    expect(second.status).toBe(409);
    expect(second.body.code).toBe('ATTENDANCE_DUPLICATE');
    expect(prisma.attendances).toHaveLength(1);
  });

  it('returns 404 MEMBER_NOT_FOUND when no member matches and persists nothing', async () => {
    const response = await request(app.getHttpServer())
      .post('/attendance/checkin')
      .set(asRole('RECEPTION'))
      .send({ method: 'DOCUMENT', value: 'DOES-NOT-EXIST' });

    expect(response.status).toBe(404);
    expect(response.body.code).toBe('MEMBER_NOT_FOUND');
    expect(prisma.attendances).toHaveLength(0);
  });

  it('forbids a COACH from checking a member in', async () => {
    const member = addMember(prisma);
    addMembership(prisma, member.id, { status: 'ACTIVE' });

    const response = await request(app.getHttpServer())
      .post('/attendance/checkin')
      .set(asRole('COACH'))
      .send({ method: 'DOCUMENT', value: member.documentId });

    expect(response.status).toBe(403);
    expect(response.body.code).toBe('FORBIDDEN_RESOURCE');
  });

  it('paginates the attendance history with correct meta', async () => {
    const member = addMember(prisma);
    addMembership(prisma, member.id, { status: 'ACTIVE' });

    for (let i = 0; i < 3; i += 1) {
      prisma.attendances.push({
        id: randomUUID(),
        memberId: member.id,
        method: 'DOCUMENT',
        allowed: true,
        deniedReason: null,
        checkedInAt: new Date(Date.now() - i * 60 * 60 * 1000),
        createdAt: new Date(),
      });
    }

    const response = await request(app.getHttpServer())
      .get('/attendance')
      .query({ page: 1, pageSize: 2 })
      .set(asRole('COACH'));

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.meta).toMatchObject({ page: 1, pageSize: 2, total: 3, totalPages: 2 });
  });
});
