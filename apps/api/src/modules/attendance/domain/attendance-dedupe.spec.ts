import { describe, expect, it } from 'vitest';

import { isDuplicateCheckin } from './attendance-dedupe';

describe('isDuplicateCheckin', () => {
  const now = new Date('2026-12-31T12:00:00.000Z');

  it('returns false when there is no prior check-in', () => {
    expect(isDuplicateCheckin(null, now, 60)).toBe(false);
  });

  it('returns true when the prior check-in is inside the window', () => {
    const lastCheckedInAt = new Date('2026-12-31T11:30:00.000Z');
    expect(isDuplicateCheckin(lastCheckedInAt, now, 60)).toBe(true);
  });

  it('returns false once the prior check-in is outside the window', () => {
    const lastCheckedInAt = new Date('2026-12-31T10:00:00.000Z');
    expect(isDuplicateCheckin(lastCheckedInAt, now, 60)).toBe(false);
  });

  it('treats the exact window boundary as no longer a duplicate', () => {
    const lastCheckedInAt = new Date('2026-12-31T11:00:00.000Z');
    expect(isDuplicateCheckin(lastCheckedInAt, now, 60)).toBe(false);
  });
});
