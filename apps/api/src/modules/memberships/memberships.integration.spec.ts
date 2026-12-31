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

import { MembershipsController } from './memberships.controller';
import { MembershipsRepository } from './memberships.repository';
import { MembershipsService } from './memberships.service';

interface FakeMemberRow {
  id: string;
  deletedAt: Date | null;
}

interface FakePlanRow {
  id: string;
  priceCents: number;
  durationDays: number | null;
  sessionsCount: number | null;
  freezeDaysAllowed: number;
  deletedAt: Date | null;
}

interface FakeMembershipRow {
  id: string;
  memberId: string;
  planId: string;
  status: string;
  startDate: Date;
  endDate: Date;
  priceCentsSnapshot: number;
  freezeDaysUsed: number;
  sessionsRemaining: number | null;
  cancelledAt: Date | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface FakeMembershipWhere {
  id?: string;
  memberId?: string;
  status?: string;
  deletedAt: null;
}

class FakePrismaService {
  members: FakeMemberRow[] = [];
  plans: FakePlanRow[] = [];
  memberships: FakeMembershipRow[] = [];

  member = {
    findFirst: ({
      where,
    }: {
      where: { id: string; deletedAt: null };
    }): Promise<FakeMemberRow | null> => {
      const found = this.members.find((row) => row.id === where.id && row.deletedAt === null);
      return Promise.resolve(found ?? null);
    },
  };

  plan = {
    findFirst: ({
      where,
    }: {
      where: { id: string; deletedAt: null };
    }): Promise<FakePlanRow | null> => {
      const found = this.plans.find((row) => row.id === where.id && row.deletedAt === null);
      return Promise.resolve(found ?? null);
    },
  };

  private matchesMembershipWhere(row: FakeMembershipRow, where: FakeMembershipWhere): boolean {
    if (row.deletedAt !== null) {
      return false;
    }
    if (where.id !== undefined && row.id !== where.id) {
      return false;
    }
    if (where.memberId !== undefined && row.memberId !== where.memberId) {
      return false;
    }
    if (where.status !== undefined && row.status !== where.status) {
      return false;
    }
    return true;
  }

