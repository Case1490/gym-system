import { describe, expect, it } from 'vitest';

import { AbilityFactory } from './ability.factory';

describe('AbilityFactory', () => {
  const factory = new AbilityFactory();

  it('grants ADMIN manage access to everything', () => {
    const ability = factory.createForRole('ADMIN');

    expect(ability.can('manage', 'all')).toBe(true);
    expect(ability.can('manage', 'MedicalRecord')).toBe(true);
    expect(ability.can('delete', 'Staff')).toBe(true);
  });

  it('grants RECEPTION access to MedicalRecord but not Staff or Audit', () => {
    const ability = factory.createForRole('RECEPTION');

    expect(ability.can('manage', 'MedicalRecord')).toBe(true);
    expect(ability.can('manage', 'Member')).toBe(true);
    expect(ability.can('read', 'Class')).toBe(true);
    expect(ability.cannot('manage', 'Staff')).toBe(true);
    expect(ability.cannot('read', 'Audit')).toBe(true);
    expect(ability.cannot('manage', 'Routine')).toBe(true);
  });

  it('grants COACH access to Routine and Class but not MedicalRecord or Payment', () => {
    const ability = factory.createForRole('COACH');

    expect(ability.can('manage', 'Routine')).toBe(true);
    expect(ability.can('manage', 'Class')).toBe(true);
    expect(ability.can('read', 'Member')).toBe(true);
    expect(ability.cannot('read', 'MedicalRecord')).toBe(true);
    expect(ability.cannot('manage', 'Payment')).toBe(true);
    expect(ability.cannot('manage', 'Staff')).toBe(true);
  });

  it('grants MEMBER no permissions in the matrix', () => {
    const ability = factory.createForRole('MEMBER');

    expect(ability.cannot('read', 'Member')).toBe(true);
    expect(ability.cannot('read', 'Class')).toBe(true);
    expect(ability.cannot('manage', 'all')).toBe(true);
  });
});
