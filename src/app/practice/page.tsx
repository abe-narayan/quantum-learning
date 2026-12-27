import type { Metadata } from "next";
import { PracticeSession } from "@/components/practice/PracticeSession";
import { getAllProblemMeta } from "@/lib/problems/metaRegistry";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Practice",
  description:
    "Five problems from the lessons you have finished, mixed by topic, answered one at a time from memory. Free, no account needed.",
  path: "/practice",
});

export default function PracticePage() {
  // The round is drawn in the browser from the reader's own progress, which
  // needs only each lesson's problem slugs.
  const lessons: Record<string, string[]> = {};
  for (const problem of getAllProblemMeta()) {
    if (problem.lesson) (lessons[problem.lesson] ??= []).push(problem.slug);
  }

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Practice</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">
          Problems from lessons you have finished, one at a time. Before you calculate, work out which idea each
          one needs.
        </p>
        <PracticeSession lessons={lessons} />
      </div>
    </div>
  );
}
