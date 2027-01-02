import { SurfacePatchProblemFigure } from "@/components/visualizations/SurfacePatchProblemFigure";
import { ToffoliCircuitFigure } from "@/components/visualizations/ToffoliCircuitFigure";
import type { ProblemFigureName } from "@/lib/problems/types";

/* Server components only: a problem page sends no figure code to the browser. */
const FIGURES: Record<ProblemFigureName, () => React.JSX.Element> = {
  "toffoli-circuit": ToffoliCircuitFigure,
  "surface-patch-13": SurfacePatchProblemFigure,
};

export function ProblemFigure({ name }: { name: ProblemFigureName }) {
  const Drawing = FIGURES[name];
  return <Drawing />;
}
