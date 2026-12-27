"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { DoneMark } from "@/components/curriculum/readingPosition";
import { longDate } from "@/lib/longDate";
import { useProblemsProgress } from "@/lib/problems/progress";
import { weekIndex, weekMonday, weekNumber } from "@/lib/problems/week";
import type { WeeklyRow } from "./rows";

const noChange = () => () => {};

/** This week's number, `null` until the page is in the browser: the server
 *  cannot know the date the page is read on. */
function useWeek(): number | null {
  return useSyncExternalStore(
    noChange,
    () => weekNumber(Date.now()),
    () => null,
  );
}

function ProblemLine({ row }: { row: WeeklyRow }) {
  return (
    <>
      <Link href={`/problems/${row.slug}`} prefetch={false} className="name block py-2.5 underline underline-offset-4">
        {row.title}
      </Link>
      <p className="small">
        {row.level}, about {row.minutes} min.
      </p>
      {row.lesson ? <p className="small">Lesson: {row.lesson}</p> : null}
    </>
  );
}

/** The line above the list on /problems, short so the list still starts high.
 *  On a phone a title would wrap it, so it is one link to the weekly page. */
export function WeeklyProblem({ rows }: { rows: WeeklyRow[] }) {
  const week = useWeek();
  const row = rows[weekIndex(week ?? 0, rows.length)];
  return (
    <p className="mt-4 flex max-w-measure flex-wrap items-baseline gap-x-6 border-y border-rule">
      {/* Holds its height before the date is known. */}
      <span className={week === null ? "invisible max-[700px]:hidden" : "max-[700px]:hidden"}>
        Problem of the week:{" "}
        <Link href={`/problems/${row.slug}`} prefetch={false} className="inline-block py-2.5 underline underline-offset-4">
          {row.title}
        </Link>
      </span>
      <Link href="/problems/weekly" prefetch={false} className="btn-text">
        <span className="max-[700px]:hidden">Past weeks</span>
        <span className="min-[701px]:hidden">Problem of the week</span>
      </Link>
    </p>
  );
}

/** /problems/weekly: this week, then every week before it since the first,
 *  as far back as the list goes before repeating. */
export function WeeklyArchive({ rows }: { rows: WeeklyRow[] }) {
  const week = useWeek();
  const progress = useProblemsProgress(rows.map((row) => row.slug));
  // The headings come from the server; the rows wait for the reader's date.
  if (week === null) {
    return (
      <>
        <section aria-labelledby="this-week" className="mt-11 max-w-measure">
          <h2 id="this-week" className="text-t4">
            This week
          </h2>
          <div className="mt-3 min-h-32 border-y border-rule" />
        </section>
        <section aria-labelledby="past-weeks" className="mt-(--gap-section) max-w-measure">
          <h2 id="past-weeks" className="text-t4">
            Past weeks
          </h2>
        </section>
      </>
    );
  }

  const count = Math.min(Math.max(week, 0), rows.length - 1);
  const past = Array.from({ length: count }, (_, i) => week - 1 - i);
  const solved = (index: number) =>
    progress[index]?.solved ? (
      <p className="small flex items-center gap-2 text-ink">
        <DoneMark />
        Solved
      </p>
    ) : null;
  const current = weekIndex(week, rows.length);

  return (
    <>
      <section aria-labelledby="this-week" className="mt-11 max-w-measure">
        <h2 id="this-week" className="text-t4">
          This week
        </h2>
        <div className="mt-3 border-y border-rule py-3">
          <ProblemLine row={rows[current]} />
          {solved(current)}
        </div>
        <p className="small mt-3">The next one starts on Monday, {longDate(weekMonday(week + 1))}.</p>
      </section>

      <section aria-labelledby="past-weeks" className="mt-(--gap-section) max-w-measure">
        <h2 id="past-weeks" className="text-t4">
          Past weeks
        </h2>
        {past.length === 0 ? (
          <p className="mt-3">No past weeks yet.</p>
        ) : (
          <ul className="rows mt-4">
            {past.map((earlier) => {
              const index = weekIndex(earlier, rows.length);
              return (
                <li key={earlier} className="py-4">
                  <p className="small">Week of {longDate(weekMonday(earlier))}</p>
                  <ProblemLine row={rows[index]} />
                  {solved(index)}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
