/**
 * The times in the /hardware figure, in seconds. They are the capstone lesson's
 * (physical-qubit-platforms/capstone-comparing-qubit-platforms), and
 * __tests__/tracks.test.ts fails when the two differ.
 */
export type Platform = {
  /** Lesson slug under quantum-hardware/physical-qubit-platforms. */
  lesson: string;
  name: string;
  /** What holds the qubit. */
  store: string;
  wiring: string;
  graph: "grid" | "chain" | "move" | "all" | "network";
  /** Absent for photons, which have no gate time or coherence time to plot. */
  times?: {
    gate: number;
    /** The gate shown is a two-qubit gate. */
    twoQubit?: true;
    coherence: number;
    /** One published experiment, drawn apart from the typical value. */
    record?: number;
  };
  note?: string;
};

/** In order of the gate times shown. */
export const PLATFORMS: readonly Platform[] = [
  {
    lesson: "superconducting-qubits",
    name: "Superconducting circuits",
    store: "Two lowest levels of a nonlinear LC circuit",
    wiring: "Mostly nearest-neighbor",
    graph: "grid",
    times: { gate: 1e-8, coherence: 1e-5 },
  },
  {
    lesson: "spin-qubits",
    name: "Spin qubits",
    store: "Spin of one electron in a quantum dot",
    wiring: "Nearest-neighbor, dot to dot",
    graph: "chain",
    times: { gate: 1e-7, coherence: 1e-3 },
    note: "1\u00a0ms needs purified silicon-28 and extra control pulses; on ordinary silicon it is microseconds or less.",
  },
  {
    lesson: "neutral-atoms",
    name: "Neutral atoms",
    store: "Two hyperfine levels of one atom in a laser tweezer",
    wiring: "Atoms can be moved to new positions",
    graph: "move",
    // The capstone table says "~seconds"; 13 s is the 2025 tweezer array.
    times: { gate: 1e-6, coherence: 1, record: 13 },
  },
  {
    lesson: "trapped-ions",
    name: "Trapped ions",
    store: "Two internal levels of one ion held by electric fields",
    wiring: "All-to-all within a trap",
    graph: "all",
    times: { gate: 1e-4, twoQubit: true, coherence: 1 },
  },
  {
    lesson: "photonic-qubits",
    name: "Photons",
    store: "Polarization or path of one photon",
    wiring: "Networked: the qubit travels",
    graph: "network",
  },
];

/** "10 ns", "1 ms", "13 s", with the space unbreakable. */
export function duration(seconds: number) {
  const [unit, size] =
    seconds >= 1 ? ["s", 1] : seconds >= 1e-3 ? ["ms", 1e-3] : seconds >= 1e-6 ? ["μs", 1e-6] : ["ns", 1e-9];
  return `${Math.round((seconds / (size as number)) * 10) / 10}\u00a0${unit}`;
}
