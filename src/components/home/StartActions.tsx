"use client";

import Link from "next/link";
import type { CourseGate } from "@/components/curriculum/ContinueLearningClient";
import { offeredLesson, readingState, useLastVisit } from "@/components/progress/reading";
import { ENTRY_BAR_MATH } from "@/lib/entryBar";
import type { Visit } from "@/lib/learning/recent";
import { useLearningSnapshot, type LearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import { START_LEARNING_HREF } from "@/lib/nav";
import styles from "./home.module.css";

/** A lesson as `[slug, title, course]`, kept small because it is in the page. */
export type LessonRow = [slug: string, title: string, course: string];

/**
 * What a returning reader is offered: the lesson they left part way, or else
 * the same next lesson as /progress. `undefined` keeps the first-visit button.
 */
export function startState(
  snapshot: LearningSnapshot,
  lessons: LessonRow[],
  needs: Record<string, CourseGate["needs"]>,
  problemSlugs: string,
  last: Visit | undefined
) {
  if (snapshot.prefs.hideProgress) return undefined;
  const ordered = lessons.map(([slug, title, course]) => ({
    slug,
    title,
    course: { slug: course, needs: needs[course] },
  }));
  const state = readingState(snapshot, ordered, problemSlugs);
  const offered = offeredLesson(ordered, state, last);
  // A half-read lesson is offered at once; the next one only to a reader who has got somewhere.
  if (!offered || (offered.label !== "Continue" && !state.returning)) return undefined;
  const { href, label, lesson } = offered;
  return { href, label, title: lesson.title, due: state.returning ? state.due : 0 };
}

/**
 * The page's one button. A reader with progress in this browser gets
 * "Keep learning" and what is due, after hydration, in the same space.
 */
export function StartActions({
  first,
  lessons,
  needs,
  problemSlugs,
}: {
  first: { title: string; minutes: number };
  /** Every lesson in reading order. */
  lessons: LessonRow[];
  /** Each course's prerequisite courses. */
  needs: Record<string, CourseGate["needs"]>;
  /** Every problem slug, space separated. Storage can still hold a removed
   *  problem, which is not due. */
  problemSlugs: string;
}) {
  const snapshot = useLearningSnapshot();
  const last = useLastVisit();
  const back = snapshot ? startState(snapshot, lessons, needs, problemSlugs, last) : undefined;

  return (
    <>
      <div className={styles.actions}>
        <Link href={back?.href ?? START_LEARNING_HREF} className="btn">
          {back ? "Keep learning" : "Start learning"}
        </Link>
        <Link href="/learn" className="btn-text">
          Browse the courses
        </Link>
      </div>
      <p className={`small ${styles.meta}`}>
        {back ? (
          <>
            {back.label}: {back.title}
            {/[.?!]$/.test(back.title) ? "" : "."}
            {back.due > 0 && (
              <>
                {" "}
                <Link href="/review" className="text-ink underline">
                  {`${back.due}\u00a0${back.due === 1 ? "problem" : "problems"}\u00a0due`}
                </Link>
                .
              </>
            )}
          </>
        ) : (
          <>
            {`First lesson, ${first.minutes}\u00a0min: ${first.title}${/[.?!]$/.test(first.title) ? "" : "."}`}{" "}
            {/* One block, so that a line too long for both breaks between them. */}
            <span className="inline-block">{`Needs only ${ENTRY_BAR_MATH}.`}</span>
          </>
        )}
      </p>
    </>
  );
}
