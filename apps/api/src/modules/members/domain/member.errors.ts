import {
  ConflictDomainError,
  NotFoundDomainError,
  ValidationDomainError,
} from '../../../common/errors/http-domain-errors';

export class MemberDocumentTakenDomainError extends ConflictDomainError {
  constructor() {
    super('MEMBER_DOCUMENT_TAKEN', 'Ya existe un socio con ese numero de documento');
  }
}

export class MemberNotFoundDomainError extends NotFoundDomainError {
  constructor() {
    super('MEMBER_NOT_FOUND', 'Socio no encontrado');
  }
}

export class MemberInvalidMembershipStatusFilterDomainError extends ValidationDomainError {
  constructor(value: string) {
    super(
      'MEMBER_INVALID_MEMBERSHIP_STATUS_FILTER',
      `El filtro de estado de membresia "${value}" no es valido`,
    );
  }
}

export class MemberPhotoInvalidTypeDomainError extends ValidationDomainError {
  constructor() {
    super('MEMBER_PHOTO_INVALID_TYPE', 'El archivo debe ser una imagen (jpeg, png o webp)');
  }
}
