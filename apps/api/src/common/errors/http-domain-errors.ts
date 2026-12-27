import { DomainError, type DomainErrorDetails } from './domain-error';

export class ValidationDomainError extends DomainError {
  readonly statusCode = 400;

  constructor(
    readonly code: string,
    message: string,
    details?: DomainErrorDetails,
  ) {
    super(message, details);
  }
}

export class UnauthorizedDomainError extends DomainError {
  readonly statusCode = 401;

  constructor(
    readonly code: string,
    message: string,
    details?: DomainErrorDetails,
  ) {
    super(message, details);
  }
}

export class ForbiddenDomainError extends DomainError {
  readonly statusCode = 403;

  constructor(
    readonly code: string,
    message: string,
    details?: DomainErrorDetails,
  ) {
    super(message, details);
  }
}

export class NotFoundDomainError extends DomainError {
  readonly statusCode = 404;

  constructor(
    readonly code: string,
    message: string,
    details?: DomainErrorDetails,
  ) {
    super(message, details);
  }
}

export class ConflictDomainError extends DomainError {
  readonly statusCode = 409;

  constructor(
    readonly code: string,
    message: string,
    details?: DomainErrorDetails,
  ) {
    super(message, details);
  }
}
