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
import { PrismaService } from '../../infra/prisma/prisma.service';
import { AbilityFactory } from '../auth/ability/ability.factory';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { PlansController } from './plans.controller';
import { PlansRepository } from './plans.repository';
import { PlansService } from './plans.service';

interface FakePlanRow {
  id: string;
  name: string;
  type: string;
  durationDays: number | null;
  sessionsCount: number | null;
  priceCents: number;
  freezeDaysAllowed: number;
  isActive: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface FakeMembershipRow {
  id: string;
  planId: string;
  deletedAt: Date | null;
}

interface FakePlanWhere {
  deletedAt?: null;
  type?: string;
  isActive?: boolean;
  name?: { contains: string };
}

class FakePrismaService {
  plans: FakePlanRow[] = [];
  memberships: FakeMembershipRow[] = [];

  private matches(row: FakePlanRow, where: FakePlanWhere): boolean {
    if (where.deletedAt === null && row.deletedAt !== null) {
      return false;
    }
    if (where.type !== undefined && row.type !== where.type) {
      return false;
    }
    if (where.isActive !== undefined && row.isActive !== where.isActive) {
      return false;
    }
    if (where.name?.contains !== undefined) {
      return row.name.toLowerCase().includes(where.name.contains.toLowerCase());
    }
    return true;
  }

