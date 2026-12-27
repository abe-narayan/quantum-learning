"use client";

import Link from "next/link";
import { useProblemsProgress } from "@/lib/problems/progress";
import { VerdictMark } from "./Feedback";
import { RenderedMathText } from "./RenderedMathText";
import type { MathRuns } from "./mathRuns";

/** `name` is the plain title, given when the typeset one has math: Chrome
 *  leaves MathML out of a link's accessible name. */
export type ProblemLink = { slug: string; title: MathRuns; name?: string };

/** The other problems of this lesson, with a tick on the solved ones. */
export function ProblemRail({
  items,
  current,
  lessonHref,
}: {
  items: ProblemLink[];
  current: string;
  lessonHref: string;
}) {
  const progress = useProblemsProgress(items.map((item) => item.slug));
  return (
    <nav aria-label="Problems in this lesson" className="rail max-[1099px]:hidden">
      <p className="mb-2 font-semibold">In this lesson</p>
      <ol>
        {items.map((item, index) => (
          <li key={item.slug}>
            <Link
              href={`/problems/${item.slug}`}
              aria-current={item.slug === current ? "page" : undefined}
              aria-label={item.name && (progress[index].solved ? `${item.name}, solved` : item.name)}
            >
              <span className="flex items-start justify-between gap-2.5">
                <RenderedMathText runs={item.title} />
                {progress[index].solved ? (
                  <>
                    <VerdictMark status="correct" size={16} />
                    <span className="sr-only">solved</span>
                  </>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-4.5 grid justify-items-start gap-2 [&_a]:underline">
        <Link href={lessonHref} prefetch={false}>Read the lesson</Link>
        <Link href="/problems" prefetch={false}>All problems</Link>
      </p>
    </nav>
  );
}
