import {
  ConflictDomainError,
  NotFoundDomainError,
  ValidationDomainError,
} from '../../../common/errors/http-domain-errors';

export class MembershipOverlapDomainError extends ConflictDomainError {
  constructor() {
    super(
      'MEMBERSHIP_OVERLAP',
      'El socio ya tiene una membresia activa que se solapa con esas fechas',
    );
  }
}

export class FreezeLimitExceededDomainError extends ConflictDomainError {
  constructor() {
    super(
      'FREEZE_LIMIT_EXCEEDED',
      'Los dias de congelamiento solicitados exceden el limite permitido por el plan',
    );
  }
}

export class MembershipNotFoundDomainError extends NotFoundDomainError {
  constructor() {
    super('MEMBERSHIP_NOT_FOUND', 'Membresia no encontrada');
  }
}

// Same code as members/domain/member.errors.ts::MemberNotFoundDomainError by
// design (not a reuse of that class) — same precedent as
// attendance/domain/attendance.errors.ts::AttendanceMemberNotFoundDomainError,
// keeping each module's domain errors self-contained.
export class MembershipMemberNotFoundDomainError extends NotFoundDomainError {
  constructor() {
    super('MEMBER_NOT_FOUND', 'Socio no encontrado');
  }
}

// Same code as plans/domain/plan.errors.ts::PlanNotFoundDomainError, same
// reasoning as MembershipMemberNotFoundDomainError above.
export class MembershipPlanNotFoundDomainError extends NotFoundDomainError {
  constructor() {
    super('PLAN_NOT_FOUND', 'Plan no encontrado');
  }
}

export class PlanMissingDurationDomainError extends ValidationDomainError {
  constructor() {
    super(
      'PLAN_MISSING_DURATION',
      'El plan no tiene duracion en dias configurada; no se puede calcular la vigencia',
    );
  }
}

export class MembershipNotFrozenDomainError extends ConflictDomainError {
  constructor() {
    super('MEMBERSHIP_NOT_FROZEN', 'La membresia no esta congelada');
  }
}

export class MembershipInvalidFilterDomainError extends ValidationDomainError {
  constructor(field: string, value: string) {
    super('MEMBERSHIP_INVALID_FILTER', `El filtro "${field}" con valor "${value}" no es valido`);
  }
}
