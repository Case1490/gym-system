import { describe, expect, it } from 'vitest';

import { deriveMembershipDisplayStatus } from './membership-status-engine';

const NOW = new Date('2026-06-15T12:00:00.000Z');
const EXPIRING_SOON_DAYS = 5;

function endingInDays(days: number): Date {
  return new Date(Date.UTC(2026, 5, 15 + days, 8, 0, 0));
}

describe('deriveMembershipDisplayStatus', () => {
  it('returns INACTIVE when the member has no membership', () => {
    expect(deriveMembershipDisplayStatus(null, NOW, EXPIRING_SOON_DAYS)).toBe('INACTIVE');
    expect(deriveMembershipDisplayStatus(undefined, NOW, EXPIRING_SOON_DAYS)).toBe('INACTIVE');
  });

  it('returns ACTIVE when endDate is further away than the margin', () => {
    const membership = { status: 'ACTIVE' as const, endDate: endingInDays(EXPIRING_SOON_DAYS + 1) };
    expect(deriveMembershipDisplayStatus(membership, NOW, EXPIRING_SOON_DAYS)).toBe('ACTIVE');
  });

  it('returns EXPIRING exactly at the margin boundary (ACTIVE -> EXPIRING)', () => {
    const membership = { status: 'ACTIVE' as const, endDate: endingInDays(EXPIRING_SOON_DAYS) };
    expect(deriveMembershipDisplayStatus(membership, NOW, EXPIRING_SOON_DAYS)).toBe('EXPIRING');
  });

  it('returns EXPIRING when the membership expires today ("vence hoy")', () => {
    const membership = { status: 'ACTIVE' as const, endDate: endingInDays(0) };
    expect(deriveMembershipDisplayStatus(membership, NOW, EXPIRING_SOON_DAYS)).toBe('EXPIRING');
  });

  it('returns EXPIRING when the membership expires tomorrow ("vence mañana")', () => {
    const membership = { status: 'ACTIVE' as const, endDate: endingInDays(1) };
    expect(deriveMembershipDisplayStatus(membership, NOW, EXPIRING_SOON_DAYS)).toBe('EXPIRING');
  });

  it('returns OVERDUE the day after endDate passes (EXPIRING -> OVERDUE at midnight)', () => {
    const membership = { status: 'ACTIVE' as const, endDate: endingInDays(-1) };
    expect(deriveMembershipDisplayStatus(membership, NOW, EXPIRING_SOON_DAYS)).toBe('OVERDUE');
  });

  it('treats OVERDUE as a day-boundary comparison, not an exact instant', () => {
    const endedLateYesterday = new Date('2026-06-14T23:59:59.000Z');
    const earlyToday = new Date('2026-06-15T00:00:01.000Z');
    const membership = { status: 'OVERDUE' as const, endDate: endedLateYesterday };
    expect(deriveMembershipDisplayStatus(membership, earlyToday, EXPIRING_SOON_DAYS)).toBe(
      'OVERDUE',
    );
  });

  it('recomputes from dates even if the persisted status is stale', () => {
    const staleActive = { status: 'ACTIVE' as const, endDate: endingInDays(-3) };
    expect(deriveMembershipDisplayStatus(staleActive, NOW, EXPIRING_SOON_DAYS)).toBe('OVERDUE');
  });

  it('passes through FROZEN regardless of endDate, including one that ends today', () => {
    const frozenEndingToday = { status: 'FROZEN' as const, endDate: endingInDays(0) };
    expect(deriveMembershipDisplayStatus(frozenEndingToday, NOW, EXPIRING_SOON_DAYS)).toBe(
      'FROZEN',
    );

    const frozenAlreadyPastEnd = { status: 'FROZEN' as const, endDate: endingInDays(-10) };
    expect(deriveMembershipDisplayStatus(frozenAlreadyPastEnd, NOW, EXPIRING_SOON_DAYS)).toBe(
      'FROZEN',
    );
  });

  it('passes through CANCELLED unchanged (out of scope for this engine)', () => {
    const membership = { status: 'CANCELLED' as const, endDate: endingInDays(10) };
    expect(deriveMembershipDisplayStatus(membership, NOW, EXPIRING_SOON_DAYS)).toBe('CANCELLED');
  });

  it('passes through a persisted INACTIVE membership unchanged', () => {
    const membership = { status: 'INACTIVE' as const, endDate: endingInDays(10) };
    expect(deriveMembershipDisplayStatus(membership, NOW, EXPIRING_SOON_DAYS)).toBe('INACTIVE');
  });
});
