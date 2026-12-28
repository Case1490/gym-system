import { randomUUID } from 'node:crypto';

import type { INestApplication } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Test } from '@nestjs/testing';
import * as argon2 from 'argon2';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { AllExceptionsFilter } from '../../common/filters/all-exceptions.filter';
import { AppConfigService } from '../../config/app-config.service';
import { PrismaService } from '../../infra/prisma/prisma.service';
import type { RedisClient } from '../../infra/redis/redis-client.interface';
import { REDIS_CLIENT } from '../../infra/redis/redis.constants';

import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { LoginRateLimiterService } from './login-rate-limiter.service';
import { JwtStrategy } from './strategies/jwt.strategy';

const PASSWORD = 'Password123!';
const JWT_SECRET = 'integration-test-access-secret';

interface FakeUserRow {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: string;
  isActive: boolean;
  deletedAt: Date | null;
}

interface FakeRefreshTokenRow {
  id: string;
  userId: string;
  familyId: string;
  tokenHash: string;
  replacedByTokenHash: string | null;
  revokedAt: Date | null;
  expiresAt: Date;
  createdAt: Date;
}

class FakePrismaService {
  users: FakeUserRow[] = [];
  refreshTokens: FakeRefreshTokenRow[] = [];

  user = {
    findFirst: ({
      where,
    }: {
      where: { id?: string; email?: string };
    }): Promise<FakeUserRow | null> => {
      const found = this.users.find(
        (user) =>
          user.isActive &&
          user.deletedAt === null &&
          (where.id ? user.id === where.id : user.email === where.email),
      );
      return Promise.resolve(found ?? null);
    },
  };

  refreshToken = {
    create: ({
      data,
    }: {
      data: Omit<FakeRefreshTokenRow, 'id' | 'createdAt' | 'replacedByTokenHash' | 'revokedAt'>;
    }): Promise<FakeRefreshTokenRow> => {
      const row: FakeRefreshTokenRow = {
        id: randomUUID(),
        replacedByTokenHash: null,
        revokedAt: null,
        createdAt: new Date(),
        ...data,
      };
      this.refreshTokens.push(row);
      return Promise.resolve(row);
    },
    findUnique: ({
      where: { tokenHash },
    }: {
      where: { tokenHash: string };
    }): Promise<FakeRefreshTokenRow | null> => {
      const found = this.refreshTokens.find((row) => row.tokenHash === tokenHash);
      return Promise.resolve(found ?? null);
    },
    update: ({
      where: { id },
      data,
    }: {
      where: { id: string };
      data: Partial<FakeRefreshTokenRow>;
    }): Promise<FakeRefreshTokenRow> => {
      const row = this.refreshTokens.find((candidate) => candidate.id === id);
      if (!row) {
        throw new Error(`refresh token ${id} not found`);
      }
      Object.assign(row, data);
      return Promise.resolve(row);
    },
    updateMany: ({
      where,
      data,
    }: {
      where: { tokenHash?: string; familyId?: string; revokedAt: null };
      data: Partial<FakeRefreshTokenRow>;
    }): Promise<{ count: number }> => {
      let count = 0;
      for (const row of this.refreshTokens) {
        const matchesKey = where.tokenHash
          ? row.tokenHash === where.tokenHash
          : row.familyId === where.familyId;
        if (matchesKey && row.revokedAt === null) {
          Object.assign(row, data);
          count += 1;
        }
      }
      return Promise.resolve({ count });
    },
  };

  $transaction(operations: Promise<unknown>[]): Promise<unknown[]> {
    return Promise.all(operations);
  }

  auditLog = {
    create: (): Promise<{ id: string }> => Promise.resolve({ id: randomUUID() }),
  };
}

class FakeRedisClient implements RedisClient {
  private readonly store = new Map<string, { value: number; expiresAt: number | null }>();

  get(key: string): Promise<string | null> {
    const entry = this.readValid(key);
    return Promise.resolve(entry ? String(entry.value) : null);
  }

  incr(key: string): Promise<number> {
    const entry = this.readValid(key);
    if (!entry) {
      this.store.set(key, { value: 1, expiresAt: null });
      return Promise.resolve(1);
    }
    entry.value += 1;
    return Promise.resolve(entry.value);
  }

  pexpire(key: string, milliseconds: number): Promise<number> {
    const entry = this.store.get(key);
    if (!entry) {
      return Promise.resolve(0);
    }
    entry.expiresAt = Date.now() + milliseconds;
    return Promise.resolve(1);
  }

  del(key: string): Promise<number> {
    return Promise.resolve(this.store.delete(key) ? 1 : 0);
  }

  private readValid(key: string): { value: number; expiresAt: number | null } | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }
    if (entry.expiresAt !== null && entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry;
  }
}

