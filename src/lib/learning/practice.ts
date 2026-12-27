/**
 * The choices behind practice from memory: which two problems a lesson sets at
 * its end, which five /practice draws, what came of each one, and the reader's
 * one-line reason before a solution.
 *
 * Pure, with no registry import, so client components may use it.
 */
import type { ProblemAttempt, ProblemProgress } from "@/lib/problems/progress/types";
import type { ProblemDifficulty, ProblemType } from "@/lib/problems/types";
import { dayOf } from "./days";

/**
 * The problems a lesson sets inline, from its problems listed easiest first.
 * Ones graded exactly (a number or a choice) come before the free-text ones,
 * whose keyword check can miss a right answer, and ones `avoid`ed (already on
 * the page in the course checkpoint) come last. What is picked keeps the
 * easiest-first order.
 */
export function pickInline<T extends { slug: string; problemType: ProblemType; difficulty: ProblemDifficulty }>(
  problems: readonly T[],
  avoid: ReadonlySet<string> = new Set(),
  count = 2,
): T[] {
  const cost = (p: T) => (avoid.has(p.slug) ? 2 : 0) + (p.problemType === "conceptual" ? 1 : 0);
  const chosen = new Set([...problems].sort((a, b) => cost(a) - cost(b)).slice(0, count));
  return problems.filter((p) => chosen.has(p));
}

export const PRACTICE_SIZE = 5;

export type PracticeProblem = { slug: string; lesson: string };

/** A lesson slug is `pillar/course/lesson`. */
const courseOf = (lesson: string) => lesson.split("/")[1];

/**
 * Up to `size` problems from the lessons in `completed`, mixed by topic.
 *
 * Each pick takes, in this order: a problem not already answered today, from
 * the lesson used least so far, then the course used least, then one never
 * answered, then chance. The result is ordered so that neighbors come from
 * different courses where that is possible.
 */
export function drawPractice({
  pool,
  completed,
  progress,
  today,
  random,
  size = PRACTICE_SIZE,
}: {
  pool: readonly PracticeProblem[];
  completed: ReadonlySet<string>;
  progress: ReadonlyMap<string, ProblemProgress>;
  today: number;
  random: () => number;
  size?: number;
}): PracticeProblem[] {
  const left = pool
    .filter((p) => completed.has(p.lesson))
    .map((problem) => {
      const attempts = progress.get(problem.slug)?.attempts ?? [];
      const last = attempts.at(-1);
      return {
        problem,
        today: last && dayOf(last.timestamp) >= today ? 1 : 0,
        seen: last ? 1 : 0,
        chance: random(),
      };
    });

  const perLesson = new Map<string, number>();
  const perCourse = new Map<string, number>();
  const used = (map: Map<string, number>, key: string) => map.get(key) ?? 0;
  const picked: PracticeProblem[] = [];

  while (picked.length < size && left.length > 0) {
    left.sort(
      (a, b) =>
        a.today - b.today ||
        used(perLesson, a.problem.lesson) - used(perLesson, b.problem.lesson) ||
        used(perCourse, courseOf(a.problem.lesson)) - used(perCourse, courseOf(b.problem.lesson)) ||
        a.seen - b.seen ||
        a.chance - b.chance,
    );
    const { problem } = left.shift()!;
    picked.push(problem);
    perLesson.set(problem.lesson, used(perLesson, problem.lesson) + 1);
    perCourse.set(courseOf(problem.lesson), used(perCourse, courseOf(problem.lesson)) + 1);
  }

  const mixed: PracticeProblem[] = [];
  while (picked.length > 0) {
    const previous = mixed.at(-1);
    const next = previous ? picked.findIndex((p) => courseOf(p.lesson) !== courseOf(previous.lesson)) : 0;
    mixed.push(...picked.splice(Math.max(next, 0), 1));
  }
  return mixed;
}

/** What came of a problem since `since`: right on the first try, right after
 *  a wrong one, not yet right, or not answered. */
export type Outcome = "first" | "later" | "missed" | "skipped";

export function outcomeSince(attempts: readonly ProblemAttempt[], since: number): Outcome {
  const now = attempts.filter((a) => a.timestamp >= since);
  if (now.length === 0) return "skipped";
  // "I had this right" counts the earlier tries as rewordings, as Review does.
  if (now[0].status === "correct" || now.some((a) => a.selfMarked)) return "first";
  return now.some((a) => a.status === "correct") ? "later" : "missed";
}

/** Counts over what was answered, so that a skipped problem never reads as a
 *  wrong one. */
export function summaryHeading(outcomes: readonly Outcome[]): string {
  const answered = outcomes.filter((outcome) => outcome !== "skipped").length;
  if (answered === 0) return "Practice finished";
  const first = outcomes.filter((outcome) => outcome === "first").length;
  return answered === outcomes.length
    ? `${first} of ${answered} right on the first try`
    : `${first} right on the first try, of ${answered} answered`;
}

/** The reader's "say why in one sentence". Kept in this browser, never graded. */
export const WHY_PREFIX = "studyquantum:why:";
export const WHY_MAX = 300;
export type Why = { text: string; at: number };

export function parseWhy(raw: string | null): string {
  if (!raw) return "";
  try {
    const text = (JSON.parse(raw) as Partial<Why> | null)?.text;
    return typeof text === "string" ? text.slice(0, WHY_MAX) : "";
  } catch {
    return "";
  }
}

/** A round of /practice, kept for the tab so that opening a lesson from it does
 *  not lose the reader's place. `index` equals the length once it is over. */
export type Round = { slugs: string[]; index: number; startedAt: number };

export function parseRound(raw: string | null): Round | null {
  if (!raw) return null;
  try {
    const { slugs, index, startedAt } = JSON.parse(raw) as Round;
    const valid =
      Array.isArray(slugs) &&
      slugs.length > 0 &&
      slugs.every((slug) => typeof slug === "string") &&
      Number.isInteger(index) &&
      index >= 0 &&
      index <= slugs.length &&
      Number.isFinite(startedAt);
    return valid ? { slugs, index, startedAt } : null;
  } catch {
    return null;
  }
}
