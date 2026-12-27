import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { Catch, HttpException, HttpStatus } from '@nestjs/common';

import { DomainError } from '../errors/domain-error';
import type { ErrorResponseBody } from '../errors/error-response';

interface RequestWithId {
  id?: string | number;
}

interface ResponseLike {
  status(code: number): { json(body: ErrorResponseBody): void };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<ResponseLike>();
    const request = ctx.getRequest<RequestWithId>();
    const traceId = request.id === undefined ? null : String(request.id);

    const body = this.buildBody(exception, traceId);

    response.status(body.statusCode).json(body);
  }

  private buildBody(exception: unknown, traceId: string | null): ErrorResponseBody {
    if (exception instanceof DomainError) {
      return {
        statusCode: exception.statusCode,
        code: exception.code,
        message: exception.message,
        details: exception.details ?? null,
        traceId,
      };
    }

    if (exception instanceof HttpException) {
      return {
        statusCode: exception.getStatus(),
        code: extractHttpExceptionCode(exception),
        message: exception.message,
        details: null,
        traceId,
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_ERROR',
      message: 'Error interno del servidor',
      details: null,
      traceId,
    };
  }
}

function extractHttpExceptionCode(exception: HttpException): string {
  const response = exception.getResponse();

  if (typeof response === 'object' && response !== null && 'code' in response) {
    // Narrowed by the `in` check above; a Zod/Nest HttpException response
    // may carry its own stable `code`, which takes priority if present.
    const candidate = (response as { code: unknown }).code;
    if (typeof candidate === 'string') {
      return candidate;
    }
  }

  return 'HTTP_ERROR';
}
