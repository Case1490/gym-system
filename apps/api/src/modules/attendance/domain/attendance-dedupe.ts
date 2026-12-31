const MS_PER_MINUTE = 60_000;

/**
 * True when `lastCheckedInAt` falls inside the configured debounce window
 * counted back from `now`. `null` means no prior check-in exists, so it can
 * never be a duplicate.
 */
export function isDuplicateCheckin(
  lastCheckedInAt: Date | null,
  now: Date,
  windowMinutes: number,
): boolean {
  if (!lastCheckedInAt) {
    return false;
  }

  return now.getTime() - lastCheckedInAt.getTime() < windowMinutes * MS_PER_MINUTE;
}
