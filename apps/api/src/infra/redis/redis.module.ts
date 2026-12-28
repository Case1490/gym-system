import { Global, Inject, Module, type OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

import { AppConfigModule } from '../../config/app-config.module';
import { AppConfigService } from '../../config/app-config.service';

import type { RedisClient } from './redis-client.interface';
import { REDIS_CLIENT } from './redis.constants';

@Global()
@Module({
  imports: [AppConfigModule],
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [AppConfigService],
      useFactory: (config: AppConfigService): Redis => new Redis(config.redisUrl),
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule implements OnModuleDestroy {
  constructor(
    @Inject(REDIS_CLIENT) private readonly client: RedisClient & { quit(): Promise<unknown> },
  ) {}

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
  }
}
