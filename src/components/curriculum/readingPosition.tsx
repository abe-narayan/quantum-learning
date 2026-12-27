"use client";

import { useCompletedLessonSlugs } from "@/lib/content/progress";
import { findNextLesson } from "./ContinueLearningClient";

/** The lesson to read next, or undefined while nothing in `lessons` is done
 *  or once all of it is. */
export function useNextLesson<T extends { slug: string }>(lessons: T[]): T | undefined {
  const completed = useCompletedLessonSlugs();
  if (!lessons.some((lesson) => completed.has(lesson.slug))) return undefined;
  return findNextLesson(lessons, completed);
}

/** A title may wrap between words, not at the hyphen inside one. A compound too
 *  long for a phone's line is left to break. */
export function WholeWords({ text }: { text: string }) {
  return text.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 && part.length <= 14 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    )
  );
}

export function DoneMark({ label }: { label?: string }) {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 12"
        className="inline-block h-3 w-4 shrink-0 fill-none stroke-ink stroke-[2.25]"
      >
        <path d="M1 6.5L5.5 11L15 1" />
      </svg>
      {label ? <span className="sr-only">{label}</span> : null}
    </>
  );
}

/** The 3px bar that marks the row the reader is on. It sits in the margin so
 *  the text does not move. */
export const HERE_BAR =
  "before:absolute before:inset-y-0 before:-left-3 before:w-[3px] before:bg-ink min-[701px]:before:-left-[18px]";
