/* Circuits as lessons write them, and a small simulator, so that circuit.test.ts
   can check that what is drawn does what its caption says. */

import type { CircuitColumn, CircuitOp, CircuitProps } from "@/components/figure/Circuit";
import { Complex } from "@/lib/quantum/complex";
import {
  HADAMARD,
  PAULI_X,
  PAULI_Z,
  applyControlledGate,
  applySingleQubitGate,
  applySwap,
  phaseGate,
} from "@/lib/quantum/gates";
import { StateVector } from "@/lib/quantum/state";

const h = (q: number): CircuitOp => ({ gate: "H", targets: [q] });
const x = (q: number): CircuitOp => ({ gate: "X", targets: [q] });
const cnot = (c: number, t: number): CircuitOp => ({ gate: "CNOT", targets: [c, t] });
const cp = (c: number, t: number, param: number): CircuitOp => ({ gate: "CP", targets: [c, t], param });
const measure = (q: number): CircuitOp => ({ gate: "MEASURE", targets: [q] });

export const TELEPORT = {
  columns: [
    h(1),
    cnot(1, 2),
    cnot(0, 1),
    h(0),
    measure(0),
    measure(1),
    { gate: "X", targets: [2], if: 1 },
    { gate: "Z", targets: [2], if: 0 },
  ],
  wires: [
    { in: "|ψ⟩", out: "m_0" },
    { in: "|0⟩", out: "m_1" },
    { in: "|0⟩", out: "|ψ⟩" },
  ],
  owners: [
    { name: "Alice", from: 0, to: 1 },
    { name: "Bob", from: 2, to: 2 },
  ],
  stages: [
    { name: "shared pair", from: 0, to: 2 },
    { name: "Alice entangles", from: 2, to: 4 },
    { name: "Alice measures", from: 4, to: 6 },
    { name: "Bob corrects", from: 6, to: 8 },
  ],
} satisfies CircuitProps;

export const QFT = {
  columns: [
    h(0),
    cp(1, 0, Math.PI / 2),
    cp(2, 0, Math.PI / 4),
    h(1),
    cp(2, 1, Math.PI / 2),
    h(2),
    { gate: "SWAP", targets: [0, 2] },
  ],
  wires: [
    { in: "|j_1⟩", name: "first qubit j1", tag: "j_1" },
    { in: "|j_2⟩", name: "second qubit j2", tag: "j_2" },
    { in: "|j_3⟩", name: "third qubit j3", tag: "j_3" },
  ],
  stages: [
    { name: "first qubit", from: 0, to: 3 },
    { name: "second", from: 3, to: 5 },
    { name: "third", from: 5, to: 6 },
    { name: "swap", from: 6, to: 7 },
  ],
} satisfies CircuitProps;

const every = (gate: (q: number) => CircuitOp): CircuitColumn => [0, 1, 2].map(gate);
const ccz: CircuitColumn = { gate: "CCZ", targets: [0, 1, 2] };

export const GROVER = {
  columns: [every(h), x(1), ccz, x(1), every(h), every(x), ccz, every(x), every(h)],
  wires: [{ in: "|0⟩" }, { in: "|0⟩" }, { in: "|0⟩" }],
  stages: [
    { name: "start", from: 0, to: 1 },
    { name: "oracle", from: 1, to: 4 },
    { name: "diffusion", from: 4, to: 9 },
  ],
} satisfies CircuitProps;

/* The Z checks IIIZZZZ, IZZIIZZ and ZIZIZIZ of the Steane code, data qubits on
   wires 0 to 6 and one ancilla per check on wires 7 to 9. */
export const STEANE_CHECKS = [
  [3, 4, 5, 6],
  [1, 2, 5, 6],
  [0, 2, 4, 6],
];

export const STEANE = {
  columns: [
    ...STEANE_CHECKS.flatMap((check, i) => check.map((q) => cnot(q, 7 + i))),
    [measure(7), measure(8), measure(9)],
  ],
  wires: [
    ...[1, 2, 3, 4, 5, 6, 7].map((k) => ({ in: `d_${k}`, name: `data qubit d${k}` })),
    ...[4, 5, 6].map((k) => ({ in: "|0⟩", out: `s_${k}`, name: `ancilla s${k}`, tag: `s_${k}` })),
  ],
  stages: [
    { name: "first check", from: 0, to: 4 },
    { name: "second check", from: 4, to: 8 },
    { name: "third check", from: 8, to: 12 },
    { name: "read", from: 12, to: 13 },
  ],
} satisfies CircuitProps;

/** Written the way lessons already write circuits, to show nothing new is needed. */
export const PLAIN: CircuitColumn[] = [
  { gate: "RY", targets: [0], param: Math.PI / 3 },
  { gate: "H", targets: [1] },
  { gate: "CNOT", targets: [0, 1] },
  { gate: "P", targets: [1], param: -Math.PI / 4 },
  { gate: "CZ", targets: [1, 0] },
  { gate: "BOX", targets: [1], label: "U^2", control: 0 },
  { gate: "CCNOT", targets: [0, 1, 2] },
  { gate: "RZ", targets: [2], param: 1.2 },
];

/* ------------------------------------------------------------ simulation */

function applyOp(state: StateVector, op: CircuitOp, outcomes: Record<number, 0 | 1>): StateVector {
  const [a, b]: number[] = op.targets;
  const n = state.numQubits;
  const bit = (index: number, q: number) => (index >> (n - 1 - q)) & 1;
  const on = (gate: typeof PAULI_X) =>
    // A gate on a classical control acts like a controlled gate once the bit has been read.
    op.if === undefined ? applySingleQubitGate(state, gate, a) : applyControlledGate(state, gate, op.if, a);
  switch (op.gate) {
    case "H":
      return on(HADAMARD);
    case "X":
      return on(PAULI_X);
    case "Z":
      return on(PAULI_Z);
    case "CNOT":
      return applyControlledGate(state, PAULI_X, a, b);
    case "CP":
      return applyControlledGate(state, phaseGate(op.param), a, b);
    case "CCZ":
      return new StateVector(
        state.amplitudes.map((amp, i) => (op.targets.every((q) => bit(i, q)) ? amp.scale(-1) : amp)),
      );
    case "SWAP":
      return applySwap(state, a, b);
    case "MEASURE":
      return new StateVector(
        state.amplitudes.map((amp, i) => (bit(i, a) === outcomes[a] ? amp : Complex.ZERO)),
      ).normalize();
    default:
      throw new Error(`The specimen simulator does not know ${op.gate}.`);
  }
}

/** The state before the first column and after each one. Wire 0 is the leftmost bit. */
export function run(
  columns: readonly CircuitColumn[],
  input: StateVector,
  outcomes: Record<number, 0 | 1> = {},
): StateVector[] {
  const states = [input];
  for (const column of columns) {
    const ops = "gate" in column ? [column] : column;
    states.push(ops.reduce((state, op) => applyOp(state, op, outcomes), states[states.length - 1]));
  }
  return states;
}

/** The message α|0⟩ + β|1⟩ on wire 0, with |00⟩ on the pair. */
export const message = (alpha: Complex, beta: Complex) =>
  new StateVector([alpha, ...Array(3).fill(Complex.ZERO), beta, ...Array(3).fill(Complex.ZERO)]);
