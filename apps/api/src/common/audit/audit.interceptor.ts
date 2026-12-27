import type { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Prisma } from '@prisma/client';
import type { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { PrismaService } from '../../infra/prisma/prisma.service';

import type { AuditMetadata } from './audit.constants';
import { AUDIT_METADATA_KEY } from './audit.constants';

interface AuditableRequest {
  id?: string | number;
  user?: { id: string };
  params: Record<string, string>;
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const metadata = this.reflector.get<AuditMetadata | undefined>(
      AUDIT_METADATA_KEY,
      context.getHandler(),
    );

    if (!metadata) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<AuditableRequest>();

    return next.handle().pipe(
      tap((result: unknown) => {
        void this.recordAuditLog(metadata, request, result);
      }),
    );
  }

  private async recordAuditLog(
    metadata: AuditMetadata,
    request: AuditableRequest,
    result: unknown,
  ): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        actorUserId: request.user?.id ?? null,
        action: metadata.action,
        entityType: metadata.entityType,
        entityId: extractEntityId(result, request.params),
        afterData: toJsonValue(result),
        traceId: request.id === undefined ? null : String(request.id),
      },
    });
  }
}

function extractEntityId(result: unknown, params: Record<string, string>): string {
  if (hasStringId(result)) {
    return result.id;
  }

  if (typeof params.id === 'string' && params.id.length > 0) {
    return params.id;
  }

  return 'unknown';
}

function hasStringId(value: unknown): value is { id: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    // Narrowed by the `in` check above; only the `id` field's type is unknown here.
    typeof (value as { id: unknown }).id === 'string'
  );
}

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  // Controller results handed to this interceptor are DTOs already meant to
  // be serialized as the HTTP response body, so they are JSON-serializable.
  return value as Prisma.InputJsonValue;
}
