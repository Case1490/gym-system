import type { INestApplication } from '@nestjs/common';
import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { ConflictDomainError } from '../errors/http-domain-errors';

import { AllExceptionsFilter } from './all-exceptions.filter';

@Controller('test-errors')
class TestErrorsController {
  @Get('domain')
  throwDomainError(): never {
    throw new ConflictDomainError('MEMBERSHIP_ALREADY_ACTIVE', 'La membresia ya esta activa');
  }

  @Get('http')
  throwHttpException(): never {
    throw new HttpException('No encontrado', HttpStatus.NOT_FOUND);
  }

  @Get('unknown')
  throwUnknown(): never {
    throw new Error('boom');
  }
}

describe('AllExceptionsFilter (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [TestErrorsController],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('translates a domain error into a 409 with a stable code', async () => {
    const response = await request(app.getHttpServer()).get('/test-errors/domain');

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({
      statusCode: 409,
      code: 'MEMBERSHIP_ALREADY_ACTIVE',
      message: 'La membresia ya esta activa',
      details: null,
    });
    expect(typeof response.body.traceId === 'string' || response.body.traceId === null).toBe(true);
  });

  it('keeps the status of a plain HttpException and falls back to a generic code', async () => {
    const response = await request(app.getHttpServer()).get('/test-errors/http');

    expect(response.status).toBe(404);
    expect(response.body.code).toBe('HTTP_ERROR');
  });

  it('falls back to a 500 INTERNAL_ERROR for unknown exceptions', async () => {
    const response = await request(app.getHttpServer()).get('/test-errors/unknown');

    expect(response.status).toBe(500);
    expect(response.body.code).toBe('INTERNAL_ERROR');
  });
});
