import type { DomainErrorDetails } from './domain-error';

export interface ErrorResponseBody {
  statusCode: number;
  code: string;
  message: string;
  details: DomainErrorDetails | null;
  traceId: string | null;
}
