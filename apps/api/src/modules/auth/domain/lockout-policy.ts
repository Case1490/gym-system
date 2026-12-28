export function isLockedOut(failedAttempts: number, maxFailedAttempts: number): boolean {
  return failedAttempts >= maxFailedAttempts;
}
