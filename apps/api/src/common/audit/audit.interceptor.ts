import type { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Prisma } from '@prisma/client';
import type { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';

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

    // switchMap (not tap) so a failed audit write surfaces as a request
    // error instead of a silently-swallowed rejection: auditing is mandatory
    // for the actions this decorator is applied to, so the response must not
    // report success unless the audit row was actually written.
    return next.handle().pipe(
      switchMap(async (result: unknown) => {
        await this.recordAuditLog(metadata, request, result);
        return result;
      }),
    );
  }

  private async recordAuditLog(
    metadata: AuditMetadata,
    request: AuditableRequest,
    result: unknown,
  ): Promise<void> {
    const data: Prisma.AuditLogUncheckedCreateInput = {
      actorUserId: request.user?.id ?? null,
      action: metadata.action,
      entityType: metadata.entityType,
      entityId: extractEntityId(result, request.params),
      traceId: sanitizeTraceId(request.id),
    };

    if (metadata.captureResult) {
      data.afterData = toJsonValue(result);
    }

    await this.prisma.auditLog.create({ data });
  }
}

// Request ids may originate from the client-supplied `x-request-id` header
// (see main.ts's pinoHttp.genReqId), so they are untrusted input: reject
// anything outside a safe charset/length before it is persisted, to keep an
// attacker from injecting control characters into audit_logs or any log line
// that later echoes this traceId.
const TRACE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,100}$/;

function sanitizeTraceId(id: string | number | undefined): string | null {
  if (id === undefined) {
    return null;
  }

  const candidate = String(id);
  return TRACE_ID_PATTERN.test(candidate) ? candidate : null;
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
