import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { Env } from './env.schema';

@Injectable()
export class AppConfigService {
  constructor(private readonly configService: ConfigService<Env, true>) {}

  get nodeEnv(): Env['NODE_ENV'] {
    return this.configService.get('NODE_ENV', { infer: true });
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }

  get port(): number {
    return this.configService.get('API_PORT', { infer: true });
  }

  get corsOrigin(): string {
    const webPort = this.configService.get('WEB_PORT', { infer: true });
    return `http://localhost:${webPort}`;
  }

  get cookieDomain(): string {
    return this.configService.get('COOKIE_DOMAIN', { infer: true });
  }

  get timezone(): string {
    return this.configService.get('APP_TIMEZONE', { infer: true });
  }

  get currency(): string {
    return this.configService.get('APP_CURRENCY', { infer: true });
  }

  get locale(): string {
    return this.configService.get('APP_LOCALE', { infer: true });
  }

  get databaseUrl(): string {
    return this.configService.get('DATABASE_URL', { infer: true });
  }

  get jwt(): {
    accessSecret: string;
    accessTtl: string;
    refreshSecret: string;
    refreshTtl: string;
  } {
    return {
      accessSecret: this.configService.get('JWT_ACCESS_SECRET', { infer: true }),
      accessTtl: this.configService.get('JWT_ACCESS_TTL', { infer: true }),
      refreshSecret: this.configService.get('JWT_REFRESH_SECRET', { infer: true }),
      refreshTtl: this.configService.get('JWT_REFRESH_TTL', { infer: true }),
    };
  }

  get redisUrl(): string {
    return this.configService.get('REDIS_URL', { infer: true });
  }

  get auth(): { maxFailedAttempts: number; lockoutMinutes: number } {
    return {
      maxFailedAttempts: this.configService.get('AUTH_MAX_FAILED_ATTEMPTS', { infer: true }),
      lockoutMinutes: this.configService.get('AUTH_LOCKOUT_MINUTES', { infer: true }),
    };
  }
}
