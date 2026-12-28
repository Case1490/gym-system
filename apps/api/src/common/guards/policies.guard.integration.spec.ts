import type { INestApplication } from '@nestjs/common';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { APP_FILTER, Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { AbilityFactory } from '../../modules/auth/ability/ability.factory';
import type { AuthenticatedUser } from '../../modules/auth/strategies/jwt.strategy';
import { AllExceptionsFilter } from '../filters/all-exceptions.filter';

import { CheckAbility } from './check-ability.decorator';
import { PoliciesGuard } from './policies.guard';

interface RequestWithUser {
  headers: Record<string, string | undefined>;
  user?: AuthenticatedUser;
}

interface ResponseLike {
  end: () => void;
}

@Controller('test-medical-record')
class TestMedicalRecordController {
  @Get()
  @UseGuards(PoliciesGuard)
  @CheckAbility({ action: 'read', subject: 'MedicalRecord' })
  read(): { ok: true } {
    return { ok: true };
  }
}

describe('PoliciesGuard (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [TestMedicalRecordController],
      providers: [
        PoliciesGuard,
        AbilityFactory,
        Reflector,
        { provide: APP_FILTER, useClass: AllExceptionsFilter },
      ],
    }).compile();

    app = moduleRef.createNestApplication();

    app.use((req: RequestWithUser, _res: ResponseLike, next: () => void) => {
      const role = req.headers['x-test-role'];
      if (typeof role === 'string') {
        req.user = { id: 'test-user', email: 'test@gymcore.pe', role };
      }
      next();
    });

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['ADMIN', 200],
    ['RECEPTION', 200],
    ['COACH', 403],
    ['MEMBER', 403],
  ])('role %s on MedicalRecord read responds %i', async (role, expectedStatus) => {
    const response = await request(app.getHttpServer())
      .get('/test-medical-record')
      .set('x-test-role', role);

    expect(response.status).toBe(expectedStatus);

    if (expectedStatus === 403) {
      expect(response.body).toMatchObject({
        statusCode: 403,
        code: 'FORBIDDEN_RESOURCE',
      });
    }
  });
});
