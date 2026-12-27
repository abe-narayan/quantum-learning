"use client";

import { Circuit, type CircuitColumn, type ColumnPlace } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const cnot = (control: number, target: number) => ({ gate: "CNOT" as const, targets: [control, target] as [number, number] });
const h = (q: number) => ({ gate: "H" as const, targets: [q] as [number] });

const CIRCUIT_A: readonly CircuitColumn[] = [[h(0), h(1), h(2)], cnot(0, 3), cnot(1, 4), cnot(2, 5)];
const CIRCUIT_B: readonly CircuitColumn[] = [
  [h(0), h(2), h(4)],
  { gate: "T", targets: [0] },
  [cnot(0, 1), cnot(2, 3), cnot(4, 5)],
  [cnot(1, 2), cnot(3, 4)],
];

/* The cut between qubits 2 and 3, drawn across the circuit. */
const cut = (columns: number) =>
  function Cut(at: (column: number) => ColumnPlace) {
  const first = at(0);
  const last = at(columns - 1);
  const y = (first.y(2) + first.y(3)) / 2;
  // `x` is the middle of a column.
  return (
    <line
      x1={first.x - first.width / 2}
      y1={y}
      x2={last.x + last.width / 2}
      y2={y}
      stroke={COLOR.ink}
      strokeWidth={STROKE.line}
      strokeDasharray={LEVEL_DASH}
    />
  );
};

const WIRES = [0, 1, 2, 3, 4, 5].map((q) => ({ in: `|0⟩`, name: `qubit ${q}` }));

export function SimulabilityCircuits() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          The two circuits, qubit 0 on top, with the cut between qubits 2 and 3 dashed. In A three CNOTs cross it. In B
          one does, and each of the other four cuts is also crossed by exactly one.
        </>
      }
    >
      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
        {[
          { name: "Circuit A", note: "3 CNOTs cross the cut", columns: CIRCUIT_A },
          { name: "Circuit B", note: "1 CNOT crosses the cut", columns: CIRCUIT_B },
        ].map((circuit) => (
          <div key={circuit.name} className="min-w-0">
            <p className="font-sans text-t2">
              <span className="font-semibold">{circuit.name}</span>: {circuit.note}
            </p>
            <Circuit
              columns={circuit.columns}
              wires={WIRES}
              label={`${circuit.name} on six qubits, starting in all zeros.`}
              overlay={cut(circuit.columns.length)}
            />
          </div>
        ))}
      </div>
    </Figure>
  );
}
