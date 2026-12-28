import { DomainError } from '../../../common/errors/domain-error';
import { UnauthorizedDomainError } from '../../../common/errors/http-domain-errors';

export class InvalidCredentialsDomainError extends UnauthorizedDomainError {
  constructor() {
    super('INVALID_CREDENTIALS', 'Credenciales invalidas');
  }
}

export class AccountDisabledDomainError extends UnauthorizedDomainError {
  constructor() {
    super('ACCOUNT_DISABLED', 'La cuenta esta inactiva o no existe');
  }
}

export class RefreshTokenInvalidDomainError extends UnauthorizedDomainError {
  constructor() {
    super('REFRESH_TOKEN_INVALID', 'El token de refresco no es valido o expiro');
  }
}

export class RefreshTokenReusedDomainError extends UnauthorizedDomainError {
  constructor() {
    super('REFRESH_TOKEN_REUSED', 'Se detecto reuso de un token de refresco revocado');
  }
}

export class TooManyAttemptsDomainError extends DomainError {
  readonly statusCode = 429;
  readonly code = 'TOO_MANY_ATTEMPTS';

  constructor() {
    super('Demasiados intentos fallidos. Intenta mas tarde.');
  }
}
