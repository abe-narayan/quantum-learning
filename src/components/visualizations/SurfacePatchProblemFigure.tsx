/**
 * The 13-qubit patch under a problem's question, drawn on the server: every
 * qubit, check and edge named, and no string on it.
 */
import { Figure } from "@/components/figure/Figure";
import { StaticSheets } from "@/components/figure/StaticSheets";
import { LABEL, drawSurfacePatch } from "./surfacePatchDraw";

export function SurfacePatchProblemFigure() {
  return (
    <Figure
      className="not-prose"
      // No code distance here: it is the answer to the question above.
      caption="The patch: data qubits q1 to q13, X stabilizers on cross-hatched tiles and Z stabilizers on level-lined tiles. Each stabilizer acts on the qubits at the corners of its tile."
    >
      {/* In the text column there is room for the larger grid. */}
      <StaticSheets
        id="patch13"
        label={LABEL.map}
        draw={(frame) => drawSurfacePatch("map", { ...frame, narrow: frame.width < 500 })}
      />
    </Figure>
  );
}
