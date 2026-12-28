import { Module } from '@nestjs/common';
import { JwtModule, type JwtModuleOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import type { SignOptions } from 'jsonwebtoken';

import { AppConfigModule } from '../../config/app-config.module';
import { AppConfigService } from '../../config/app-config.service';
import { RedisModule } from '../../infra/redis/redis.module';

import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { LoginRateLimiterService } from './login-rate-limiter.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    AppConfigModule,
    RedisModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [AppConfigModule],
      inject: [AppConfigService],
      useFactory: (config: AppConfigService): JwtModuleOptions => ({
        secret: config.jwt.accessSecret,
        // JWT_ACCESS_TTL is a validated env string (e.g. "15m"); jsonwebtoken types
        // `expiresIn` against a literal duration union that a plain `string` can't
        // satisfy statically even though it's a valid value at runtime.
        signOptions: { expiresIn: config.jwt.accessTtl as NonNullable<SignOptions['expiresIn']> },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthRepository, LoginRateLimiterService, JwtStrategy],
})
export class AuthModule {}
