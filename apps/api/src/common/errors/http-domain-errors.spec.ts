import { describe, expect, it } from 'vitest';

import { DomainError } from './domain-error';
import { ConflictDomainError, NotFoundDomainError } from './http-domain-errors';

describe('DomainError hierarchy', () => {
  it('carries a stable statusCode and code per instance', () => {
    const error = new ConflictDomainError(
      'MEMBERSHIP_ALREADY_ACTIVE',
      'La membresia ya esta activa',
    );

    expect(error).toBeInstanceOf(DomainError);
    expect(error.statusCode).toBe(409);
    expect(error.code).toBe('MEMBERSHIP_ALREADY_ACTIVE');
  });

  it('defaults details to undefined when not provided', () => {
    const error = new NotFoundDomainError('MEMBER_NOT_FOUND', 'El socio no existe');

    expect(error.statusCode).toBe(404);
    expect(error.details).toBeUndefined();
  });

  it('keeps details when provided', () => {
    const error = new NotFoundDomainError('MEMBER_NOT_FOUND', 'El socio no existe', {
      memberId: 'abc',
    });

    expect(error.details).toEqual({ memberId: 'abc' });
  });
});
