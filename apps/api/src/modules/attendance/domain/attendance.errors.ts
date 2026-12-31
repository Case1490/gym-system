import {
  ConflictDomainError,
  NotFoundDomainError,
  ValidationDomainError,
} from '../../../common/errors/http-domain-errors';

export class AttendanceMemberNotFoundDomainError extends NotFoundDomainError {
  constructor() {
    super('MEMBER_NOT_FOUND', 'Socio no encontrado');
  }
}

export class AttendanceDuplicateDomainError extends ConflictDomainError {
  constructor() {
    super('ATTENDANCE_DUPLICATE', 'Ya se registro un check-in reciente para este socio');
  }
}

export class AttendanceInvalidFilterDomainError extends ValidationDomainError {
  constructor(field: string, value: string) {
    super('ATTENDANCE_INVALID_FILTER', `El filtro "${field}" con valor "${value}" no es valido`);
  }
}
