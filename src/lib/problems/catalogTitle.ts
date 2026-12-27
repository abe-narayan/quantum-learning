import type { MathRuns } from "@/components/problems/mathRuns";
import { renderTitle } from "@/components/problems/renderProblemMath";

/** A title as /problems and /review show it, with curly quotes and typeset
 *  math. Undefined where that is the title as typed, so the browser is not sent
 *  it twice. Server only. */
export function titleRuns(title: string): MathRuns | undefined {
  const runs = renderTitle(title);
  const [first] = runs;
  return runs.length === 1 && "text" in first && first.text === title ? undefined : runs;
}
