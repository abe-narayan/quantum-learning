"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { useCompletedLessonSlugs } from "@/lib/content/progress";
import { parseRecent, RECENT_KEY } from "@/lib/learning/recent";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { cn } from "@/lib/utils";
import { WholeWords, useNextLesson } from "./readingPosition";
import type { RowLesson } from "./CourseRow";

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

/**
 * The one button at the head of a list, by the rule of `offeredLesson` on the
 * home page and /progress: "Continue" for a lesson left part way, at the
 * section reached, or else "Next", with where that lesson sits. `children` is
 * what a new reader gets, and it is also what the server renders.
 */
export function NextLessonAction({
  courses,
  nameCourse = true,
  finished,
  children,
}: {
  /** In reading order. */
  courses: { title: string; lessons: RowLesson[] }[];
  nameCourse?: boolean;
  /** Shown instead of the button once every lesson is done. */
  finished: ReactNode;
  children: ReactNode;
}) {
  const completed = useCompletedLessonSlugs();
  const all = courses.flatMap((course) => course.lessons);
  const next = useNextLesson(all);
  const done = all.length > 0 && all.every((lesson) => completed.has(lesson.slug));

  const last = parseRecent(useSyncExternalStore(subscribeStorage, readRecent, () => null))[0];
  // A lesson only opened has no section yet, and is nothing to continue.
  const open = all.find((lesson) => lesson.slug === last?.slug && last.section && !completed.has(lesson.slug));

  let returning: ReactNode = null;
  const main = open ?? next;
  if (main) {
    const course = courses.find((c) => c.lessons.includes(main))!;
    const position = `${course.lessons.indexOf(main) + 1} of ${course.lessons.length}`;
    returning = (
      <>
        <p className="mt-7">
          <Link href={`/lessons/${main.slug}${open ? `#${last.section!.id}` : ""}`} className="btn leading-tight">
            {open ? "Continue" : "Next"}: <WholeWords text={curlQuotes(main.title)} />
          </Link>
        </p>
        {/* The section has its own line: a heading may end in "?", so nothing is put after it. */}
        {open ? <p className="small mt-3 max-w-measure">Section: {last.section!.title}</p> : null}
        <p className={cn("small max-w-measure", !open && "mt-3")}>
          {nameCourse ? `${course.title}, lesson` : "Lesson"} {position}, {main.minutes} min.
        </p>
      </>
    );
  } else if (done) {
    returning = <div className="mt-7 max-w-measure">{finished}</div>;
  }

  // The new reader's block stays in the same grid cell, hidden, so the page
  // below does not move when progress is read after hydration. Keep the two
  // states close in height, or the difference shows as a gap.
  return (
    <div className="grid grid-cols-1">
      <div className={cn("col-start-1 row-start-1", returning && "invisible")}>{children}</div>
      {returning ? <div className="col-start-1 row-start-1">{returning}</div> : null}
    </div>
  );
}
