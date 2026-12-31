import type { MemberMembershipStatusFilter } from '@gymcore/contracts';

/**
 * Persisted states that are set explicitly (by a manual action or a future
 * reactivation engine, T-4.2) and are not derived from `endDate` math. A
 * frozen membership has no `frozenUntil` field in the schema today, so
 * "frozen" is an input this engine receives and passes through unchanged —
 * its clock is paused until something else (T-4.2) changes the status.
 */
const PASSTHROUGH_STATUSES: ReadonlySet<MemberMembershipStatusFilter> = new Set([
  'FROZEN',
  'CANCELLED',
  'INACTIVE',
]);

export interface MembershipStatusEngineInput {
  status: MemberMembershipStatusFilter;
  endDate: Date;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toUtcDayNumber(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** Whole calendar days from `from`'s UTC day to `to`'s UTC day (ignores time of day). */
function daysBetweenUtcDays(from: Date, to: Date): number {
  return Math.round((toUtcDayNumber(to) - toUtcDayNumber(from)) / MS_PER_DAY);
}

/**
 * Derives a member's display status for `now` from their current/most-relevant
 * membership. Pure: no I/O, no implicit clock — `now` is always explicit.
 *
 * Rules:
 * - No membership at all → INACTIVE.
 * - Persisted FROZEN | CANCELLED | INACTIVE → passed through unchanged
 *   (manual/terminal states, not date-derived; CANCELLED is out of scope for
 *   this engine per ROADMAP T-3.2, just preserved if encountered).
 * - Otherwise (persisted ACTIVE | EXPIRING | OVERDUE) the status is
 *   recomputed from `endDate` vs `now`, by calendar day (UTC), not exact
 *   instant — a membership that expires at any time "today" counts as day 0:
 *   - `endDate` day < `now` day → OVERDUE (already expired; no second grace
 *     threshold is defined in ROADMAP, so any elapsed day is OVERDUE).
 *   - `endDate` day is within `expiringSoonDays` of `now` day (inclusive,
 *     covers "vence hoy" = 0 and "vence mañana" = 1) → EXPIRING.
 *   - otherwise → ACTIVE.
 */
export function deriveMembershipDisplayStatus(
  membership: MembershipStatusEngineInput | null | undefined,
  now: Date,
  expiringSoonDays: number,
): MemberMembershipStatusFilter {
  if (!membership) {
    return 'INACTIVE';
  }

  if (PASSTHROUGH_STATUSES.has(membership.status)) {
    return membership.status;
  }

  const daysUntilEnd = daysBetweenUtcDays(now, membership.endDate);

  if (daysUntilEnd < 0) {
    return 'OVERDUE';
  }

  if (daysUntilEnd <= expiringSoonDays) {
    return 'EXPIRING';
  }

  return 'ACTIVE';
}
