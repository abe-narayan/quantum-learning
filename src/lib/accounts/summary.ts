/**
 * Server only. What the account page and the email job need to know about a
 * reader, worked out from the stored progress with the functions the site uses.
 *
 * A `Digest` is written at each sync. It holds days rather than counts "this
 * week", so it can be read correctly on any later day: the email job calls
 * `summaryAt` and `emailFacts` when it sends.
 */
import { findNextLesson } from "@/components/curriculum/ContinueLearningClient";
import { rowLessonsOf } from "@/components/curriculum/courseRowData";
import { getCourse, getCoursesByPillar, PILLARS } from "@/lib/content/curriculum";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { LESSON_PREFIX, PROBLEM_PREFIX } from "@/lib/learning/backup";
import { dayFromString, dayOf, dayString, weekStartOf } from "@/lib/learning/days";
import { FINISHED_KEY } from "@/lib/learning/meter";
import { DEFAULT_PREFS, PREFS_KEY, type LearningPrefs } from "@/lib/learning/prefs";
import { reviewStateOf } from "@/lib/learning/review";
import { computeStreak, STUDY_DAYS_KEY, studyTimes } from "@/lib/learning/streak";
import { START_LEARNING_SLUG } from "@/lib/nav";
import { mergeProgress, type MergedLesson, type MergedProblem } from "./merge";
import type { ProgressEntries, Summary } from "./types";
import { knownLessons, knownProblems } from "./validate";

/** How far back single completions are kept: enough for "last week". */
const RECENT_DAYS = 21;

export type Digest = {
  v: 1;
  timeZone: string;
  prefs: LearningPrefs;
  studyDays: string[];
  lessonsDone: number;
  problemsSolved: number;
  /** One date per lesson finished lately. */
  recentLessonDays: string[];
  /** One date per problem first solved lately. */
  recentSolvedDays: string[];
  /** The next review date of every problem on the schedule. */
  reviewDueDays: string[];
  nextLesson: { slug: string; title: string } | null;
  /** The course that lesson is in. `finishedAt` is for `lessonMeter`. */
  course: { title: string; done: number; total: number; finishedAt: number } | null;
};

const formats = new Map<string, Intl.DateTimeFormat>();

/** As `Date#getTimezoneOffset` would answer in `timeZone`: minutes, positive west of UTC. */
export function offsetMinutes(timestamp: number, timeZone: string): number {
  let format = formats.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formats.set(timeZone, format);
  }
  const part = Object.fromEntries(format.formatToParts(timestamp).map(({ type, value }) => [type, Number(value)]));
  const local = Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second);
  return Math.round((timestamp - local) / 60_000);
}

const dayIn = (timestamp: number, timeZone: string) => dayOf(timestamp, offsetMinutes(timestamp, timeZone));

/** Every lesson in the reading order of /lessons. */
const readingOrder = () =>
  PILLARS.flatMap((pillar) =>
    getCoursesByPillar(pillar.slug).flatMap((course) => rowLessonsOf(course, LESSON_METAS)),
  );

