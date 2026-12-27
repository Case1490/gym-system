import type { INestApplication } from '@nestjs/common';
import { Body, Controller, Post, UseInterceptors } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { PrismaService } from '../../infra/prisma/prisma.service';

import { Audit } from './audit.decorator';
import { AuditInterceptor } from './audit.interceptor';

interface CreateTestEntityBody {
  name: string;
}

@Controller('test-audit')
class TestAuditController {
  @Post()
  @UseInterceptors(AuditInterceptor)
  @Audit({ action: 'CREATE', entityType: 'TestEntity' })
  create(@Body() body: CreateTestEntityBody): { id: string; name: string } {
    return { id: 'entity-1', name: body.name };
  }
}

describe('AuditInterceptor (integration)', () => {
  let app: INestApplication;
  const auditLogCreate = vi.fn().mockResolvedValue(undefined);

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [TestAuditController],
      providers: [
        AuditInterceptor,
        Reflector,
        { provide: PrismaService, useValue: { auditLog: { create: auditLogCreate } } },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('writes an audit_logs row for a @Audit()-decorated route', async () => {
    const response = await request(app.getHttpServer())
      .post('/test-audit')
      .send({ name: 'socio demo' });

    expect(response.status).toBe(201);

    await vi.waitFor(() => {
      expect(auditLogCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          action: 'CREATE',
          entityType: 'TestEntity',
          entityId: 'entity-1',
        }),
      });
    });
  });
});
