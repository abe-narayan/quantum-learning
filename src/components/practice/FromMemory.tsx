import Link from "next/link";
import { getCourse } from "@/lib/content/curriculum";
import { getLessonMeta } from "@/lib/content/lessons";
import { pickInline } from "@/lib/learning/practice";
import { RESTATES_PRACTICE } from "@/lib/learning/restatesPractice";
import { getCourseCheckpointProblems, getProblemsForLesson } from "@/lib/problems/registry";
import { ProblemFigure } from "@/components/problems/ProblemFigure";
import { RenderedMathText, RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import { renderMathRuns, renderTitle } from "@/components/problems/renderProblemMath";
import { InlineAnswer } from "./InlineAnswer";

/**
 * The problems a lesson sets inline. One that restates a practice question
 * already on the page is left to the list underneath.
 */
export function inlineProblems(lesson: string) {
  const meta = getLessonMeta(lesson);
  if (!meta) return [];
  // A course's last lesson also shows the course checkpoint. The same problem
  // twice on one page would repeat its element ids.
  const isLast = getCourse(meta.course)?.modules.at(-1)?.slug === meta.module;
  const avoid = new Set(isLast ? getCourseCheckpointProblems(meta.course).map((p) => p.meta.slug) : []);
  const fresh = getProblemsForLesson(lesson).filter((p) => !RESTATES_PRACTICE.has(p.meta.slug));
  const bySlug = new Map(fresh.map((p) => [p.meta.slug, p]));
  return pickInline(
    fresh.map((p) => p.meta),
    avoid,
  ).map((p) => bySlug.get(p.slug)!);
}

/**
 * Two of a lesson's problems, answered at the end of it without leaving the
 * page. A server component: the questions arrive as markup, and each answer
 * panel is loaded by `InlineAnswer`.
 */
export function FromMemory({ lesson }: { lesson: string }) {
  const chosen = inlineProblems(lesson);
  if (chosen.length === 0) return null;

  return (
    <section aria-labelledby="answer-from-memory" className="not-prose my-12 font-sans">
      <h2 id="answer-from-memory">Answer from memory</h2>
      <p className="mt-2.5 max-w-measure font-serif text-t3">
        Try {chosen.length === 1 ? "it" : "them"} before you scroll back up.
      </p>
      <ol className="rows mt-5">
        {chosen.map(({ meta: { slug, title }, question, figure }) => (
          // The row's own rule closes the problem, so the solution drops its
          // one. An ink rule and more room mark where the next problem begins.
          <li key={slug} className="pt-6 pb-2 not-last:border-ink not-last:pb-9 [&+li]:pt-9 [&_section:last-child]:border-b-0">
            {/* Names the controls below after this problem. */}
            <div role="group" aria-labelledby={`memory-${slug}`}>
              {/* Chrome names a heading without its math. */}
              <h3 id={`memory-${slug}`} aria-label={title} className="text-t1 font-normal tracking-normal text-ink-2">
                <RenderedMathText runs={renderTitle(title)} />
              </h3>
              <div className="mt-1.5 max-w-measure text-t3 leading-normal font-medium">
                <RenderedScrollableMathText runs={renderMathRuns(question.prompt)} />
              </div>
              {figure ? <ProblemFigure name={figure} /> : null}
              <InlineAnswer slug={slug} />
              <p className="small mt-3 print:hidden">
                On its own page:{" "}
                <Link href={`/problems/${slug}`} prefetch={false} aria-label={title} className="py-3 underline">
                  <RenderedMathText runs={renderTitle(title)} />
                </Link>
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
