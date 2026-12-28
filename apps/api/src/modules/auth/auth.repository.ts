import { Injectable } from '@nestjs/common';
import type { RefreshToken, User } from '@prisma/client';

import { PrismaService } from '../../infra/prisma/prisma.service';

export interface CreateRefreshTokenInput {
  userId: string;
  familyId: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface RotateRefreshTokenInput {
  oldTokenId: string;
  newTokenHash: string;
  familyId: string;
  userId: string;
  newExpiresAt: Date;
}

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findActiveUserByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: { email, isActive: true, deletedAt: null },
    });
  }

  findActiveUserById(id: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: { id, isActive: true, deletedAt: null },
    });
  }

  createRefreshToken(input: CreateRefreshTokenInput): Promise<RefreshToken> {
    return this.prisma.refreshToken.create({ data: input });
  }

  findRefreshTokenByHash(tokenHash: string): Promise<RefreshToken | null> {
    return this.prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  async rotateRefreshToken(input: RotateRefreshTokenInput): Promise<RefreshToken> {
    const [, created] = await this.prisma.$transaction([
      this.prisma.refreshToken.update({
        where: { id: input.oldTokenId },
        data: { revokedAt: new Date(), replacedByTokenHash: input.newTokenHash },
      }),
      this.prisma.refreshToken.create({
        data: {
          userId: input.userId,
          familyId: input.familyId,
          tokenHash: input.newTokenHash,
          expiresAt: input.newExpiresAt,
        },
      }),
    ]);

    return created;
  }

  async revokeToken(tokenHash: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeFamily(familyId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
