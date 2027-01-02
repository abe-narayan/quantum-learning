"use client";

import { useState } from "react";
import { FigureLink } from "./FigureLink";
import type { CheckpointMath } from "./mathRuns";
import { RenderedScrollableMathText } from "./RenderedMathText";
import type { Problem } from "@/lib/problems/types";
import { useProblemsProgress } from "@/lib/problems/progress";
import { ProblemViewClient } from "./ProblemViewClient";

/**
 * A few of a course's own problems, shown after its last lesson. Grading,
 * hints and solution are `ProblemViewClient`'s, and the solved count comes from
 * the same progress store, so there is no second quiz system.
 *
 * Its math arrives typeset, keyed by problem slug, because nothing here may
 * reach the renderer (clientBoundary.test.ts).
 *
 * The rows sit on the page: the white panel is the answer sheet inside an open
 * problem, and panels never nest.
 */
export function CourseCheckpoint({
  courseTitle,
  problems,
  math,
}: {
  courseTitle: string;
  problems: Problem[];
  math: Record<string, CheckpointMath>;
}) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const progress = useProblemsProgress(problems.map((problem) => problem.meta.slug));
  const solvedCount = progress.filter((p) => p.solved).length;

  if (problems.length === 0) return null;

  return (
    // Not printed: each row is a button, so paper got empty rows under the
    // Summary, which ends the lesson's text.
    <section aria-labelledby="course-checkpoint" className="not-prose font-sans print:hidden">
      <h2 id="course-checkpoint">Course checkpoint</h2>
      <p className="mt-2 text-ink-2">
        {problems.length} problems from across {courseTitle}. {solvedCount} of {problems.length} solved.
      </p>

      <ol className="rows mt-5">
        {problems.map((problem, index) => {
          const isOpen = openSlug === problem.meta.slug;
          const panelId = `checkpoint-${problem.meta.slug}`;
          return (
            <li key={problem.meta.slug}>
              <button
                type="button"
                onClick={() => setOpenSlug(isOpen ? null : problem.meta.slug)}
                className="flex min-h-14 w-full items-baseline gap-3 py-3.5 text-left"
                aria-expanded={isOpen}
                // The panel is rendered only while open, and `aria-controls`
                // must not point at nothing.
                aria-controls={isOpen ? panelId : undefined}
              >
                <span aria-hidden="true" className="w-5 shrink-0 font-semibold">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 font-semibold wrap-break-word">{problem.meta.title}</span>
                {progress[index]?.solved ? <span className="small shrink-0">Solved</span> : null}
                <span className="shrink-0 underline underline-offset-4">{isOpen ? "Hide" : "Solve"}</span>
              </button>

              {/* The row's own rule closes the problem, so the solution drops its one. */}
              {isOpen ? (
                <div id={panelId} className="pt-1 [&_section:last-child]:border-b-0">
                  <div className="mb-6">
                    <div className="max-w-measure text-t3 leading-normal">
                      <RenderedScrollableMathText runs={math[problem.meta.slug].prompt} />
                    </div>
                    <FigureLink problem={problem} />
                  </div>
                  <ProblemViewClient problem={problem} math={math[problem.meta.slug].problem} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
