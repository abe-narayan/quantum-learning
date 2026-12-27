"use client";

import { Circuit, type ColumnPlace } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* The end of the environment's wire: three shortening bars, the trace-out mark. */
function discard(at: (column: number) => ColumnPlace) {
  const { x, width, y } = at(1);
  const end = x + width / 2;
  return (
    <g>
      {[11, 7, 3].map((half, i) => (
        <line
          key={half}
          x1={end + 1 + 5 * i}
          x2={end + 1 + 5 * i}
          y1={y(1) - half}
          y2={y(1) + half}
          stroke={COLOR.ink}
          strokeWidth={STROKE.outline}
        />
      ))}
      <Label x={x + width / 2 - 2} y={y(1) + 32} anchor="end">
        discarded
      </Label>
    </g>
  );
}

/** A channel drawn as one unitary on the system and its environment. */
export function EnvironmentCircuit() {
  return (
    <Figure
      className="not-prose"
      caption="The system and its environment go through one unitary together, and the environment is then ignored. Here the environment is a single qubit starting in |0⟩; a real one is far larger."
    >
      <div className="mx-auto max-w-120">
        <Circuit
          wires={[
            { in: "ρ", out: "ℰ(ρ)", name: "system" },
            { in: "|0⟩", name: "environment" },
          ]}
          columns={[{ gate: "BOX", targets: [0, 1], label: "U" }, []]}
          below={44}
          overlay={discard}
          label="A system in state ρ and an environment qubit in |0⟩ pass through one joint unitary U. The environment is then discarded, leaving the channel output on the system"
        />
      </div>
    </Figure>
  );
}
