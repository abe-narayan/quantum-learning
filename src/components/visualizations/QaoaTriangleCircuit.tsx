import { Circuit, type CircuitColumn } from "@/components/figure/Circuit";
import { Figure } from "@/components/figure/Figure";

const QUBITS = [0, 1, 2];

/* exp(−iγ(1 − ZᵢZⱼ)/2), up to a global phase. */
const edge = (i: number, j: number): CircuitColumn[] => [
  { gate: "CNOT", targets: [i, j] },
  { gate: "BOX", targets: [j], label: "R_z(−γ)" },
  { gate: "CNOT", targets: [i, j] },
];

const COLUMNS: CircuitColumn[] = [
  QUBITS.map((q) => ({ gate: "H", targets: [q] as [number] })),
  ...edge(0, 1),
  ...edge(1, 2),
  ...edge(0, 2),
  QUBITS.map((q) => ({ gate: "BOX" as const, targets: [q] as [number], label: "R_x(2β)" })),
  QUBITS.map((q) => ({ gate: "MEASURE", targets: [q] as [number] })),
];

const STAGES = [
  { name: "edge 0–1", from: 1, to: 4 },
  { name: "edge 1–2", from: 4, to: 7 },
  { name: "edge 0–2", from: 7, to: 10 },
  { name: "mixer", from: 10, to: 11 },
];

/** One QAOA layer on the triangle: superposition, a cost phase per edge, the mixer, measurement. */
export function QaoaTriangleCircuit() {
  return (
    <Figure
      className="not-prose"
      caption="The p = 1 circuit on the triangle. Qubit 0 is at the top. The first three brackets each mark the gates for one edge's cost phase, then the mixer rotates every qubit and all three are measured."
    >
      <Circuit wires={QUBITS.map(() => ({ in: "|0⟩" }))} columns={COLUMNS} stages={STAGES} />
    </Figure>
  );
}
