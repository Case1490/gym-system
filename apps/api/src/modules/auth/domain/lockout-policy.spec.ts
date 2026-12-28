import { describe, expect, it } from 'vitest';

import { isLockedOut } from './lockout-policy';

describe('isLockedOut', () => {
  it('is not locked below the threshold', () => {
    expect(isLockedOut(4, 5)).toBe(false);
  });

  it('locks once the threshold is reached', () => {
    expect(isLockedOut(5, 5)).toBe(true);
  });

  it('stays locked above the threshold', () => {
    expect(isLockedOut(9, 5)).toBe(true);
  });
});
