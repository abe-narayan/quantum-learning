/**
 * Calendar-day arithmetic for the review queue and the weekly goal.
 *
 * A "day" is an integer: whole days since 1970-01-01 in the reader's local
 * time zone, so "did you study on Tuesday" means the reader's Tuesday. The
 * offset is the value `Date#getTimezoneOffset` returns (minutes, positive west
 * of UTC) and is a parameter so tests can pin it; callers in the browser omit
 * it and get the local zone for that instant, which also handles a daylight
 * saving change correctly on each side of it.
 */
const MS_PER_DAY = 86_400_000;

export function dayOf(timestamp: number, tzOffsetMinutes = new Date(timestamp).getTimezoneOffset()): number {
  return Math.floor((timestamp - tzOffsetMinutes * 60_000) / MS_PER_DAY);
}

/** A day number as its calendar date, "2026-12-26", which is how study days are stored. */
export function dayString(day: number): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

/** `null` for anything but a real date written that way. */
export function dayFromString(date: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const day = Date.parse(date) / MS_PER_DAY;
  return Number.isInteger(day) && dayString(day) === date ? day : null;
}

/** Monday of the week containing `day`, as a day number. 1970-01-01 was a
 *  Thursday, so day 0 sits three days after Monday (day -3). */
export function weekStartOf(day: number): number {
  return day - ((((day + 3) % 7) + 7) % 7);
}