export function buildDigest(entries: ProgressEntries, timeZone: string, now: number): Digest {
  const progress = mergeProgress(entries, {});
  const prefs = (progress[PREFS_KEY] as LearningPrefs | undefined) ?? DEFAULT_PREFS;
  const offset = offsetMinutes(now, timeZone);
  const since = dayOf(now, offset) - RECENT_DAYS;

  const completed = new Set<string>();
  const recentLessonDays: string[] = [];
  const recentSolvedDays: string[] = [];
  const reviewDueDays: string[] = [];
  let problemsSolved = 0;

  for (const [key, value] of Object.entries(progress)) {
    if (key.startsWith(LESSON_PREFIX)) {
      const slug = key.slice(LESSON_PREFIX.length);
      const lesson = value as MergedLesson;
      if (!lesson.completed || !knownLessons.has(slug)) continue;
      completed.add(slug);
      if (lesson.completedAt === null) continue;
      const day = dayIn(lesson.completedAt, timeZone);
      if (day >= since) recentLessonDays.push(dayString(day));
    } else if (key.startsWith(PROBLEM_PREFIX) && knownProblems.has(key.slice(PROBLEM_PREFIX.length))) {
      const problem = value as MergedProblem;
      const review = reviewStateOf(problem.attempts, offset);
      if (review) reviewDueDays.push(dayString(review.dueDay));
      if (!problem.solved) continue;
      problemsSolved++;
      const first = problem.attempts.find((attempt) => attempt.status === "correct");
      if (!first) continue;
      const day = dayIn(first.timestamp, timeZone);
      if (day >= since) recentSolvedDays.push(dayString(day));
    }
  }

  // As the site does: the recorded days, or what older progress points to.
  const studyDays =
    (progress[STUDY_DAYS_KEY] as string[] | undefined) ??
    [
      ...new Set(
        Object.entries(progress).flatMap(([key, value]) =>
          studyTimes(key, value).map((t) => dayString(dayIn(t, timeZone))),
        ),
      ),
    ].sort();

  const order = readingOrder();
  const next =
    completed.size === 0 ? order.find((lesson) => lesson.slug === START_LEARNING_SLUG) : findNextLesson(order, completed);
  const course = next && getCourse(next.course.slug);
  const inCourse = course ? order.filter((lesson) => lesson.course.slug === course.slug) : [];
  const finished = (progress[FINISHED_KEY] ?? {}) as Record<string, number>;

  return {
    v: 1,
    timeZone,
    prefs,
    studyDays,
    lessonsDone: completed.size,
    problemsSolved,
    recentLessonDays,
    recentSolvedDays,
    reviewDueDays,
    nextLesson: next ? { slug: next.slug, title: next.title } : null,
    course: course
      ? {
          title: course.title,
          done: inCourse.filter((lesson) => completed.has(lesson.slug)).length,
          total: inCourse.length,
          finishedAt: finished[course.slug] ?? 0,
        }
      : null,
  };
}

const daySet = (dates: readonly string[]) =>
  new Set(dates.map(dayFromString).filter((day): day is number => day !== null));

function read(digest: Digest, now: number) {
  const today = dayIn(now, digest.timeZone);
  const days = daySet(digest.studyDays);
  return {
    today,
    days,
    streak: computeStreak(days, today, digest.prefs),
    reviewsDue: digest.reviewDueDays.filter((date) => (dayFromString(date) ?? Infinity) <= today).length,
  };
}

export function summaryAt(digest: Digest, now: number): Summary {
  const { today, days, streak, reviewsDue } = read(digest, now);
  return {
    lessonsDone: digest.lessonsDone,
    problemsSolved: digest.problemsSolved,
    reviewsDue,
    // `current` and `longest` are weeks in a row that met the goal.
    streak: { current: streak.current, longest: streak.longest, activeToday: days.has(today) },
    weekDays: streak.weekCount,
    // The goal the reader chose, not the smaller target of a first week begun late.
    weeklyGoal: digest.prefs.weeklyGoalDays,
    lastActiveDay: streak.lastDay === null ? null : dayString(streak.lastDay),
    nextLesson: digest.nextLesson,
  };
}

export type EmailFacts = Summary & {
  /** The reader turned progress off: leave every count of it out. */
  hideProgress: boolean;
  weekMet: boolean;
  /** Null when no day of study is recorded. */
  daysSinceStudy: number | null;
  /** Monday to Sunday before this week. */
  lastWeek: { days: number; goal: number; lessons: number; problems: number };
  course: Digest["course"];
};

export function emailFacts(digest: Digest, now: number): EmailFacts {
  const { today, days, streak } = read(digest, now);
  const monday = weekStartOf(today) - 7;
  const then = computeStreak(new Set([...days].filter((day) => day < monday + 7)), monday + 6, digest.prefs);
  const inLastWeek = (dates: readonly string[]) =>
    [...dates].map(dayFromString).filter((day) => day !== null && day >= monday && day < monday + 7).length;
  return {
    ...summaryAt(digest, now),
    hideProgress: digest.prefs.hideProgress,
    weekMet: streak.met,
    daysSinceStudy: streak.lastDay === null ? null : today - streak.lastDay,
    lastWeek: {
      days: then.weekCount,
      goal: then.goal,
      lessons: inLastWeek(digest.recentLessonDays),
      problems: inLastWeek(digest.recentSolvedDays),
    },
    course: digest.course,
  };
}
