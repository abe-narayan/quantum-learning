"use client";

import type { ReactNode } from "react";
import { IntentLink } from "@/components/ui/IntentLink";
import { Pending } from "@/components/ui/Pending";
import { useShownCompleted } from "@/lib/learning/useShownCompleted";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { cn } from "@/lib/utils";
import { DoneMark, HERE_BAR, useNextLesson } from "./readingPosition";
import type { RowLesson } from "./CourseRow";

export type LessonRowData = RowLesson & {
  /** Level or outside requirement, when it says something the course does not. */
  extra?: string;
  /** Shown under the current lesson only. */
  about?: ReactNode;
};

/** The one row for a lesson, anywhere on the site. `order` as in `CourseRows`. */
export function LessonRows({ lessons, order }: { lessons: LessonRowData[]; order?: RowLesson[] }) {
  const completed = useShownCompleted();
  const next = useNextLesson<RowLesson>(order ?? lessons);

  return (
    <div className="@container">
      <ol className="rows">
        {lessons.map((lesson, index) => {
          const current = lesson.slug === next?.slug;
          return (
            <li key={lesson.slug}>
              <IntentLink
                href={`/lessons/${lesson.slug}`}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "relative grid grid-cols-[1.75rem_auto_auto_minmax(0,1fr)] items-baseline gap-x-3.5 gap-y-0.5 py-3.5 leading-[1.35] no-underline",
                  "@min-[35rem]:grid-cols-[1.75rem_minmax(0,1fr)_70px_80px] @min-[35rem]:gap-x-6 @min-[35rem]:py-4",
                  "@min-[56.3125rem]:grid-cols-[1.75rem_392px_90px_100px_minmax(0,1fr)]",
                  current && HERE_BAR
                )}
              >
                <span className="text-ink-2">{index + 1}</span>
                <span className="name col-span-3 min-w-0 text-balance wrap-break-word @min-[35rem]:col-span-1">
                  {curlQuotes(lesson.title)}
                  <Pending />
                </span>
                <span className="col-start-2 @min-[35rem]:col-start-3">{lesson.minutes} min</span>
                <span>
                  {completed.has(lesson.slug) ? (
                    <span className="inline-flex items-center gap-[7px]">
                      <DoneMark />
                      Done
                    </span>
                  ) : current ? (
                    <b>Next</b>
                  ) : null}
                </span>
                {lesson.extra ? (
                  <span className="small col-[2/-1] @min-[56.3125rem]:col-auto">{lesson.extra}</span>
                ) : null}
                {current && lesson.about ? (
                  <span className="col-[2/-1] mt-2 max-w-measure font-serif text-t2 leading-[1.42]">
                    {lesson.about}
                  </span>
                ) : null}
              </IntentLink>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
