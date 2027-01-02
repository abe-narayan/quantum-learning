// Server only, and pure: which email, if any, one reader is due today. Days are
// the reader's own. The job runs once a day and catches up on a missed one.
import { offsetMinutes, type EmailFacts } from "@/lib/accounts/summary";
import type { EmailPrefs } from "@/lib/accounts/types";
import type { Change } from "@/lib/changelog";
import { dayOf, dayString, weekStartOf } from "@/lib/learning/days";

/** Weekly and review emails stop for a reader who has not studied this long. */
export const PAUSE_AFTER_DAYS = 14;
/** Automatic emails in one of the reader's weeks, sign-in mail aside. */
export const WEEK_CAP = 2;

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** Days after the first yes in which the welcome is still worth sending. */
const WELCOME_DAYS = 14;
/** The new-lessons email comes at most this often, and looks back no further. */
const LESSONS_GAP_DAYS = 28;
const LESSONS_LOOKBACK_DAYS = 45;

export type LogRow = { kind: string; period: string; claimedAt: number };

export type Candidate = {
  now: number;
  timeZone: string;
  /** The lists that are on, each with the time it was turned on. */
  lists: Partial<Record<keyof EmailPrefs, number>>;
  /** Null until the reader has synced any progress. */
  facts: Pick<EmailFacts, "daysSinceStudy" | "reviewsDue" | "weekMet"> | null;
  log: readonly LogRow[];
};

export type Plan =
  | { kind: "welcome" | "weekly" | "reviews"; period: string }
  | { kind: "lessons"; period: string; items: Change[] };

export const localDay = (at: number, timeZone: string) => dayOf(at, offsetMinutes(at, timeZone));

export function planEmail(candidate: Candidate, changes: readonly Change[]): Plan | null {
  const { now, timeZone, lists, facts, log } = candidate;
  const since = Object.values(lists);
  if (since.length === 0) return null;

  const today = localDay(now, timeZone);
  const monday = weekStartOf(today);
  const weekday = today - monday;
  const week = dayString(monday);

  // One a day. Twenty hours, because the job's hour drifts from day to day.
  if (log.some((row) => now - row.claimedAt < 20 * HOUR)) return null;
  if (log.filter((row) => localDay(row.claimedAt, timeZone) >= monday).length >= WEEK_CAP) return null;

  const had = (kind: string, period: string) => log.some((row) => row.kind === kind && row.period === period);

  if (now - Math.min(...since) < WELCOME_DAYS * DAY && !had("welcome", "once")) {
    return { kind: "welcome", period: "once" };
  }

  const studying = facts !== null && facts.daysSinceStudy !== null && facts.daysSinceStudy <= PAUSE_AFTER_DAYS;

  // Monday, or Tuesday and Wednesday if Monday's run was missed or full.
  if (lists.progress !== undefined && studying && weekday <= 2 && !had("weekly", week)) {
    return { kind: "weekly", period: week };
  }
  // Thursday to Saturday.
  if (
    lists.reviews !== undefined &&
    studying &&
    weekday >= 3 &&
    weekday <= 5 &&
    facts.reviewsDue > 0 &&
    !facts.weekMet &&
    !had("reviews", week)
  ) {
    return { kind: "reviews", period: week };
  }

  if (lists.lessons !== undefined) {
    const last = Math.max(0, ...log.filter((row) => row.kind === "lessons").map((row) => row.claimedAt));
    const month = dayString(today).slice(0, 7);
    if (now - last >= LESSONS_GAP_DAYS * DAY && !had("lessons", month)) {
      const from = dayString(
        Math.max(
          today - LESSONS_LOOKBACK_DAYS,
          localDay(lists.lessons, timeZone),
          last ? localDay(last, timeZone) : 0,
        ),
      );
      // Lessons only: that is what the reader agreed to (accounts/emailChoices.ts).
      const items = changes.filter(
        (change) => change.kind === "new lesson" && change.date > from && change.date <= dayString(today),
      );
      if (items.length > 0) return { kind: "lessons", period: month, items };
    }
  }
  return null;
}
