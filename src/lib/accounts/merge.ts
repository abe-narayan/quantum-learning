/**
 * Joins two copies of a reader's progress, on the server and in the browser.
 *
 * The join is commutative, associative and idempotent, so devices may sync in
 * any order, any number of times, and end up with the same record. Unknown
 * keys, unknown fields and values of the wrong shape are dropped.
 */
import { allowed, LESSON_PREFIX, PROBLEM_PREFIX } from "@/lib/learning/backup";
import { dayFromString } from "@/lib/learning/days";
import { FINISHED_KEY } from "@/lib/learning/meter";
import { WHY_MAX, WHY_PREFIX, type Why } from "@/lib/learning/practice";
import { joinGoals, parsePrefs, PREFS_KEY, type LearningPrefs } from "@/lib/learning/prefs";
import { NOTE_MAX, SAVED_PREFIX, type SavedLesson } from "@/lib/learning/saved";
import { STUDY_DAYS_KEY } from "@/lib/learning/streak";
import type { ProblemAttempt, ProblemProgress } from "@/lib/problems/progress/types";
import type { ProgressEntries } from "./types";

/** The first two are the limits of the problem store. */
export const MAX_ATTEMPTS = 50;
export const MAX_SUBMITTED = 500;
export const MAX_HINTS = 20;
export const MAX_STUDY_DAYS = 3650;
const MAX_MARKS = 8;
const MAX_FINISHED = 1000;
const MAX_GOAL_CHANGES = 520;
/** Far enough ahead for any clock, and still a valid `Date`. */
const TIME_LIMIT = 1e13;

export type MergedLesson = {
  completed: boolean;
  completedAt: number | null;
  /** When it was last marked done, or undone. */
  updatedAt?: number;
  /** The latest undo, kept while the lesson is done again. */
  undoneAt?: number;
  /** Every mark as done since that undo, when the two times above cannot hold them. */
  marks?: number[];
};

export type MergedProblem = ProblemProgress & {
  /** Hints and solution were hidden again at this time. */
  revealsClearedAt?: number;
};

export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const time = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) && v > 0 && v < TIME_LIMIT ? v : undefined;

const sortedUnique = (numbers: readonly number[]) => [...new Set(numbers)].sort((a, b) => a - b);

/** A total order on values already in canonical form, to break ties. */
const later = <T>(a: T, b: T): T => (JSON.stringify(a) >= JSON.stringify(b) ? a : b);

/* Lessons: the marks as done that no undo has overtaken. */

/** `marks` holds 0 for "done, no time recorded". */
type Lesson = { marks: number[]; undoneAt: number };

function lessonOf(value: unknown): Lesson | undefined {
  if (!isRecord(value) || typeof value.completed !== "boolean") return undefined;
  const undoneAt = time(value.undoneAt) ?? 0;
  const updatedAt = time(value.updatedAt);
  if (!value.completed) return { marks: [], undoneAt: Math.max(undoneAt, updatedAt ?? 0) };
  const listed = Array.isArray(value.marks) ? value.marks : [];
  const marks = [value.completedAt, updatedAt, ...listed].map(time).filter((t) => t !== undefined);
  return liveMarks(marks.length > 0 ? marks : [0], undoneAt);
}

function liveMarks(marks: readonly number[], undoneAt: number): Lesson {
  const live = sortedUnique(marks.filter((t) => t >= undoneAt));
  // A mark with no time adds nothing beside one that has a time.
  const timed = live.filter((t) => t > 0);
  return { marks: (timed.length > 0 ? timed : live).slice(-MAX_MARKS), undoneAt };
}

const joinLessons = (a: Lesson, b: Lesson): Lesson =>
  liveMarks([...a.marks, ...b.marks], Math.max(a.undoneAt, b.undoneAt));

function lessonRecord({ marks, undoneAt }: Lesson): MergedLesson {
  if (marks.length === 0) {
    return undoneAt > 0
      ? { completed: false, completedAt: null, updatedAt: undoneAt }
      : { completed: false, completedAt: null };
  }
  const record: MergedLesson = { completed: true, completedAt: marks[0] || null };
  const last = marks[marks.length - 1];
  if (last > 0) record.updatedAt = last;
  if (undoneAt > 0) record.undoneAt = undoneAt;
  if (marks.length > 2) record.marks = marks;
  return record;
}

/**
 * The lesson store writes no time when a lesson is undone, and an undo with no
 * time loses to any "done". Call this on a browser's own entries before they
 * are merged: such a record can only be an undo made since the last sync.
 */