function extractCookieValue(setCookieHeader: string[] | undefined, name: string): string {
  const cookie = setCookieHeader?.find((entry) => entry.startsWith(`${name}=`));
  if (!cookie) {
    throw new Error(`cookie ${name} not found in Set-Cookie header`);
  }
  const value = cookie.split(';')[0]?.slice(name.length + 1);
  if (!value) {
    throw new Error(`cookie ${name} has no value`);
  }
  return value;
}

describe('Auth module (integration)', () => {
  let app: INestApplication;
  let prisma: FakePrismaService;
  let redis: FakeRedisClient;
  let email: string;

  beforeAll(async () => {
    prisma = new FakePrismaService();
    redis = new FakeRedisClient();

    const moduleRef = await Test.createTestingModule({
      imports: [
        PassportModule,
        JwtModule.register({ secret: JWT_SECRET, signOptions: { expiresIn: '15m' } }),
      ],
      controllers: [AuthController],
      providers: [
        AuthService,
        AuthRepository,
        LoginRateLimiterService,
        JwtStrategy,
        { provide: PrismaService, useValue: prisma },
        { provide: REDIS_CLIENT, useValue: redis },
        {
          provide: AppConfigService,
          useValue: {
            jwt: {
              accessSecret: JWT_SECRET,
              accessTtl: '15m',
              refreshSecret: 'unused',
              refreshTtl: '7d',
            },
            auth: { maxFailedAttempts: 5, lockoutMinutes: 15 },
          },
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    prisma.users = [];
    prisma.refreshTokens = [];
    email = `member-${randomUUID()}@gymcore.local`;

    const passwordHash = await argon2.hash(PASSWORD, { type: argon2.argon2id });
    prisma.users.push({
      id: randomUUID(),
      email,
      passwordHash,
      fullName: 'Socia Demo',
      role: 'COACH',
      isActive: true,
      deletedAt: null,
    });

    await redis.del(`auth:login-attempts:${email.toLowerCase()}`);
  });

  it('logs in with valid credentials and sets the refresh cookie', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: PASSWORD });

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({ email, role: 'COACH' });
    expect(extractCookieValue(response.headers['set-cookie'], 'gymcore_refresh_token')).toEqual(
      expect.any(String),
    );
  });

  it('rejects a wrong password with 401 INVALID_CREDENTIALS', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'wrong-password' });

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('locks the account with 429 on the 6th failed attempt', async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const failed = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'wrong-password' });
      expect(failed.status).toBe(401);
    }

    const sixth = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: PASSWORD });

    expect(sixth.status).toBe(429);
    expect(sixth.body.code).toBe('TOO_MANY_ATTEMPTS');
  });

  it('rotates the refresh token on /auth/refresh', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: PASSWORD });
    const firstRefreshCookie = extractCookieValue(
      loginResponse.headers['set-cookie'],
      'gymcore_refresh_token',
    );

    const refreshResponse = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', `gymcore_refresh_token=${firstRefreshCookie}`);

    expect(refreshResponse.status).toBe(200);
    const secondRefreshCookie = extractCookieValue(
      refreshResponse.headers['set-cookie'],
      'gymcore_refresh_token',
    );
    expect(secondRefreshCookie).not.toEqual(firstRefreshCookie);
  });

  it('invalidates the whole family when a revoked refresh token is reused', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: PASSWORD });
    const firstRefreshCookie = extractCookieValue(
      loginResponse.headers['set-cookie'],
      'gymcore_refresh_token',
    );

    const rotateResponse = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', `gymcore_refresh_token=${firstRefreshCookie}`);
    const secondRefreshCookie = extractCookieValue(
      rotateResponse.headers['set-cookie'],
      'gymcore_refresh_token',
    );

    const reuseResponse = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', `gymcore_refresh_token=${firstRefreshCookie}`);

    expect(reuseResponse.status).toBe(401);
    expect(reuseResponse.body.code).toBe('REFRESH_TOKEN_REUSED');

    const descendantResponse = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', `gymcore_refresh_token=${secondRefreshCookie}`);

    expect(descendantResponse.status).toBe(401);
    expect(descendantResponse.body.code).toBe('REFRESH_TOKEN_REUSED');
  });

  it('serves /auth/me with a valid access token and revokes the refresh token on logout', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: PASSWORD });
    const accessToken = loginResponse.body.accessToken as string;
    const refreshCookie = extractCookieValue(
      loginResponse.headers['set-cookie'],
      'gymcore_refresh_token',
    );

    const meResponse = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(meResponse.status).toBe(200);
    expect(meResponse.body).toMatchObject({ email, role: 'COACH' });

    const logoutResponse = await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Cookie', `gymcore_refresh_token=${refreshCookie}`);
    expect(logoutResponse.status).toBe(200);

    const refreshAfterLogout = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', `gymcore_refresh_token=${refreshCookie}`);
    expect(refreshAfterLogout.status).toBe(401);
    expect(refreshAfterLogout.body.code).toBe('REFRESH_TOKEN_REUSED');
  });
});
