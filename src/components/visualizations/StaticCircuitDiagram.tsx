import { Circuit, type CircuitColumn, type CircuitProps } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";

/**
 * A lesson's circuit, on the page. It takes a `GateInstruction[]` as it is, or
 * any columns the shared `Circuit` can draw.
 */
export function StaticCircuitDiagram({
  numQubits,
  wires,
  instructions,
  owners,
  stages,
  highlightColumn,
  ariaLabel,
  caption,
}: {
  /** Wires named q_0, q_1, …. Pass `wires` instead to name them. */
  numQubits?: number;
  wires?: CircuitProps["wires"];
  instructions: readonly CircuitColumn[];
  owners?: CircuitProps["owners"];
  stages?: CircuitProps["stages"];
  /** The one column the text is discussing, counted from 0. */
  highlightColumn?: number;
  ariaLabel?: string;
  caption?: string;
}) {
  return (
    <Figure className="not-prose" caption={caption}>
      <Circuit
        wires={wires ?? numQubits!}
        columns={instructions}
        owners={owners}
        stages={stages}
        active={highlightColumn}
        label={ariaLabel}
      />
    </Figure>
  );
}
