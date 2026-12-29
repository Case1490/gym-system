import { randomUUID } from 'node:crypto';

import type { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuditInterceptor } from '../../common/audit/audit.interceptor';
import { AllExceptionsFilter } from '../../common/filters/all-exceptions.filter';
import { PoliciesGuard } from '../../common/guards/policies.guard';
import { PrismaService } from '../../infra/prisma/prisma.service';
import { StorageService } from '../../infra/storage/storage.service';
import { AbilityFactory } from '../auth/ability/ability.factory';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { MembersController } from './members.controller';
import { MembersRepository } from './members.repository';
import { MembersService } from './members.service';

interface FakeMemberRow {
  id: string;
  documentId: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  birthDate: Date | null;
  address: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  medicalNotes: string | null;
  photoUrl: string | null;
  qrCode: string | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

type CreateMemberData = Omit<FakeMemberRow, 'deletedAt' | 'createdAt' | 'updatedAt'>;

class FakePrismaService {
  members: FakeMemberRow[] = [];

  member = {
    findFirst: ({
      where,
    }: {
      where: { id?: string; documentId?: string; deletedAt: null };
    }): Promise<FakeMemberRow | null> => {
      const found = this.members.find(
        (row) =>
          row.deletedAt === null &&
          (where.id ? row.id === where.id : row.documentId === where.documentId),
      );
      return Promise.resolve(found ?? null);
    },
    create: ({ data }: { data: CreateMemberData }): Promise<FakeMemberRow> => {
      const duplicate = this.members.some(
        (row) => row.documentId === data.documentId && row.deletedAt === null,
      );
      if (duplicate) {
        throw new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: 'test',
          meta: { target: ['documentId'] },
        });
      }

      const row: FakeMemberRow = {
        ...data,
        deletedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.members.push(row);
      return Promise.resolve(row);
    },
    update: ({
      where: { id },
      data,
    }: {
      where: { id: string };
      data: Partial<FakeMemberRow>;
    }): Promise<FakeMemberRow> => {
      const row = this.members.find((candidate) => candidate.id === id);
      if (!row) {
        throw new Error(`member ${id} not found`);
      }
      Object.assign(row, data, { updatedAt: new Date() });
      return Promise.resolve(row);
    },
    findMany: ({ skip, take }: { skip: number; take: number }): Promise<FakeMemberRow[]> => {
      const active = this.members.filter((row) => row.deletedAt === null);
      return Promise.resolve(active.slice(skip, skip + take));
    },
    count: (): Promise<number> =>
      Promise.resolve(this.members.filter((row) => row.deletedAt === null).length),
  };

  auditLog = {
    create: vi.fn().mockResolvedValue({ id: randomUUID() }),
  };
}

function asRole(role: string): { 'x-test-role': string } {
  return { 'x-test-role': role };
}

