import { describe, expect, it } from 'vitest';

import { validateEnv } from './env.schema';

const validEnv = {
  NODE_ENV: 'test',
  API_PORT: '3001',
  WEB_PORT: '3000',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
  JWT_ACCESS_SECRET: 'access-secret',
  JWT_REFRESH_SECRET: 'refresh-secret',
  COOKIE_DOMAIN: 'localhost',
  REDIS_URL: 'redis://localhost:6379',
};

describe('validateEnv', () => {
  it('parses a complete environment and fills defaults', () => {
    const env = validateEnv(validEnv);

    expect(env.API_PORT).toBe(3001);
    expect(env.JWT_ACCESS_TTL).toBe('15m');
    expect(env.APP_TIMEZONE).toBe('America/Lima');
  });

  it('throws when a mandatory variable is missing', () => {
    const incomplete: Record<string, unknown> = { ...validEnv };
    delete incomplete.JWT_ACCESS_SECRET;

    expect(() => validateEnv(incomplete)).toThrow(/JWT_ACCESS_SECRET/);
  });
});
