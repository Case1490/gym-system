import { describe, expect, it } from 'vitest';

import { decideRefreshOutcome, type RefreshTokenRecordLike } from './token-family';

const now = new Date('2026-01-01T00:00:00.000Z');

function record(overrides: Partial<RefreshTokenRecordLike> = {}): RefreshTokenRecordLike {
  return {
    id: 'token-1',
    userId: 'user-1',
    familyId: 'family-1',
    revokedAt: null,
    expiresAt: new Date('2026-01-08T00:00:00.000Z'),
    ...overrides,
  };
}

describe('decideRefreshOutcome', () => {
  it('reports not-found when there is no matching record', () => {
    expect(decideRefreshOutcome(null, now)).toEqual({ outcome: 'not-found' });
  });

  it('reports reused when the record was already revoked', () => {
    const revoked = record({ revokedAt: new Date('2025-12-31T00:00:00.000Z') });

    expect(decideRefreshOutcome(revoked, now)).toEqual({ outcome: 'reused', familyId: 'family-1' });
  });

  it('reports expired when the record is past its ttl', () => {
    const expired = record({ expiresAt: new Date('2025-12-31T00:00:00.000Z') });

    expect(decideRefreshOutcome(expired, now)).toEqual({ outcome: 'expired' });
  });

  it('reports valid for an active, unexpired record', () => {
    const active = record();

    expect(decideRefreshOutcome(active, now)).toEqual({ outcome: 'valid', record: active });
  });
});
