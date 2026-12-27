"use client";

import { Fragment, useSyncExternalStore } from "react";
import Link from "next/link";
import { useShownCompleted } from "@/lib/learning/useShownCompleted";
import { cn } from "@/lib/utils";
import type { LessonMetaWithSlug } from "@/lib/content/types";
// Type-only, so it is erased at compile time and never drags `readiness.ts`
// (and through it `lib/content/curriculum`) across the client boundary.
import type { ReadinessCourse } from "@/components/apex/readiness";

/**
 * Which lessons to read first, as a plain line under a title, with the ones
 * already marked done. On lessons far up the prerequisite graph a second line
 * says how far, because "Needs one lesson" reads as one lesson away when 110
 * come before it.
 *
 * `LessonLayout` and the problem pages resolve the lessons on the server and
 * pass flat lists down (docs/DESIGN_SYSTEM.md §10).
 */

/** Stable no-op subscription: the snapshot pair is the whole point. */
function subscribeToNothing() {
  return () => {};
}

function plural(count: number, singular: string, pluralForm: string) {
  return count === 1 ? singular : pluralForm;
}

/**
 * Which voice the distance line takes. `graph` is the only one the server can
 * render: progress lives in `localStorage`, so before hydration the line says
 * only what is true for everyone.
 */
export type DistanceVoice = "graph" | "standingStart" | "behind";

export type UpstreamDistance = {
  voice: DistanceVoice;
  /** Every authored lesson the graph puts before this one. */
  lessons: number;
  /** How many courses those lessons span. */
  courses: number;
  /** How many of them this reader has not marked complete. */
  unread: number;
  /** Index into `upstream` of the first course with anything left in it. */
  startHereIndex: number;
};

/** Whether to show the distance line, and its numbers. */
export function upstreamDistance({
  lessonsPerCourse,
  unreadPerCourse,
  distantAt,
  hydrated,
  nothingRecorded,
  directPrerequisitesComplete,
}: {
  /** Authored lesson count per upstream course, in topological order. */
  lessonsPerCourse: number[];
  /** Of those, how many this reader has not completed, same order. */
  unreadPerCourse: number[];
  /** `DISTANT_UPSTREAM_LESSONS`, handed down by the server. */
  distantAt: number;
  hydrated: boolean;
  nothingRecorded: boolean;
  /** True when every lesson this one directly names is finished. */
  directPrerequisitesComplete: boolean;
}): UpstreamDistance | null {
  const lessons = lessonsPerCourse.reduce((total, count) => total + count, 0);
  const unread = unreadPerCourse.reduce((total, count) => total + count, 0);

  // Silence for a reader who has finished what the lesson names, or who has
  // closed the distance to under a track's worth. It must never nag.
  if (hydrated && directPrerequisitesComplete) return null;
  if ((hydrated ? unread : lessons) < distantAt) return null;

  const startHereIndex = hydrated ? unreadPerCourse.findIndex((count) => count > 0) : 0;
  if (startHereIndex < 0) return null;

  return {
    voice: !hydrated ? "graph" : nothingRecorded ? "standingStart" : "behind",
    lessons,
    courses: lessonsPerCourse.length,
    unread,
    startHereIndex,
  };
}

export function PrerequisiteReadout({
  lead,
  prerequisites,
  upstream = [],
  distantAt,
  none = "No earlier lessons needed.",
  className,
}: {
  /** Text at the start of the line, before the prerequisites. */
  lead?: string;
  /** What to say when nothing comes before. */
  none?: string;
  prerequisites: LessonMetaWithSlug[];
  /** Every course the graph puts before this one, in order. Empty unless there
   *  are enough to report. */
  upstream?: ReadinessCourse[];
  /** `DISTANT_UPSTREAM_LESSONS`. Without it there is no distance line. */
  distantAt?: number;
  className?: string;
}) {
  const completedSlugs = useShownCompleted();
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  );

  const allDone =
    prerequisites.length > 0 && prerequisites.every((lesson) => completedSlugs.has(lesson.slug));

  const readout =
    distantAt === undefined
      ? null
      : upstreamDistance({
          lessonsPerCourse: upstream.map((course) => course.lessonSlugs.length),
          unreadPerCourse: upstream.map(
            (course) => course.lessonSlugs.filter((lesson) => !completedSlugs.has(lesson)).length
          ),
          distantAt,
          hydrated,
          nothingRecorded: completedSlugs.size === 0,
          directPrerequisitesComplete: allDone,
        });
  const startHere = readout ? upstream[readout.startHereIndex] : undefined;

  let needs = null;
  if (prerequisites.length > 0) {
    needs = (
      <>
        Needs{" "}
        {prerequisites.map((lesson, i) => (
          <Fragment key={lesson.slug}>
            {i === 0 ? null : i === prerequisites.length - 1 ? " and " : ", "}
            <Link href={`/lessons/${lesson.slug}`} className="underline">
              {lesson.title}
            </Link>
            {completedSlugs.has(lesson.slug) ? " (done)" : null}
          </Fragment>
        ))}
        .
      </>
    );
  } else if (upstream.every((course) => course.lessonSlugs.length === 0)) {
    // Only when the graph agrees: a lesson can name nothing and still sit
    // behind earlier courses.
    needs = none;
  }

  return (
    <div className={cn("max-w-measure text-t1 text-ink-2", className)}>
      {lead || needs ? (
        <p>
          {lead}
          {lead && needs ? " " : null}
          {needs}
        </p>
      ) : null}
      {readout && startHere ? <UpstreamDistanceLine readout={readout} startHere={startHere} /> : null}
    </div>
  );
}

/** Split out so a test can read each voice back without a browser. */
export function UpstreamDistanceLine({
  readout,
  startHere,
}: {
  readout: UpstreamDistance;
  startHere: ReadinessCourse;
}) {
  const start = (
    <Link href={startHere.href} className="underline">
      {startHere.title}
    </Link>
  );
  return (
    <p className="mt-2">
      {readout.voice === "behind" && readout.unread < readout.lessons ? (
        <>
          {readout.unread} of the {readout.lessons} lessons before this one are still unread, the
          earliest of them in {start}.
        </>
      ) : (
        <>
          {readout.lessons} {plural(readout.lessons, "lesson", "lessons")}{" "}
          {readout.courses === 1 ? "in" : "across"} {readout.courses}{" "}
          {plural(readout.courses, "course", "courses")} come before this one, starting with {start}.
        </>
      )}
    </p>
  );
}
