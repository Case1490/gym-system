import type { MemberMembershipStatusFilter } from '@gymcore/contracts';

/** ACTIVE and EXPIRING let a member through; any other derived status denies entry. */
export function isCheckinAllowed(status: MemberMembershipStatusFilter): boolean {
  return status === 'ACTIVE' || status === 'EXPIRING';
}

const DENIED_REASON_BY_STATUS: Partial<Record<MemberMembershipStatusFilter, string>> = {
  OVERDUE: 'Membresia vencida',
  FROZEN: 'Membresia congelada',
  CANCELLED: 'Membresia cancelada',
  INACTIVE: 'Socio sin membresia activa',
};

export function deniedReasonForStatus(status: MemberMembershipStatusFilter): string | null {
  if (isCheckinAllowed(status)) {
    return null;
  }

  return DENIED_REASON_BY_STATUS[status] ?? 'Membresia no vigente';
}
