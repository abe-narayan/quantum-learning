import Link from "next/link";
import { DIFFICULTY_LABEL } from "@/lib/content/types";
import { PROBLEM_TO_DIFFICULTY, type ProblemMeta } from "@/lib/problems/types";
import { FromMemory, inlineProblems } from "@/components/practice/FromMemory";
import { RenderedMathText } from "./RenderedMathText";
import { renderTitle } from "./renderProblemMath";

/** The problems of a lesson, as ruled rows inside the lesson text. */
export function PracticeLinks({ problems }: { problems: ProblemMeta[] }) {
  if (problems.length === 0) return null;

  const { lesson } = problems[0];
  // The ones set inline above are not listed again.
  const above = new Set(lesson ? inlineProblems(lesson).map((p) => p.meta.slug) : []);
  const listed = problems.filter((problem) => !above.has(problem.slug));

  return (
    <>
      {lesson ? <FromMemory lesson={lesson} /> : null}
      {listed.length > 0 ? (
        <div id="practice-problems" className="not-prose my-8 scroll-mt-24 font-sans">
          <p className="text-t2 font-semibold">{above.size > 0 ? "More problems" : "Problems"} for this lesson</p>
          <ul className="rows mt-2.5">
            {listed.map((problem) => (
              <li key={problem.slug}>
                <Link
                  href={`/problems/${problem.slug}`}
                  // Chrome names a link without its math.
                  aria-label={`${problem.title}, ${DIFFICULTY_LABEL[PROBLEM_TO_DIFFICULTY[problem.difficulty]]}`}
                  className="grid items-baseline gap-x-6 py-3.5 no-underline sm:grid-cols-[minmax(0,1fr)_7.5rem]"
                >
                  <span className="name text-t2">
                    <RenderedMathText runs={renderTitle(problem.title)} />
                  </span>
                  <span className="small">{DIFFICULTY_LABEL[PROBLEM_TO_DIFFICULTY[problem.difficulty]]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
