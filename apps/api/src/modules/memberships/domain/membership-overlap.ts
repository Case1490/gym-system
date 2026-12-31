export interface MembershipDateRange {
  startDate: Date;
  endDate: Date;
}

/**
 * Half-open interval overlap: two ranges overlap only when each one's start
 * is strictly before the other's end. Touching endpoints (one starts exactly
 * when the other ends) do NOT count as overlap — this is what lets a
 * renewal chain from the previous `endDate` without tripping this check.
 */
export function membershipRangesOverlap(a: MembershipDateRange, b: MembershipDateRange): boolean {
  return a.startDate < b.endDate && b.startDate < a.endDate;
}
