"use client";

import { useId } from "react";
import { IntentLink } from "@/components/ui/IntentLink";
import { Pending } from "@/components/ui/Pending";
import { useShownCompleted } from "@/lib/learning/useShownCompleted";
import { cn } from "@/lib/utils";
import type { CourseGate } from "./ContinueLearningClient";
import { getCourseHref } from "./courseHref";
import { DoneMark, HERE_BAR, useNextLesson } from "./readingPosition";

export type RowLesson = { slug: string; title: string; minutes: number; course: CourseGate };

export type CourseRowData = {
  slug: string;
  title: string;
  level: string;
  /** One line per required course, already worded. */
  requires: string[];
  lessons: RowLesson[];
};

/**
 * The one row for a course, anywhere on the site. Build `courses` with
 * `courseRowData`. `order` is the whole reading order when the page shows more
 * than one list, so that only one row is marked as the current one.
 */
export function CourseRows({ courses, order }: { courses: CourseRowData[]; order?: RowLesson[] }) {
  const completed = useShownCompleted();
  const next = useNextLesson(order ?? courses.flatMap((course) => course.lessons));
  const id = useId();

  return (
    <div className="@container">
      <ul className="rows">
        {courses.map((course) => {
          const total = course.lessons.length;
          const done = course.lessons.filter((lesson) => completed.has(lesson.slug)).length;
          const current = course.lessons.some((lesson) => lesson.slug === next?.slug);
          // The whole row is the link, but its name is the first three parts;
          // the required courses are read after it, as a description.
          const row = `${id}${course.slug}`;
          return (
            <li key={course.slug}>
              <IntentLink
                href={getCourseHref(course.slug)}
                aria-labelledby={`${row}-title ${row}-level ${row}-count`}
                aria-describedby={course.requires.length > 0 ? `${row}-requires` : undefined}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "relative flex flex-wrap items-baseline gap-x-4 gap-y-0.5 py-3.5 leading-[1.35] no-underline",
                  "@min-[35rem]:grid @min-[35rem]:grid-cols-[minmax(0,1fr)_120px_130px] @min-[35rem]:gap-x-6 @min-[35rem]:py-4",
                  "@min-[56.3125rem]:grid-cols-[392px_120px_130px_minmax(0,1fr)]",
                  current && HERE_BAR
                )}
              >
                <span id={`${row}-title`} className="name min-w-0 basis-full text-balance wrap-break-word">
                  {course.title}
                  <Pending />
                </span>
                <span id={`${row}-level`}>{course.level}</span>
                <span id={`${row}-count`} className={cn(current && done > 0 && "font-semibold")}>
                  {done === total ? (
                    <span className="inline-flex items-center gap-[7px]">
                      <DoneMark />
                      Done
                    </span>
                  ) : done > 0 ? (
                    `${done} of ${total} done`
                  ) : (
                    `${total} lesson${total === 1 ? "" : "s"}`
                  )}
                </span>
                {course.requires.length > 0 ? (
                  <span
                    id={`${row}-requires`}
                    className="small basis-full @min-[35rem]:col-span-full @min-[35rem]:mt-1 @min-[56.3125rem]:col-span-1 @min-[56.3125rem]:mt-0"
                  >
                    {course.requires.map((line) => (
                      <span key={line} className="block pl-4 -indent-4">
                        {line}
                      </span>
                    ))}
                  </span>
                ) : null}
              </IntentLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
