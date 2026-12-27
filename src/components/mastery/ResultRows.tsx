"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { CourseRowData } from "@/components/curriculum/CourseRow";
import { getCourseHref } from "@/components/curriculum/courseHref";
import { DoneMark, HERE_BAR, useNextLesson } from "@/components/curriculum/readingPosition";
import { useShownCompleted } from "@/lib/learning/useShownCompleted";
import { cn } from "@/lib/utils";

export type ResultRow = CourseRowData & {
  /** The result the course proves, already typeset. */
  result: ReactNode;
  /** The lesson that proves it. */
  provedIn: { slug: string; title: string };
};

/**
 * `CourseRows` with a result under each course name, which is the row's point.
 * The course link is stretched over the row, so the lesson link can sit on top
 * of it without one link inside another.
 */
export function ResultRows({ courses }: { courses: ResultRow[] }) {
  const completed = useShownCompleted();
  const next = useNextLesson(courses.flatMap((course) => course.lessons));

  return (
    <ul className="rows">
      {courses.map((course) => {
        const total = course.lessons.length;
        const done = course.lessons.filter((lesson) => completed.has(lesson.slug)).length;
        const current = course.lessons.some((lesson) => lesson.slug === next?.slug);
        return (
          <li
            key={course.slug}
            id={`course-${course.slug}`}
            className={cn(
              "relative grid gap-x-14 gap-y-3 py-6 leading-[1.35] min-[901px]:grid-cols-[minmax(0,1fr)_18rem] min-[1100px]:grid-cols-[minmax(0,1fr)_24rem]",
              current && HERE_BAR
            )}
          >
            <div>
              <Link
                href={getCourseHref(course.slug)}
                aria-current={current ? "step" : undefined}
                className="no-underline after:absolute after:inset-0"
              >
                <span className="name block text-balance">{course.title}</span>
              </Link>
              <p className="mt-2.5 max-w-184 font-serif text-t4 leading-[1.4] text-pretty">{course.result}</p>
            </div>
            <div>
              <p className={cn(current && done > 0 && "font-semibold")}>
                {done === total ? (
                  <span className="inline-flex items-center gap-[7px]">
                    <DoneMark />
                    Done
                  </span>
                ) : done > 0 ? (
                  `${done} of ${total} done`
                ) : (
                  `${total} lessons`
                )}
              </p>
              <p className="small mt-2 text-pretty">
                Proved in{" "}
                <Link href={`/lessons/${course.provedIn.slug}`} className="relative underline">
                  {course.provedIn.title}
                </Link>
                .
              </p>
              <p className="small mt-2">
                {course.requires.map((line) => (
                  <span key={line} className="block pl-4 -indent-4">
                    {line}
                  </span>
                ))}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