export function stampUndos(entries: ProgressEntries, now: number): ProgressEntries {
  return Object.fromEntries(
    Object.entries(entries).map(([key, value]) => {
      const bare =
        key.startsWith(LESSON_PREFIX) && isRecord(value) && value.completed === false && !time(value.updatedAt);
      return [key, bare ? { ...value, updatedAt: now } : value];
    }),
  );
}

/* Problems: the union of the attempts, and the larger of what was revealed. */

const rank = (a: ProblemAttempt) =>
  (a.status === "correct" ? 2 : a.status === "partial" ? 1 : 0) + (a.selfMarked ? 1 : 0);

/** Text as the database will take it: cut to length, with no U+0000 and no half
 *  of a surrogate pair, either of which makes Postgres refuse the whole batch.
 *  (With the `u` flag a whole pair is one character, so only halves match.) */
const storable = (text: string, max: number) => text.slice(0, max).replace(/[\0\uD800-\uDFFF]/gu, "");

/** The same submission seen twice. "I had this right" outranks the grader. */
function samePick(a: ProblemAttempt, b: ProblemAttempt): ProblemAttempt {
  if (rank(a) !== rank(b)) return rank(a) > rank(b) ? a : b;
  return later(a, b);
}

function attemptOf(value: unknown): ProblemAttempt | undefined {
  if (!isRecord(value)) return undefined;
  const { status, submitted, selfMarked } = value;
  const timestamp = time(value.timestamp);
  if (timestamp === undefined) return undefined;
  if (status !== "correct" && status !== "incorrect" && status !== "partial") return undefined;
  const attempt: ProblemAttempt = {
    timestamp,
    submitted: typeof submitted === "string" ? storable(submitted, MAX_SUBMITTED) : "",
    status,
  };
  if (selfMarked === true && status === "correct") attempt.selfMarked = true;
  return attempt;
}

function problemRecord(
  attempts: readonly ProblemAttempt[],
  solved: boolean,
  hintsRevealed: number,
  solutionRevealed: boolean,
  clearedAt: number,
): MergedProblem {
  const byTime = new Map<number, ProblemAttempt>();
  for (const attempt of attempts) {
    const seen = byTime.get(attempt.timestamp);
    byTime.set(attempt.timestamp, seen ? samePick(seen, attempt) : attempt);
  }
  const all = [...byTime.values()].sort((a, b) => a.timestamp - b.timestamp);
  const record: MergedProblem = {
    attempts: all.slice(-MAX_ATTEMPTS),
    solved: solved || all.some((a) => a.status === "correct"),
    hintsRevealed,
    solutionRevealed,
  };
  if (clearedAt > 0) record.revealsClearedAt = clearedAt;
  return record;
}

function problemOf(value: unknown): MergedProblem | undefined {
  if (!isRecord(value) || !Array.isArray(value.attempts)) return undefined;
  const hints = value.hintsRevealed;
  return problemRecord(
    value.attempts.map(attemptOf).filter((a) => a !== undefined),
    value.solved === true,
    typeof hints === "number" && Number.isInteger(hints) && hints > 0 ? Math.min(hints, MAX_HINTS) : 0,
    value.solutionRevealed === true,
    time(value.revealsClearedAt) ?? 0,
  );
}

function joinProblems(a: MergedProblem, b: MergedProblem): MergedProblem {
  const clearedAt = Math.max(a.revealsClearedAt ?? 0, b.revealsClearedAt ?? 0);
  // What was revealed before the latest hiding stays hidden.
  const current = [a, b].filter((p) => (p.revealsClearedAt ?? 0) === clearedAt);
  return problemRecord(
    [...a.attempts, ...b.attempts],
    a.solved || b.solved,
    Math.max(...current.map((p) => p.hintsRevealed)),
    current.some((p) => p.solutionRevealed),
    clearedAt,
  );
}

/* Preferences: the goals of both sides, and the newer side's switch.
   Saved lessons and reasons: the newer one wins. */

function prefsOf(value: unknown): LearningPrefs | undefined {
  if (!isRecord(value)) return undefined;
  const prefs = parsePrefs(JSON.stringify(value));
  if (!prefs.goalHistory) return prefs;
  // The site's parser keeps whatever else a history entry carried.
  return { ...prefs, goalHistory: prefs.goalHistory.slice(-MAX_GOAL_CHANGES) };
}

