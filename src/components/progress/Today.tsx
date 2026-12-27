"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { RowLesson } from "@/components/curriculum/CourseRow";
import { recordFinished } from "@/lib/learning/meter";
import { count, lastWeekSentence, weekSentence } from "@/lib/learning/streak";
import { useLearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import { readingState, WELCOME_REVIEWS } from "./reading";
import { RESERVE_SCRIPT } from "./reserve";
import { WeekDots } from "./WeekDots";

function byCourse(lessons: RowLesson[]) {
  const groups = new Map<string, RowLesson[]>();
  for (const lesson of lessons) {
    const group = groups.get(lesson.course.slug);
    if (group) group.push(lesson);
    else groups.set(lesson.course.slug, [lesson]);
  }
  return [...groups].map(([slug, list]) => ({ slug, lessons: list }));
}

/**
 * A short block for a returning reader: the week, what is due, and after a
 * week away, a small way back in. Nothing shows for a new reader or one who
 * has hidden progress.
 */
export function Today({
  lessons,
  problemSlugs,
  className,
}: {
  /** In reading order. */
  lessons: RowLesson[];
  /** Every problem slug, space separated. */
  problemSlugs: string;
  className?: string;
}) {
  const snapshot = useLearningSnapshot();
  const state = snapshot ? readingState(snapshot, lessons, problemSlugs) : null;

  useEffect(() => {
    if (!snapshot) return;
    const completed = new Set([...snapshot.lessons].filter(([, p]) => p.completed).map(([slug]) => slug));
    recordFinished(byCourse(lessons), completed);
  }, [snapshot, lessons]);

  return (
    // Stacked above the tracks, the block's height is held until it is drawn.
    <div
      className="flow-root @max-[56rem]:data-[reserve=back]:min-h-48 @max-[56rem]:data-[reserve=today]:min-h-64"
      suppressHydrationWarning
    >
      {/* The server's copy runs as the page is parsed. React never runs one it
          draws itself, and the other type keeps it from warning about that. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: RESERVE_SCRIPT }}
      />
      {snapshot && state?.returning ? <Block today={snapshot.today} state={state} className={className} /> : null}
    </div>
  );
}

function Block({
  today,
  state,
  className,
}: {
  today: number;
  state: ReturnType<typeof readingState<RowLesson>>;
  className?: string;
}) {
  const { streak, back, next, due, completed } = state;
  const sentence = weekSentence(streak);
  const lastWeek = lastWeekSentence(streak);

  const lessonRow = next ? (
    <li>
      <Link href={`/lessons/${next.slug}`} className="group block py-3 no-underline">
        <span className="block font-semibold group-hover:underline">{next.title}</span>
        <span className="small">Next lesson, {next.minutes} min</span>
      </Link>
    </li>
  ) : null;

  return (
    <section aria-labelledby="today-heading" className={className}>
      <div className="border-t border-ink pt-3">
        <h2 id="today-heading" className="text-t2 font-semibold tracking-normal">
          {back ? "Welcome back" : "Today"}
        </h2>
        {back ? (
          due > 0 || completed.size === 0 ? (
            <ul className="rows mt-3">
              {due > 0 ? (
                <li>
                  <Link href="/review" className="group block py-3 no-underline">
                    <span className="block font-semibold group-hover:underline">
                      {count(Math.min(due, WELCOME_REVIEWS), "review")}
                    </span>
                    <span className="small">From your review list</span>
                  </Link>
                </li>
              ) : null}
              {/* Otherwise the Continue button beside this block is that lesson. */}
              {completed.size === 0 ? lessonRow : null}
            </ul>
          ) : (
            <p className="mt-3">One lesson makes a good first day.</p>
          )
        ) : (
          <>
            <div className="mt-3">
              <WeekDots week={streak.week} today={today} />
            </div>
            {sentence ? <p className="mt-3">{sentence}</p> : null}
            {lastWeek ? <p className="small mt-1">{lastWeek}</p> : null}
            {streak.daysInARow > 1 ? <p className="small mt-1">{streak.daysInARow} days in a row.</p> : null}
            {due > 0 ? (
              <p className="mt-2">
                <Link href="/review" className="btn-text">
                  {count(due, "problem")} due for review
                </Link>
              </p>
            ) : null}
            {completed.size === 0 ? <ul className="rows mt-2">{lessonRow}</ul> : null}
          </>
        )}
        <Link href="/progress" className="btn-text mt-1">
          Your progress
        </Link>
      </div>
    </section>
  );
}
