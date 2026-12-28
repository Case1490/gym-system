import { Inject, Injectable } from '@nestjs/common';

import { AppConfigService } from '../../config/app-config.service';
import type { RedisClient } from '../../infra/redis/redis-client.interface';
import { REDIS_CLIENT } from '../../infra/redis/redis.constants';

import { isLockedOut } from './domain/lockout-policy';

@Injectable()
export class LoginRateLimiterService {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: RedisClient,
    private readonly config: AppConfigService,
  ) {}

  async isLocked(email: string): Promise<boolean> {
    const raw = await this.redis.get(this.key(email));
    const failedAttempts = raw ? Number(raw) : 0;
    return isLockedOut(failedAttempts, this.config.auth.maxFailedAttempts);
  }

  async registerFailedAttempt(email: string): Promise<void> {
    const key = this.key(email);
    const failedAttempts = await this.redis.incr(key);

    if (failedAttempts === 1) {
      await this.redis.pexpire(key, this.config.auth.lockoutMinutes * 60_000);
    }
  }

  async reset(email: string): Promise<void> {
    await this.redis.del(this.key(email));
  }

  private key(email: string): string {
    return `auth:login-attempts:${email.toLowerCase()}`;
  }
}
