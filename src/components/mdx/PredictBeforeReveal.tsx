import type { ReactNode } from "react";
import type { MathRuns } from "@/components/problems/mathRuns";
import { RenderedMathText, RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import { renderMathRuns, spokenMath } from "@/components/problems/renderProblemMath";
import { glueUnicodeMath } from "@/lib/math/glue.mjs";
import { PredictPanel, type PredictOption } from "./PredictPanel";

/**
 * A question the reader answers before the lesson does.
 *
 * ```mdx
 * <PredictBeforeReveal
 *   question="If you double the box width, what happens to the ground-state energy?"
 *   options={[
 *     { label: "Doubles", value: "double" },
 *     { label: "Quarters", value: "quarter" },
 *   ]}
 *   correctValue="quarter"
 *   explanation="$E_1$ goes as $1/L^2$, so doubling $L$ cuts it to a quarter."
 * />
 * ```
 *
 * The strings are plain props, which the MDX pipeline does not read, so they
 * are typeset here, on the server: `$...$` becomes math. In a JSX attribute a
 * TeX backslash is written once; inside `options`, twice. remarkCurlyQuotes has
 * already curled them.
 *
 * Options keep the authored order, because many lists are scales ("larger /
 * equal / smaller"). Authors should spread the right answer across positions.
 */
export function PredictBeforeReveal({
  question,
  options,
  correctValue,
  explanation,
  after,
}: {
  question: string;
  options: (Omit<PredictOption, "label" | "end"> & { label: string })[];
  correctValue: string;
  explanation: string;
  /** The way on, shown under the explanation. */
  after?: ReactNode;
}) {
  return (
    <PredictPanel
      question={<RenderedScrollableMathText runs={typeset(question)} />}
      spokenQuestion={spokenMath(question)}
      options={options.map((option) => ({
        ...option,
        spoken: spokenMath(option.label),
        label: <RenderedMathText runs={typeset(option.label)} />,
        end: /[.!?…]$/.test(option.label) ? "" : ".",
      }))}
      correctValue={correctValue}
      explanation={<RenderedScrollableMathText runs={typeset(explanation)} />}
      after={after}
    />
  );
}

function typeset(text: string): MathRuns {
  // Split first: the glue must not reach TeX.
  return renderMathRuns(text).map((run) => ("text" in run ? { text: glueUnicodeMath(run.text) } : run));
}
