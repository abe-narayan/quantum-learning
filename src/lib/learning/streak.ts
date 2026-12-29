import { dayFromString, dayOf, dayString, weekStartOf } from "./days";
import { goalForWeek, type LearningPrefs } from "./prefs";
import { countVisit } from "../visitCounts";

/**
 * Study days and the weekly streak.
 *
 * A day counts when the reader finishes a lesson or answers a problem, right
 * or wrong, on their own calendar. The date is written down at that moment
 * (`2026-12-26`) and never worked out again, so travel and daylight saving
 * cannot move it, and two devices merge by taking the union.
 *
 * The streak is weekly: weeks in a row that met the reader's own goal, with
 * rest weeks and one repair, so that a bad week does not end it. A daily
 * streak was rejected: missing one day barely affects habit formation (Lally
 * et al. 2010) and losing a long streak is a reason people give for quitting
 * (Mogavi et al. 2022). Nothing is counted in storage. Every number here is
 * derived from the days and the goal, the way review.ts derives its schedule.
 */
export const STUDY_DAYS_KEY = "studyquantum:study-days";

/** Where the two progress stores keep a record per slug. The only definition:
 *  the stores and the backup import it, so a backup cannot miss a renamed key. */
export const LESSON_PREFIX = "studyquantum:lesson-progress:";
export const PROBLEM_PREFIX = "studyquantum:problem-progress:";

/** A repair can be used once in any eight weeks. */
const REPAIR_EVERY_DAYS = 8 * 7;
const MAX_REST_WEEKS = 2;
const KEPT_WEEKS_PER_REST = 4;

/** When a stored progress record says the reader studied. */
export function studyTimes(key: string, value: unknown): number[] {
  const record = (value ?? {}) as { completed?: unknown; completedAt?: unknown; attempts?: unknown };
  let times: unknown[] = [];
  if (key.startsWith(LESSON_PREFIX)) times = record.completed === true ? [record.completedAt] : [];
  else if (key.startsWith(PROBLEM_PREFIX) && Array.isArray(record.attempts)) {
    times = record.attempts.map((a: { timestamp?: unknown } | null) => a?.timestamp);
  }
  return times.filter((t): t is number => typeof t === "number" && Number.isFinite(t) && t > 0);
}

/** The days a reader's progress from before study days were recorded points to. */
export function historyDays(storage: Storage): Set<number> {
  const days = new Set<number>();
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key) continue;
    try {
      for (const t of studyTimes(key, JSON.parse(storage.getItem(key) ?? "null"))) days.add(dayOf(t));
    } catch {
      // A damaged record says nothing about any day.
    }
  }
  return days;
}

/** `null` when nothing has been recorded, which is not the same as no days. */
export function parseStudyDays(raw: string | null): Set<number> | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const days = new Set<number>();
    for (const date of parsed) {
      const day = typeof date === "string" ? dayFromString(date) : null;
      if (day !== null) days.add(day);
    }
    return days;
  } catch {
    return null;
  }
}

export function serializeStudyDays(days: ReadonlySet<number>): string {
  return JSON.stringify([...days].sort((a, b) => a - b).map(dayString));
}

/** Called by the two progress stores when a lesson is finished or an answer is submitted.
 *  A first study on a new day, with others before it, is counted as coming back. */
export function recordStudyDay(at: number, storage?: Storage): void {
  try {
    const target = storage ?? window.localStorage;
    const days = parseStudyDays(target.getItem(STUDY_DAYS_KEY)) ?? historyDays(target);
    const back = days.size > 0 && !days.has(dayOf(at));
    days.add(dayOf(at));
    target.setItem(STUDY_DAYS_KEY, serializeStudyDays(days));
    if (back && !storage) countVisit("Came back to study");
  } catch {
    // Blocked or full storage: the progress stores have the same limit.
  }
}

