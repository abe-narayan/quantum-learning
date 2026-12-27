import type { CircuitOp, Span } from "@/components/figure/Circuit";

/**
 * H on q0 and CNOT from q0 to q2, compiled for three qubits in a row whose
 * gates are Rz, √X and CNOT between neighbors.
 */

const cnot = (control: number, target: number): CircuitOp => ({ gate: "CNOT", targets: [control, target] });
const swap: CircuitOp = { gate: "SWAP", targets: [0, 1] };
const swapAsCnots = [cnot(0, 1), cnot(1, 0), cnot(0, 1)];
/** A Hadamard up to an overall phase. */
const hadamard: CircuitOp[] = [
  { gate: "RZ", targets: [0], param: Math.PI / 2 },
  { gate: "BOX", targets: [0], label: "√X" },
  { gate: "RZ", targets: [0], param: Math.PI / 2 },
];

export type StageId = "written" | "routed" | "native";

export const STAGES: readonly {
  id: StageId;
  name: string;
  columns: readonly CircuitOp[];
  /** The column that holds the CNOT as written, followed through the stages. */
  yours: number;
  /** Brackets naming the gate that a run of columns stands for. A wrapped
      circuit breaks between them, so no SWAP is cut in two. */
  stages?: readonly Span[];
}[] = [
  { id: "written", name: "As written", columns: [{ gate: "H", targets: [0] }, cnot(0, 2)], yours: 1 },
  { id: "routed", name: "Routed", columns: [{ gate: "H", targets: [0] }, swap, cnot(1, 2), swap], yours: 2 },
  {
    id: "native",
    name: "Native gates",
    columns: [...hadamard, ...swapAsCnots, cnot(1, 2), ...swapAsCnots],
    yours: 6,
    stages: [
      { name: "H", from: 0, to: 3 },
      { name: "SWAP", from: 3, to: 6 },
      { name: "SWAP", from: 7, to: 10 },
    ],
  },
];