  plan = {
    findFirst: ({
      where,
    }: {
      where: { id: string } & FakePlanWhere;
    }): Promise<FakePlanRow | null> => {
      const found = this.plans.find((row) => row.id === where.id && this.matches(row, where));
      return Promise.resolve(found ?? null);
    },
    create: ({
      data,
    }: {
      data: Omit<FakePlanRow, 'id' | 'deletedAt' | 'createdAt' | 'updatedAt'>;
    }): Promise<FakePlanRow> => {
      const row: FakePlanRow = {
        ...data,
        id: randomUUID(),
        deletedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.plans.push(row);
      return Promise.resolve(row);
    },
    update: ({
      where: { id },
      data,
    }: {
      where: { id: string };
      data: Partial<FakePlanRow>;
    }): Promise<FakePlanRow> => {
      const row = this.plans.find((candidate) => candidate.id === id);
      if (!row) {
        throw new Error(`plan ${id} not found`);
      }
      Object.assign(row, data, { updatedAt: new Date() });
      return Promise.resolve(row);
    },
    findMany: ({
      skip,
      take,
      where,
    }: {
      skip: number;
      take: number;
      where: FakePlanWhere;
    }): Promise<FakePlanRow[]> => {
      const filtered = this.plans.filter((row) => this.matches(row, where));
      return Promise.resolve(filtered.slice(skip, skip + take));
    },
    count: ({ where }: { where: FakePlanWhere }): Promise<number> =>
      Promise.resolve(this.plans.filter((row) => this.matches(row, where)).length),
  };

  membership = {
    count: vi.fn(({ where }: { where: { planId: string; deletedAt: null } }): Promise<number> =>
      Promise.resolve(
        this.memberships.filter((row) => row.planId === where.planId && row.deletedAt === null)
          .length,
      ),
    ),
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

describe('Plans module (integration)', () => {
  let app: INestApplication;
  let prisma: FakePrismaService;

  beforeAll(async () => {
    prisma = new FakePrismaService();

    const moduleRef = await Test.createTestingModule({
      controllers: [PlansController],
      providers: [
        PlansService,
        PlansRepository,
        PoliciesGuard,
        AbilityFactory,
        Reflector,
        AuditInterceptor,
        { provide: PrismaService, useValue: prisma },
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
    prisma.plans = [];
    prisma.memberships = [];
    prisma.auditLog.create.mockClear();
    prisma.membership.count.mockClear();
  });

  it('creates a MONTHLY plan and audits it', async () => {
    const response = await request(app.getHttpServer())
      .post('/plans')
      .set(asRole('ADMIN'))
      .send({ name: 'Mensual', type: 'MONTHLY', durationDays: 30, priceCents: 15000 });

    expect(response.status).toBe(201);
    expect(response.body.priceCents).toBe(15000);
    expect(response.body.isActive).toBe(true);
    expect(response.body.freezeDaysAllowed).toBe(0);

    await vi.waitFor(() => {
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ action: 'CREATE', entityType: 'Plan' }),
      });
    });
  });

  it('rejects a SESSION_PACK without sessionsCount', async () => {
    const response = await request(app.getHttpServer())
      .post('/plans')
      .set(asRole('ADMIN'))
      .send({ name: 'Paquete', type: 'SESSION_PACK', priceCents: 5000 });

    expect(response.status).toBe(400);
  });

  it('updates priceCents without touching Membership', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/plans')
      .set(asRole('ADMIN'))
      .send({ name: 'Mensual', type: 'MONTHLY', durationDays: 30, priceCents: 15000 });
    const planId = createResponse.body.id as string;
    prisma.auditLog.create.mockClear();

    const updateResponse = await request(app.getHttpServer())
      .patch(`/plans/${planId}`)
      .set(asRole('ADMIN'))
      .send({ priceCents: 18000 });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.priceCents).toBe(18000);
    expect(prisma.membership.count).not.toHaveBeenCalled();

    await vi.waitFor(() => {
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ action: 'UPDATE', entityType: 'Plan' }),
      });
    });
  });

  it('soft-deletes an unused plan', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/plans')
      .set(asRole('ADMIN'))
      .send({ name: 'Diario', type: 'DAY_PASS', durationDays: 1, priceCents: 2000 });
    const planId = createResponse.body.id as string;
    prisma.auditLog.create.mockClear();

    const deleteResponse = await request(app.getHttpServer())
      .delete(`/plans/${planId}`)
      .set(asRole('ADMIN'));

    expect(deleteResponse.status).toBe(200);
    expect(deleteResponse.body).toEqual({ id: planId });

    await vi.waitFor(() => {
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ action: 'DELETE', entityType: 'Plan' }),
      });
    });

    const getAfterDelete = await request(app.getHttpServer())
      .get(`/plans/${planId}`)
      .set(asRole('ADMIN'));
    expect(getAfterDelete.status).toBe(404);
    expect(getAfterDelete.body.code).toBe('PLAN_NOT_FOUND');
  });

  it('rejects deleting a plan in use with 409 PLAN_IN_USE and keeps it alive', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/plans')
      .set(asRole('ADMIN'))
      .send({ name: 'Anual', type: 'ANNUAL', durationDays: 365, priceCents: 120000 });
    const planId = createResponse.body.id as string;
    prisma.memberships.push({ id: randomUUID(), planId, deletedAt: null });

    const deleteResponse = await request(app.getHttpServer())
      .delete(`/plans/${planId}`)
      .set(asRole('ADMIN'));

    expect(deleteResponse.status).toBe(409);
    expect(deleteResponse.body.code).toBe('PLAN_IN_USE');

    const getAfterFailedDelete = await request(app.getHttpServer())
      .get(`/plans/${planId}`)
      .set(asRole('ADMIN'));
    expect(getAfterFailedDelete.status).toBe(200);
  });

  it('forbids a COACH from creating a plan', async () => {
    const response = await request(app.getHttpServer())
      .post('/plans')
      .set(asRole('COACH'))
      .send({ name: 'Mensual', type: 'MONTHLY', durationDays: 30, priceCents: 15000 });

    expect(response.status).toBe(403);
    expect(response.body.code).toBe('FORBIDDEN_RESOURCE');
  });

  it('allows RECEPTION to read the plan catalog', async () => {
    await request(app.getHttpServer())
      .post('/plans')
      .set(asRole('ADMIN'))
      .send({ name: 'Mensual', type: 'MONTHLY', durationDays: 30, priceCents: 15000 });

    const response = await request(app.getHttpServer()).get('/plans').set(asRole('RECEPTION'));
    expect(response.status).toBe(200);
  });

  it('paginates the plan list with correct meta', async () => {
    for (const name of ['Plan A', 'Plan B', 'Plan C']) {
      await request(app.getHttpServer())
        .post('/plans')
        .set(asRole('ADMIN'))
        .send({ name, type: 'MONTHLY', durationDays: 30, priceCents: 10000 });
    }

    const response = await request(app.getHttpServer())
      .get('/plans')
      .query({ page: 1, pageSize: 2 })
      .set(asRole('ADMIN'));

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.meta).toMatchObject({ page: 1, pageSize: 2, total: 3, totalPages: 2 });
  });
});
