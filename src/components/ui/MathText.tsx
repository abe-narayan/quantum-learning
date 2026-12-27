import { RenderedMathText } from "@/components/problems/RenderedMathText";
import { renderMathRuns } from "@/components/problems/renderProblemMath";

/**
 * A short authored string with inline `$…$` math, such as a course
 * description. For Server Components only: it typesets, and the renderer may
 * not reach a browser. A client component is handed the runs and draws them
 * with `RenderedMathText` (`clientBoundary.test.ts` enforces it).
 */
export function MathText({ text, className }: { text: string; className?: string }) {
  return <RenderedMathText runs={renderMathRuns(text)} className={className} />;
}
