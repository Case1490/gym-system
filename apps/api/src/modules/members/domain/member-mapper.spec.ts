import type { Member } from '@prisma/client';
import { describe, expect, it } from 'vitest';

import { toMemberResponse } from './member-mapper';

function buildMember(overrides: Partial<Member> = {}): Member {
  return {
    id: 'member-1',
    documentId: '12345678',
    fullName: 'Socia Demo',
    email: 'demo@gymcore.pe',
    phone: '999999999',
    birthDate: new Date('1990-05-20T00:00:00.000Z'),
    address: 'Av. Siempre Viva 123',
    emergencyContactName: 'Contacto Demo',
    emergencyContactPhone: '988888888',
    medicalNotes: 'Asma leve',
    photoUrl: null,
    qrCode: 'http://minio/gymcore/members/member-1/qr.png',
    deletedAt: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    ...overrides,
  };
}

describe('toMemberResponse', () => {
  it('includes medical fields when the role can read MedicalRecord', () => {
    const response = toMemberResponse(buildMember(), { canReadMedicalRecord: true });

    expect(response).toMatchObject({
      id: 'member-1',
      documentId: '12345678',
      medicalNotes: 'Asma leve',
      emergencyContactName: 'Contacto Demo',
      emergencyContactPhone: '988888888',
    });
    expect(response.birthDate).toBe('1990-05-20');
  });

  it('omits medical fields entirely when the role cannot read MedicalRecord', () => {
    const response = toMemberResponse(buildMember(), { canReadMedicalRecord: false });

    expect(response).not.toHaveProperty('medicalNotes');
    expect(response).not.toHaveProperty('emergencyContactName');
    expect(response).not.toHaveProperty('emergencyContactPhone');
    expect(response.fullName).toBe('Socia Demo');
  });
});
