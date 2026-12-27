/**
 * Which week the problem of the week is in. Weeks change on Monday at 00:00
 * UTC, and the browser works out the current one, so the pages stay static.
 */

/** Monday 21 December 2026, the first week one was shown. */
const FIRST_MONDAY = Date.UTC(2026, 11, 21);
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Weeks since the first one, counted in UTC. Negative before it. */
export function weekNumber(now: number): number {
  return Math.floor((now - FIRST_MONDAY) / WEEK_MS);
}

/** Which of the `count` rows belongs to `week`. */
export function weekIndex(week: number, count: number): number {
  return ((week % count) + count) % count;
}

/** The Monday that opens `week`, as `YYYY-MM-DD`. */
export function weekMonday(week: number): string {
  return new Date(FIRST_MONDAY + week * WEEK_MS).toISOString().slice(0, 10);
}