describe('Members module (integration)', () => {
  let app: INestApplication;
  let prisma: FakePrismaService;
  let storageUpload: ReturnType<typeof vi.fn>;

  beforeAll(async () => {
    prisma = new FakePrismaService();
    storageUpload = vi.fn().mockResolvedValue(undefined);

    const moduleRef = await Test.createTestingModule({
      controllers: [MembersController],
      providers: [
        MembersService,
        MembersRepository,
        PoliciesGuard,
        AbilityFactory,
        Reflector,
        AuditInterceptor,
        { provide: PrismaService, useValue: prisma },
        {
          provide: StorageService,
          useValue: {
            upload: storageUpload,
            getUrl: (key: string) => `http://minio.local/gymcore/${key}`,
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
    prisma.auditLog.create.mockClear();
    storageUpload.mockClear();
  });

  it('creates a member, uploads a QR to storage and audits the action', async () => {
    const response = await request(app.getHttpServer())
      .post('/members')
      .set(asRole('RECEPTION'))
      .send({ documentId: 'DOC-001', fullName: 'Ana Torres' });

    expect(response.status).toBe(201);
    expect(response.body.qrCode).toBe(
      'http://minio.local/gymcore/members/' + response.body.id + '/qr.png',
    );
    expect(storageUpload).toHaveBeenCalledWith(
      `members/${response.body.id}/qr.png`,
      expect.any(Buffer),
      'image/png',
    );

    await vi.waitFor(() => {
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ action: 'CREATE', entityType: 'Member' }),
      });
    });
  });

  it('rejects a duplicate documentId with 409 MEMBER_DOCUMENT_TAKEN', async () => {
    await request(app.getHttpServer())
      .post('/members')
      .set(asRole('RECEPTION'))
      .send({ documentId: 'DOC-002', fullName: 'Primer Socio' });

    const duplicateResponse = await request(app.getHttpServer())
      .post('/members')
      .set(asRole('RECEPTION'))
      .send({ documentId: 'DOC-002', fullName: 'Segundo Socio' });

    expect(duplicateResponse.status).toBe(409);
    expect(duplicateResponse.body.code).toBe('MEMBER_DOCUMENT_TAKEN');
  });

  it('omits medical fields for COACH but returns them for RECEPTION', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/members')
      .set(asRole('RECEPTION'))
      .send({
        documentId: 'DOC-003',
        fullName: 'Socio Sensible',
        medicalNotes: 'Alergia a la penicilina',
        emergencyContactName: 'Familiar Demo',
        emergencyContactPhone: '955555555',
      });
    const memberId = createResponse.body.id as string;

    const receptionView = await request(app.getHttpServer())
      .get(`/members/${memberId}`)
      .set(asRole('RECEPTION'));
    expect(receptionView.status).toBe(200);
    expect(receptionView.body.medicalNotes).toBe('Alergia a la penicilina');
    expect(receptionView.body.emergencyContactName).toBe('Familiar Demo');

    const coachView = await request(app.getHttpServer())
      .get(`/members/${memberId}`)
      .set(asRole('COACH'));
    expect(coachView.status).toBe(200);
    expect(coachView.body).not.toHaveProperty('medicalNotes');
    expect(coachView.body).not.toHaveProperty('emergencyContactName');
    expect(coachView.body).not.toHaveProperty('emergencyContactPhone');
    expect(coachView.body.fullName).toBe('Socio Sensible');
  });

  it('forbids a COACH from creating members', async () => {
    const response = await request(app.getHttpServer())
      .post('/members')
      .set(asRole('COACH'))
      .send({ documentId: 'DOC-004', fullName: 'Intento Coach' });

    expect(response.status).toBe(403);
    expect(response.body.code).toBe('FORBIDDEN_RESOURCE');
  });

  it('paginates the member list with correct meta', async () => {
    for (const documentId of ['DOC-010', 'DOC-011', 'DOC-012']) {
      await request(app.getHttpServer())
        .post('/members')
        .set(asRole('RECEPTION'))
        .send({ documentId, fullName: `Socio ${documentId}` });
    }

    const response = await request(app.getHttpServer())
      .get('/members')
      .query({ page: 1, pageSize: 2 })
      .set(asRole('RECEPTION'));

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.meta).toMatchObject({
      page: 1,
      pageSize: 2,
      total: 3,
      totalPages: 2,
    });
  });

  it('updates and soft-deletes a member, both audited', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/members')
      .set(asRole('RECEPTION'))
      .send({ documentId: 'DOC-020', fullName: 'Nombre Original' });
    const memberId = createResponse.body.id as string;
    prisma.auditLog.create.mockClear();

    const updateResponse = await request(app.getHttpServer())
      .patch(`/members/${memberId}`)
      .set(asRole('RECEPTION'))
      .send({ fullName: 'Nombre Actualizado' });
    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.fullName).toBe('Nombre Actualizado');

    await vi.waitFor(() => {
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ action: 'UPDATE', entityType: 'Member' }),
      });
    });

    const deleteResponse = await request(app.getHttpServer())
      .delete(`/members/${memberId}`)
      .set(asRole('RECEPTION'));
    expect(deleteResponse.status).toBe(200);
    expect(deleteResponse.body).toEqual({ id: memberId });

    await vi.waitFor(() => {
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ action: 'DELETE', entityType: 'Member' }),
      });
    });

    const getAfterDelete = await request(app.getHttpServer())
      .get(`/members/${memberId}`)
      .set(asRole('RECEPTION'));
    expect(getAfterDelete.status).toBe(404);
    expect(getAfterDelete.body.code).toBe('MEMBER_NOT_FOUND');
  });
});
