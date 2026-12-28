import { randomUUID } from 'node:crypto';

import type { AuthUser, LoginRequest } from '@gymcore/contracts';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { User } from '@prisma/client';

import { AuthRepository } from './auth.repository';
import {
  AccountDisabledDomainError,
  InvalidCredentialsDomainError,
  RefreshTokenInvalidDomainError,
  RefreshTokenReusedDomainError,
  TooManyAttemptsDomainError,
} from './domain/auth.errors';
import { verifyPassword } from './domain/password-hasher';
import {
  generateRefreshToken,
  hashRefreshToken,
  refreshTokenExpiryFrom,
} from './domain/refresh-token';
import { decideRefreshOutcome } from './domain/token-family';
import { LoginRateLimiterService } from './login-rate-limiter.service';

export interface AuthTokensResult {
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
  user: AuthUser;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly rateLimiter: LoginRateLimiterService,
    private readonly jwtService: JwtService,
  ) {}

  async login(credentials: LoginRequest): Promise<AuthTokensResult> {
    const normalizedEmail = credentials.email.toLowerCase();

    if (await this.rateLimiter.isLocked(normalizedEmail)) {
      throw new TooManyAttemptsDomainError();
    }

    const user = await this.authRepository.findActiveUserByEmail(normalizedEmail);
    const passwordMatches = user
      ? await verifyPassword(user.passwordHash, credentials.password)
      : false;

    if (!user || !passwordMatches) {
      await this.rateLimiter.registerFailedAttempt(normalizedEmail);
      throw new InvalidCredentialsDomainError();
    }

    await this.rateLimiter.reset(normalizedEmail);

    return this.issueTokenPair(user, randomUUID());
  }

  async refresh(rawRefreshToken: string): Promise<AuthTokensResult> {
    const record = await this.authRepository.findRefreshTokenByHash(
      hashRefreshToken(rawRefreshToken),
    );
    const decision = decideRefreshOutcome(record, new Date());

    if (decision.outcome === 'reused') {
      await this.authRepository.revokeFamily(decision.familyId);
      throw new RefreshTokenReusedDomainError();
    }

    if (decision.outcome === 'not-found' || decision.outcome === 'expired') {
      throw new RefreshTokenInvalidDomainError();
    }

    const { record: validRecord } = decision;
    const user = await this.authRepository.findActiveUserById(validRecord.userId);
    if (!user) {
      throw new RefreshTokenInvalidDomainError();
    }

    const newRawToken = generateRefreshToken();
    const newExpiresAt = refreshTokenExpiryFrom(new Date());

    await this.authRepository.rotateRefreshToken({
      oldTokenId: validRecord.id,
      newTokenHash: hashRefreshToken(newRawToken),
      familyId: validRecord.familyId,
      userId: validRecord.userId,
      newExpiresAt,
    });

    const accessToken = await this.signAccessToken(user);

    return {
      accessToken,
      refreshToken: newRawToken,
      refreshTokenExpiresAt: newExpiresAt,
      user: toAuthUser(user),
    };
  }

  async logout(rawRefreshToken: string | null): Promise<void> {
    if (!rawRefreshToken) {
      return;
    }

    await this.authRepository.revokeToken(hashRefreshToken(rawRefreshToken));
  }

  async me(userId: string): Promise<AuthUser> {
    const user = await this.authRepository.findActiveUserById(userId);
    if (!user) {
      throw new AccountDisabledDomainError();
    }

    return toAuthUser(user);
  }

  private async issueTokenPair(user: User, familyId: string): Promise<AuthTokensResult> {
    const rawRefreshToken = generateRefreshToken();
    const expiresAt = refreshTokenExpiryFrom(new Date());

    await this.authRepository.createRefreshToken({
      userId: user.id,
      familyId,
      tokenHash: hashRefreshToken(rawRefreshToken),
      expiresAt,
    });

    const accessToken = await this.signAccessToken(user);

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      refreshTokenExpiresAt: expiresAt,
      user: toAuthUser(user),
    };
  }

  private signAccessToken(user: User): Promise<string> {
    return this.jwtService.signAsync({ sub: user.id, email: user.email, role: user.role });
  }
}

function toAuthUser(user: User): AuthUser {
  return { id: user.id, email: user.email, fullName: user.fullName, role: user.role };
}
