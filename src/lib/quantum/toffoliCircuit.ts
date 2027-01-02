/**
 * The 15-gate Toffoli circuit from Clifford+T of Universal Quantum
 * Computation: qubits 0 and 1 are the controls, qubit 2 the target, and P
 * stands for T-dagger. The problem on its T-count and that problem's figure
 * both read this list.
 */
export const TOFFOLI_CIRCUIT: readonly { gate: "H" | "T" | "P" | "CNOT"; targets: number[] }[] = [
  { gate: "H", targets: [2] },
  { gate: "CNOT", targets: [1, 2] },
  { gate: "P", targets: [2] },
  { gate: "CNOT", targets: [0, 2] },
  { gate: "T", targets: [2] },
  { gate: "CNOT", targets: [1, 2] },
  { gate: "P", targets: [2] },
  { gate: "CNOT", targets: [0, 2] },
  { gate: "T", targets: [1] },
  { gate: "T", targets: [2] },
  { gate: "CNOT", targets: [0, 1] },
  { gate: "H", targets: [2] },
  { gate: "T", targets: [0] },
  { gate: "P", targets: [1] },
  { gate: "CNOT", targets: [0, 1] },
];
