/**
 * Dates of Current Quantum entries are "YYYY-MM-DD", or "YYYY-MM" when only
 * the month is known, and no day is ever invented. They are read and printed
 * in UTC so a timezone can't move them.
 */
function format(iso: string, options: Intl.DateTimeFormatOptions): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day ?? 1)).toLocaleDateString("en-US", {
    ...options,
    day: day ? "numeric" : undefined,
    timeZone: "UTC",
  });
}

/** "December 9, 2024", or "November 1994". */
export function formatEntryDate(iso: string): string {
  return format(iso, { year: "numeric", month: "long" });
}

/** "December 9", or "November", for use under a year heading. */
export function formatDayMonth(iso: string): string {
  return format(iso, { month: "long" });
}
