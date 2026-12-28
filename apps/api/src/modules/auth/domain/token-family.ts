export interface RefreshTokenRecordLike {
  id: string;
  userId: string;
  familyId: string;
  revokedAt: Date | null;
  expiresAt: Date;
}

export type RefreshDecision =
  | { outcome: 'not-found' }
  | { outcome: 'expired' }
  | { outcome: 'reused'; familyId: string }
  | { outcome: 'valid'; record: RefreshTokenRecordLike };

export function decideRefreshOutcome(
  record: RefreshTokenRecordLike | null,
  now: Date,
): RefreshDecision {
  if (!record) {
    return { outcome: 'not-found' };
  }

  if (record.revokedAt !== null) {
    return { outcome: 'reused', familyId: record.familyId };
  }

  if (record.expiresAt.getTime() <= now.getTime()) {
    return { outcome: 'expired' };
  }

  return { outcome: 'valid', record };
}
