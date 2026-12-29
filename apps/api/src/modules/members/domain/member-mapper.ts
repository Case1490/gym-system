import type { MemberResponse } from '@gymcore/contracts';
import type { Member } from '@prisma/client';

export interface MemberMapperOptions {
  canReadMedicalRecord: boolean;
}

export function toMemberResponse(member: Member, options: MemberMapperOptions): MemberResponse {
  const base: MemberResponse = {
    id: member.id,
    documentId: member.documentId,
    fullName: member.fullName,
    email: member.email,
    phone: member.phone,
    birthDate: member.birthDate ? member.birthDate.toISOString().slice(0, 10) : null,
    address: member.address,
    photoUrl: member.photoUrl,
    qrCode: member.qrCode,
    createdAt: member.createdAt.toISOString(),
    updatedAt: member.updatedAt.toISOString(),
  };

  if (!options.canReadMedicalRecord) {
    return base;
  }

  return {
    ...base,
    emergencyContactName: member.emergencyContactName,
    emergencyContactPhone: member.emergencyContactPhone,
    medicalNotes: member.medicalNotes,
  };
}