export type Streak = {
  totalDays: number;
  lastDay: number | null;
  /** Monday first. */
  week: boolean[];
  weekCount: number;
  /** Days this week needs. Lower than the chosen goal only in a first week begun late. */
  goal: number;
  firstWeek: boolean;
  met: boolean;
  /** Weeks in a row. An unfinished week adds one once met and never takes one away. */
  current: number;
  longest: number;
  restWeeks: number;
  /** What last week did to the run, while this week is still open. */
  lastWeek: "rested" | "repair" | null;
  /** Consecutive days ending today, or yesterday if today has none yet. */
  daysInARow: number;
};

export function computeStreak(days: ReadonlySet<number>, today: number, prefs: LearningPrefs): Streak {
  const thisWeek = weekStartOf(today);
  let first = today;
  let lastDay: number | null = null;
  for (const day of days) {
    first = Math.min(first, day);
    lastDay = Math.max(lastDay ?? day, day);
  }
  const firstWeek = weekStartOf(first);

  const weekOf = (monday: number) => Array.from({ length: 7 }, (_, i) => days.has(monday + i));
  const countIn = (monday: number) => weekOf(monday).filter(Boolean).length;
  const targetFor = (monday: number) => {
    const goal = goalForWeek(prefs, monday, first);
    return monday === firstWeek ? Math.min(goal, firstWeek + 7 - first) : goal;
  };

  let run = 0;
  let longest = 0;
  let rest = 1;
  let kept = 0;
  let repairing = false;
  let lastRepair = -Infinity;
  let lastWeek: Streak["lastWeek"] = null;

  const keep = () => {
    repairing = false;
    run++;
    if (++kept === KEPT_WEEKS_PER_REST) {
      kept = 0;
      rest = Math.min(MAX_REST_WEEKS, rest + 1);
    }
    longest = Math.max(longest, run);
  };
  const startOver = () => {
    run = 0;
    rest = 1;
    kept = 0;
    repairing = false;
  };

  for (let monday = firstWeek; monday < thisWeek; monday += 7) {
    lastWeek = null;
    if (countIn(monday) >= targetFor(monday)) keep();
    else if (repairing) startOver();
    else if (run === 0) continue;
    else if (rest > 0) {
      rest--;
      lastWeek = "rested";
    } else if (monday - lastRepair >= REPAIR_EVERY_DAYS) {
      repairing = true;
      lastRepair = monday;
      lastWeek = "repair";
    } else startOver();
  }

  const weekCount = countIn(thisWeek);
  const goal = targetFor(thisWeek);
  const met = weekCount >= goal;
  if (met) {
    keep();
    lastWeek = null;
  }

  let end = days.has(today) ? today : today - 1;
  let daysInARow = 0;
  for (; days.has(end); end--) daysInARow++;

  return {
    totalDays: days.size,
    lastDay,
    week: weekOf(thisWeek),
    weekCount,
    goal,
    firstWeek: thisWeek === firstWeek,
    met,
    current: run,
    longest,
    restWeeks: rest,
    lastWeek,
    daysInARow,
  };
}

/** Days without study after which the reader is welcomed back. */
export const AWAY_DAYS = 7;

export function isBack(streak: Streak, today: number): boolean {
  return streak.lastDay !== null && today - streak.lastDay >= AWAY_DAYS;
}

export const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

/** "2 of your 3 days this week." or "Goal met. 4 weeks in a row." With no run
 *  and no day yet this week there is nothing to say, and no zero is shown. */
export function weekSentence({ met, current, weekCount, goal }: Streak): string | null {
  if (!met) return weekCount === 0 && current === 0 ? null : `${weekCount} of your ${count(goal, "day")} this week.`;
  return current > 1 ? `Goal met. ${current} weeks in a row.` : "Goal met for this week.";
}

/** A second line, only when there is something to say about last week. */
export function lastWeekSentence({ lastWeek, current }: Streak): string | null {
  if (lastWeek === "rested") return `Last week used a rest week. Still ${count(current, "week")}.`;
  if (lastWeek === "repair") return `Meet your goal this week and the count carries on from ${current}.`;
  return null;
}
