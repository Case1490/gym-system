import {
  ConflictDomainError,
  NotFoundDomainError,
  ValidationDomainError,
} from '../../../common/errors/http-domain-errors';

export class PlanNotFoundDomainError extends NotFoundDomainError {
  constructor() {
    super('PLAN_NOT_FOUND', 'Plan no encontrado');
  }
}

export class PlanInUseDomainError extends ConflictDomainError {
  constructor() {
    super('PLAN_IN_USE', 'El plan tiene membresias vigentes y no se puede eliminar');
  }
}

export class PlanInvalidFilterDomainError extends ValidationDomainError {
  constructor(field: string, value: string) {
    super('PLAN_INVALID_FILTER', `El filtro "${field}" con valor "${value}" no es valido`);
  }
}
