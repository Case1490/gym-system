import { describe, expect, it } from 'vitest';

import { deniedReasonForStatus, isCheckinAllowed } from './checkin-decision';

describe('isCheckinAllowed', () => {
  it.each([
    ['ACTIVE', true],
    ['EXPIRING', true],
    ['OVERDUE', false],
    ['FROZEN', false],
    ['CANCELLED', false],
    ['INACTIVE', false],
  ] as const)('%s -> %s', (status, expected) => {
    expect(isCheckinAllowed(status)).toBe(expected);
  });
});

describe('deniedReasonForStatus', () => {
  it('returns null for allowed statuses', () => {
    expect(deniedReasonForStatus('ACTIVE')).toBeNull();
    expect(deniedReasonForStatus('EXPIRING')).toBeNull();
  });

  it('returns a human-readable reason for each denied status', () => {
    expect(deniedReasonForStatus('OVERDUE')).toBe('Membresia vencida');
    expect(deniedReasonForStatus('FROZEN')).toBe('Membresia congelada');
    expect(deniedReasonForStatus('CANCELLED')).toBe('Membresia cancelada');
    expect(deniedReasonForStatus('INACTIVE')).toBe('Socio sin membresia activa');
  });
});
