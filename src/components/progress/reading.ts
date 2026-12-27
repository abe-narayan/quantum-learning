import { useSyncExternalStore } from "react";
import { findNextLesson } from "@/components/curriculum/ContinueLearningClient";
import type { RowLesson } from "@/components/curriculum/CourseRow";
import { deskVariant, scheduledReviewItems } from "@/lib/learning/desk";
import { parseRecent, RECENT_KEY, type Visit } from "@/lib/learning/recent";
import { buildReviewQueue } from "@/lib/learning/review";
import { computeStreak, isBack } from "@/lib/learning/streak";
import type { LearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import { START_LEARNING_SLUG } from "@/lib/nav";

/** Reviews offered to a reader coming back after a week or more. */
export const WELCOME_REVIEWS = 3;

/**
 * Where a reader stands, for the Today block, /progress and the home page.
 * `lessons` is every lesson in reading order.
 */
export function readingState<T extends Pick<RowLesson, "slug"> & { course?: RowLesson["course"] }>(
  snapshot: LearningSnapshot,
  lessons: T[],
  problemSlugs: string
) {
  const completed = new Set([...snapshot.lessons].filter(([, p]) => p.completed).map(([slug]) => slug));
  const streak = computeStreak(snapshot.studyDays, snapshot.today, snapshot.prefs);
  const items = scheduledReviewItems(snapshot.problems, new Set(problemSlugs.split(" ")));
  const queue = buildReviewQueue(items, snapshot.today, () => undefined);
  return {
    completed,
    streak,
    back: isBack(streak, snapshot.today),
    // A reader who has only answered problems has no place in the reading order yet.
    next:
      completed.size > 0
        ? findNextLesson(lessons, completed)
        : lessons.find((lesson) => lesson.slug === START_LEARNING_SLUG),
    due: queue.dueTotal,
    upcoming: queue.upcoming.length,
    returning: deskVariant(snapshot) === "desk",
  };
}

function subscribeStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function readRecent() {
  try {
    return window.localStorage.getItem(RECENT_KEY);
  } catch {
    return null;
  }
}

/** The lesson last opened in this browser. */
export function useLastVisit(): Visit | undefined {
  return parseRecent(useSyncExternalStore(subscribeStorage, readRecent, () => null))[0];
}

/**
 * The one lesson that the home page and /progress offer, under the same word:
 * the one left part way, at the section reached, or else the next in order.
 */
export function offeredLesson<T extends Pick<RowLesson, "slug">>(
  lessons: T[],
  { completed, next }: { completed: ReadonlySet<string>; next?: T | null },
  last: Visit | undefined
) {
  // A lesson only opened has no section yet, and is nothing to continue.
  const open = last?.section && !completed.has(last.slug) ? lessons.find((l) => l.slug === last.slug) : undefined;
  if (open) return { lesson: open, label: "Continue", href: `/lessons/${open.slug}#${last!.section!.id}` };
  return next ? { lesson: next, label: "Next", href: `/lessons/${next.slug}` } : undefined;
}