  membership = {
    findFirst: ({ where }: { where: FakeMembershipWhere }): Promise<FakeMembershipRow | null> => {
      const rows = this.memberships
        .filter((row) => this.matchesMembershipWhere(row, where))
        .sort((a, b) => b.endDate.getTime() - a.endDate.getTime());
      return Promise.resolve(rows[0] ?? null);
    },
    findMany: ({
      where,
      skip,
      take,
    }: {
      where: FakeMembershipWhere;
      skip?: number;
      take?: number;
    }): Promise<FakeMembershipRow[]> => {
      const rows = this.memberships
        .filter((row) => this.matchesMembershipWhere(row, where))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      if (skip !== undefined && take !== undefined) {
        return Promise.resolve(rows.slice(skip, skip + take));
      }
      return Promise.resolve(rows);
    },
    count: ({ where }: { where: FakeMembershipWhere }): Promise<number> =>
      Promise.resolve(
        this.memberships.filter((row) => this.matchesMembershipWhere(row, where)).length,
      ),
    create: ({
      data,
    }: {
      data: Omit<FakeMembershipRow, 'id' | 'cancelledAt' | 'deletedAt' | 'createdAt' | 'updatedAt'>;
    }): Promise<FakeMembershipRow> => {
      const row: FakeMembershipRow = {
        ...data,
        id: randomUUID(),
        cancelledAt: null,
        deletedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.memberships.push(row);
      return Promise.resolve(row);
    },
    update: ({
      where: { id },
      data,
    }: {
      where: { id: string };
      data: Partial<FakeMembershipRow>;
    }): Promise<FakeMembershipRow> => {
      const row = this.memberships.find((candidate) => candidate.id === id);
      if (!row) {
        throw new Error(`membership ${id} not found`);
      }
      Object.assign(row, data, { updatedAt: new Date() });
      return Promise.resolve(row);
    },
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

function addMember(prisma: FakePrismaService): FakeMemberRow {
  const member: FakeMemberRow = { id: randomUUID(), deletedAt: null };
  prisma.members.push(member);
  return member;
}

function addPlan(prisma: FakePrismaService, overrides: Partial<FakePlanRow> = {}): FakePlanRow {
  const plan: FakePlanRow = {
    id: randomUUID(),
    priceCents: 9000,
    durationDays: 30,
    sessionsCount: null,
    freezeDaysAllowed: 5,
    deletedAt: null,
    ...overrides,
  };
  prisma.plans.push(plan);
  return plan;
}

function addMembership(
  prisma: FakePrismaService,
  memberId: string,
  planId: string,
  overrides: Partial<FakeMembershipRow> = {},
): FakeMembershipRow {
  const now = new Date();
  const membership: FakeMembershipRow = {
    id: randomUUID(),
    memberId,
    planId,
    status: 'ACTIVE',
    startDate: now,
    endDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
    priceCentsSnapshot: 9000,
    freezeDaysUsed: 0,
    sessionsRemaining: null,
    cancelledAt: null,
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
  prisma.memberships.push(membership);
  return membership;
}

describe('Memberships module (integration)', () => {
  let app: INestApplication;
  let prisma: FakePrismaService;

  beforeAll(async () => {
    prisma = new FakePrismaService();

    const moduleRef = await Test.createTestingModule({
      controllers: [MembershipsController],
      providers: [
        MembershipsService,
        MembershipsRepository,
        PoliciesGuard,
        AbilityFactory,
        Reflector,
        AuditInterceptor,
        { provide: PrismaService, useValue: prisma },
        {
          provide: AppConfigService,
          useValue: { membership: { expiringSoonDays: 7 } },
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
    prisma.plans = [];
    prisma.memberships = [];
    prisma.auditLog.create.mockClear();
  });

  it('sells a membership with a frozen price snapshot and audits it', async () => {
    const member = addMember(prisma);
    const plan = addPlan(prisma, { priceCents: 9000, durationDays: 30, sessionsCount: null });

    const response = await request(app.getHttpServer())
      .post('/memberships')
      .set(asRole('RECEPTION'))
      .send({ memberId: member.id, planId: plan.id });

    expect(response.status).toBe(201);
    expect(response.body.priceCentsSnapshot).toBe(9000);
    expect(response.body.status).toBe('ACTIVE');
    expect(response.body.displayStatus).toBe('ACTIVE');
    expect(response.body.sessionsRemaining).toBeNull();

    await vi.waitFor(() => {
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ action: 'CREATE', entityType: 'Membership' }),
      });
    });
  });

  it('rejects two overlapping ACTIVE memberships with 409 MEMBERSHIP_OVERLAP', async () => {
    const member = addMember(prisma);
    const plan = addPlan(prisma, { durationDays: 30 });
    addMembership(prisma, member.id, plan.id, { status: 'ACTIVE' });

    const response = await request(app.getHttpServer())
      .post('/memberships')
      .set(asRole('RECEPTION'))
      .send({ memberId: member.id, planId: plan.id });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe('MEMBERSHIP_OVERLAP');
  });

  it('renewing an active membership chains from endDate and loses no days', async () => {
    const member = addMember(prisma);
    const plan = addPlan(prisma, { durationDays: 30 });
    const current = addMembership(prisma, member.id, plan.id, {
      status: 'ACTIVE',
      endDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    });

    const response = await request(app.getHttpServer())
      .post(`/memberships/${current.id}/renew`)
      .set(asRole('RECEPTION'))
      .send();

    expect(response.status).toBe(201);
    expect(new Date(response.body.startDate).getTime()).toBe(current.endDate.getTime());
    expect(new Date(response.body.endDate).getTime()).toBe(
      current.endDate.getTime() + 30 * 24 * 60 * 60 * 1000,
    );
  });

  it('freezing 10 days moves endDate exactly +10 and audits it', async () => {
    const member = addMember(prisma);
    const plan = addPlan(prisma, { freezeDaysAllowed: 15 });
    const membership = addMembership(prisma, member.id, plan.id, { status: 'ACTIVE' });
    const originalEndDate = membership.endDate.getTime();

    const response = await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/freeze`)
      .set(asRole('RECEPTION'))
      .send({ days: 10 });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('FROZEN');
    expect(response.body.freezeDaysUsed).toBe(10);
    expect(new Date(response.body.endDate).getTime()).toBe(
      originalEndDate + 10 * 24 * 60 * 60 * 1000,
    );
  });

  it('rejects freezing past the plan freezeDaysAllowed with 409 FREEZE_LIMIT_EXCEEDED', async () => {
    const member = addMember(prisma);
    const plan = addPlan(prisma, { freezeDaysAllowed: 5 });
    const membership = addMembership(prisma, member.id, plan.id, {
      status: 'ACTIVE',
      freezeDaysUsed: 0,
    });

    const response = await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/freeze`)
      .set(asRole('RECEPTION'))
      .send({ days: 6 });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe('FREEZE_LIMIT_EXCEEDED');
  });

  it('reactivates a frozen membership back to its date-derived status', async () => {
    const member = addMember(prisma);
    const plan = addPlan(prisma);
    const membership = addMembership(prisma, member.id, plan.id, {
      status: 'FROZEN',
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    const response = await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/reactivate`)
      .set(asRole('RECEPTION'))
      .send();

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ACTIVE');
    expect(response.body.displayStatus).toBe('ACTIVE');
  });

  it('cancels a membership without soft-deleting it', async () => {
    const member = addMember(prisma);
    const plan = addPlan(prisma);
    const membership = addMembership(prisma, member.id, plan.id, { status: 'ACTIVE' });

    const response = await request(app.getHttpServer())
      .post(`/memberships/${membership.id}/cancel`)
      .set(asRole('RECEPTION'))
      .send();

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('CANCELLED');
    expect(response.body.cancelledAt).not.toBeNull();

    const stored = prisma.memberships.find((row) => row.id === membership.id);
    expect(stored?.deletedAt).toBeNull();
  });

  it('returns the current membership for a member with its derived status', async () => {
    const member = addMember(prisma);
    const plan = addPlan(prisma);
    addMembership(prisma, member.id, plan.id, { status: 'ACTIVE' });

    const response = await request(app.getHttpServer())
      .get(`/memberships/member/${member.id}/current`)
      .set(asRole('RECEPTION'));

    expect(response.status).toBe(200);
    expect(response.body.memberId).toBe(member.id);
    expect(response.body.displayStatus).toBe('ACTIVE');
  });

  it('forbids a COACH from selling a membership', async () => {
    const member = addMember(prisma);
    const plan = addPlan(prisma);

    const response = await request(app.getHttpServer())
      .post('/memberships')
      .set(asRole('COACH'))
      .send({ memberId: member.id, planId: plan.id });

    expect(response.status).toBe(403);
    expect(response.body.code).toBe('FORBIDDEN_RESOURCE');
  });

  it('paginates the membership history with correct meta', async () => {
    const member = addMember(prisma);
    const plan = addPlan(prisma);
    for (let i = 0; i < 3; i += 1) {
      addMembership(prisma, member.id, plan.id, {
        createdAt: new Date(Date.now() - i * 60 * 60 * 1000),
      });
    }

    const response = await request(app.getHttpServer())
      .get('/memberships')
      .query({ page: 1, pageSize: 2 })
      .set(asRole('RECEPTION'));

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.meta).toMatchObject({ page: 1, pageSize: 2, total: 3, totalPages: 2 });
  });
});