/** A new device has chosen nothing for past weeks, so taking its preferences
 *  whole would score them again. */
function joinPrefs(a: LearningPrefs, b: LearningPrefs): LearningPrefs {
  const [at, bt] = [a.updatedAt ?? 0, b.updatedAt ?? 0];
  const pick = <K extends "weeklyGoalDays" | "hideProgress">(key: K) =>
    at === bt ? later(a[key], b[key]) : (at > bt ? a : b)[key];
  const history = joinGoals([...(a.goalHistory ?? []), ...(b.goalHistory ?? [])]).slice(-MAX_GOAL_CHANGES);
  const joined: LearningPrefs = {
    weeklyGoalDays: history.length > 0 ? history[history.length - 1].days : pick("weeklyGoalDays"),
    hideProgress: pick("hideProgress"),
  };
  if (history.length > 0) joined.goalHistory = history;
  if (a.goalAsked || b.goalAsked) joined.goalAsked = true;
  if (a.updatedAt !== undefined || b.updatedAt !== undefined) joined.updatedAt = Math.max(at, bt);
  return joined;
}

const newer = <T>(a: T, b: T, at: (v: T) => number): T =>
  at(a) === at(b) ? later(a, b) : at(a) > at(b) ? a : b;

function savedOf(value: unknown): SavedLesson | undefined {
  if (!isRecord(value) || typeof value.saved !== "boolean" || typeof value.note !== "string") return undefined;
  return { saved: value.saved, note: storable(value.note, NOTE_MAX), updatedAt: time(value.updatedAt) ?? 0 };
}

function whyOf(value: unknown): Why | undefined {
  if (!isRecord(value) || typeof value.text !== "string") return undefined;
  return { text: storable(value.text, WHY_MAX), at: time(value.at) ?? 0 };
}

/* Study days and finished courses. */

const daysOf = (dates: readonly unknown[]) =>
  [...new Set(dates.filter((d): d is string => typeof d === "string" && dayFromString(d) !== null))]
    .sort()
    .slice(-MAX_STUDY_DAYS);

/** Course or track slug to the most lessons it had when completed. */
function finishedOf(pairs: readonly [string, unknown][]): Record<string, number> {
  const most = new Map<string, number>();
  for (const [slug, n] of pairs) {
    if (typeof n !== "number" || !Number.isInteger(n) || n <= 0) continue;
    most.set(slug, Math.max(n, most.get(slug) ?? 0));
  }
  return Object.fromEntries([...most].sort(([a], [b]) => (a < b ? -1 : 1)).slice(0, MAX_FINISHED));
}

/** One entry in canonical form, joined with a second copy if there is one. */
function joinEntry(key: string, values: readonly unknown[]): unknown {
  const fold = <T>(read: (v: unknown) => T | undefined, join: (a: T, b: T) => T): T | undefined => {
    const found: T[] = values.map(read).filter((v) => v !== undefined);
    return found.length > 0 ? found.reduce(join) : undefined;
  };

  if (key.startsWith(LESSON_PREFIX)) {
    const lesson = fold(lessonOf, joinLessons);
    return lesson && lessonRecord(lesson);
  }
  if (key.startsWith(PROBLEM_PREFIX)) return fold(problemOf, joinProblems);
  if (key.startsWith(SAVED_PREFIX)) return fold(savedOf, (a, b) => newer(a, b, (v) => v.updatedAt));
  if (key.startsWith(WHY_PREFIX)) return fold(whyOf, (a, b) => newer(a, b, (v) => v.at));
  if (key === PREFS_KEY) return fold(prefsOf, joinPrefs);
  if (key === STUDY_DAYS_KEY) {
    return fold((v) => (Array.isArray(v) ? daysOf(v) : undefined), (a, b) => daysOf([...a, ...b]));
  }
  if (key === FINISHED_KEY) {
    return fold(
      (v) => (isRecord(v) ? finishedOf(Object.entries(v)) : undefined),
      (a, b) => finishedOf([...Object.entries(a), ...Object.entries(b)]),
    );
  }
  return undefined;
}

export function mergeProgress(a: ProgressEntries, b: ProgressEntries): ProgressEntries {
  const merged: ProgressEntries = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!allowed(key)) continue;
    const value = joinEntry(
      key,
      [a, b].filter((side) => Object.hasOwn(side, key)).map((side) => side[key]),
    );
    if (value !== undefined) merged[key] = value;
  }
  return merged;
}
