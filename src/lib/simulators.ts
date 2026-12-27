/**
 * The simulator registry: the one list of simulators. The index page, each
 * simulator's own page, the sitemap and the search entries are built from it.
 *
 * `scripts/generate-search-index.mjs` imports this under plain Node (through
 * `search/index.ts`), so every static import here must be `import type`.
 * The components are in src/app/simulators/[id]/loaders.ts.
 */
import type { SimulatorId } from "./content/concepts";
import type { Pillar } from "./content/types";

export type SimulatorGroup = {
  id: string;
  title: string;
  description: string;
};

/** Named for what a reader will see happen, easiest first. */
export const SIMULATOR_GROUPS = [
  {
    id: "single-qubit-fundamentals",
    title: "Watch one qubit move",
    description:
      "Four views of a single qubit: an arrow you can rotate, the arrows behind its probabilities, all of those pictures at once, and a qubit you only partly know about.",
  },
  {
    id: "multi-qubit-entanglement",
    title: "Make two qubits affect each other",
    description:
      "Wire qubits together, entangle them, and measure one to see what happens to the other, up to the experiment that proved no ordinary explanation can account for it.",
  },
  {
    id: "dynamics-and-noise",
    title: "Watch a state change over time",
    description:
      "Press play. A qubit being flipped by a control pulse, a qubit losing its information to the environment, and a particle spreading out and tunneling through a wall.",
  },
  {
    id: "atoms-and-orbitals",
    title: "See where an atom's electron is",
    description:
      "An electron in hydrogen has no path, only a probability of being found at each point. Sample it thousands of times and the orbital shapes from the textbook appear, signs and all.",
  },
  {
    id: "algorithms",
    title: "Run an algorithm and watch it work",
    description:
      "The three quantum algorithms people name most (search, factoring, optimization), running step by step, with the numbers computed rather than illustrated.",
  },
  {
    id: "error-correction",
    title: "Break a qubit and fix it",
    description:
      "Put an error on one qubit and the parity checks find it and repair it without reading the encoded information. Put errors on two and the repair goes wrong.",
  },
] as const satisfies readonly SimulatorGroup[];

/**
 * A level is set by the first concept a reader must already hold to make sense
 * of what is on screen, readouts included, not by how the controls look. An
 * unexplained Tr(ρ²) or complex 2×2 matrix is enough to make it `grounded`.
 */
export type SimulatorLevel = "open" | "warmed-up" | "grounded";

export type Simulator = {
  id: SimulatorId;
  name: string;
  /** One sentence: the page's description, the index line and the search result. */
  description: string;
  /** One sentence on what to try. */
  why: string;
  group: (typeof SIMULATOR_GROUPS)[number]["id"];
  pillar: Pillar;
  level: SimulatorLevel;
  /** The lesson that introduces this simulator's ideas, where one does. */
  lesson?: { href: string; title: string };
};

export const SIMULATORS: readonly Simulator[] = [
  {
    id: "bloch-sphere",
    name: "Bloch sphere",
    description:
      "Rotate a single qubit's state on the Bloch sphere in real time. Apply gates, watch the state vector move, and measure it.",
    why: "Tilt a qubit with a gate or a slider, then measure it and watch the arrow snap to a pole. Start here.",
    group: "single-qubit-fundamentals",
    pillar: "quantum-computing",
    level: "open",
    lesson: {
      href: "/lessons/quantum-computing/qubits-and-quantum-states/the-bloch-sphere",
      title: "The Bloch Sphere",
    },
  },
  {
    id: "complex-amplitude-explorer",
    name: "Amplitudes",
    description:
      "Drag a complex amplitude around the plane, add two of them tip to tail, and turn their phases to see which turns change a probability.",
    why: "Turn an amplitude's arrow and find out which turns change a probability.",
    group: "single-qubit-fundamentals",
    pillar: "quantum-mechanics",
    level: "open",
    lesson: {
      href: "/lessons/quantum-computing/qubits-and-quantum-states/complex-numbers-for-quantum-mechanics",
      title: "Complex Numbers for Quantum Mechanics",
    },
  },
  {
    id: "compare-states-explorer",
    name: "Three views",
    description:
      "Drag one qubit state on the sphere, on two amplitude dials or on two probability bars, and see what the other pictures do.",
    why: "Turn the phase of one amplitude and see which of the three pictures change.",
    group: "single-qubit-fundamentals",
    pillar: "quantum-computing",
    level: "warmed-up",
    lesson: {
      href: "/lessons/quantum-computing/qubits-and-quantum-states/the-bloch-sphere",
      title: "The Bloch Sphere",
    },
  },
  {
    id: "density-matrix-explorer",
    name: "Mixed states",
    description:
      "Choose two pure states and how often each is prepared, then read the density matrix, eigenvalues and purity of the mixture.",
    why: "Drag two states and their weights and see which density matrix you get.",
    group: "single-qubit-fundamentals",
    pillar: "quantum-computing",
    level: "grounded",
    lesson: {
      href: "/lessons/quantum-computing/entanglement-and-measurement/pure-states-and-mixed-states",
      title: "Pure States and Mixed States",
    },
  },
  {
    id: "two-qubit-explorer",
    name: "Two-qubit states",
    description: "Set each qubit’s chance of reading 1, apply gates and CNOT, and measure one qubit at a time.",
    why: "Measure one qubit of a pair and see what the other’s chances become. Start from a product state or a Bell pair.",
    group: "multi-qubit-entanglement",
    pillar: "quantum-computing",
    level: "warmed-up",
    lesson: {
      href: "/lessons/quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement",
      title: "Bell States and Entanglement",
    },
  },
  {
    id: "circuit-builder",
    name: "Circuit builder",
    description: "Put gates on 2 or 3 wires, step through your circuit and read every amplitude of the state after each gate.",
    why: "Put gates on the wires, then run them one at a time and watch the amplitudes on the dials underneath.",
    group: "multi-qubit-entanglement",
    pillar: "quantum-software",
    level: "warmed-up",
    lesson: {
      href: "/lessons/quantum-computing/quantum-gates-and-circuits/building-quantum-circuits",
      title: "Building Quantum Circuits",
    },
  },
  {
    id: "chsh-bell-test",
    name: "Bell test",
    description:
      "Turn the two analyzer settings on each side, send entangled pairs, and compare the counted S with the classical limit of 2.",
    why: "Turn the analyzers, send entangled pairs, and find out whether S can get past the classical limit of 2.",
    group: "multi-qubit-entanglement",
    pillar: "quantum-computing",
    level: "grounded",
    lesson: {
      href: "/lessons/quantum-computing/entanglement-and-measurement/the-chsh-inequality",
      title: "The CHSH Inequality",
    },
  },
  {
    id: "rabi-explorer",
    name: "Rabi oscillations",
    description:
      "Set the length, strength and detuning of a drive pulse on a qubit, and follow the chance of reading 1 and the arrow on the Bloch sphere.",
    why: "Drag the pulse length along the time axis, then mistune the drive and compare what the same pulse does.",
    group: "dynamics-and-noise",
    pillar: "quantum-hardware",
    level: "warmed-up",
    lesson: {
      href: "/lessons/quantum-hardware/control-and-readout/calibration",
      title: "Calibration",
    },
  },
  {
    id: "noise-explorer",
    name: "Decoherence",
    description:
      "Apply a bit flip, phase flip, depolarizing or amplitude damping channel to one qubit step by step, and follow its path in the Bloch ball and its purity.",
    why: "Apply noise step by step and see where each kind takes a qubit.",
    group: "dynamics-and-noise",
    pillar: "quantum-hardware",
    level: "grounded",
    lesson: {
      href: "/lessons/quantum-hardware/noise-decoherence-and-scaling/sources-of-noise",
      title: "Sources of Noise",
    },
  },
  {
    id: "wavefunction-explorer",
    name: "Wavefunction",
    description:
      "A one-dimensional wave packet solved in your browser: spreading, tunneling through a barrier, a well and an oscillator, by the split-operator method.",
    why: "Watch a wave packet disperse, an eigenstate sit frozen, and a particle tunnel through a barrier it classically couldn't cross.",
    group: "dynamics-and-noise",
    pillar: "quantum-mechanics",
    level: "grounded",
    lesson: {
      href: "/lessons/quantum-mechanics/wave-mechanics/the-schrodinger-equation-in-position-space",
      title: "The Schrödinger Equation in Position Space",
    },
  },
  {
    id: "hydrogen-orbital-explorer",
    name: "Hydrogen orbitals",
    description:
      "Electron positions sampled from the probability density of each hydrogen orbital up to n = 3, discs where ψ is positive and rings where it is negative, with the radial probability, nodes and energy.",
    why: "Turn an orbital with your finger or mouse, then choose 2s and drag r to its node.",
    group: "atoms-and-orbitals",
    pillar: "quantum-mechanics",
    level: "grounded",
    lesson: {
      href: "/lessons/quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers",
      title: "Orbitals & Quantum Numbers",
    },
  },
  {
    id: "grover-explorer",
    name: "Grover search",
    description: "Mark one item and run Grover's algorithm in half steps: the oracle flips a sign, then diffusion reflects every amplitude about the average.",
    why: "Pick an item in a list, then flip and reflect one round at a time. How many rounds would you run before you measure?",
    group: "algorithms",
    pillar: "quantum-computing",
    level: "warmed-up",
    lesson: {
      href: "/lessons/quantum-computing/quantum-algorithms-i/grovers-algorithm-amplitude-amplification",
      title: "Grover's Algorithm: Amplitude Amplification",
    },
  },
  {
    id: "period-finding-explorer",
    name: "Period finding",
    description:
      "Measure the counting register in Shor's period finding and turn the number you read into a guess for the period, using continued fractions.",
    why: "Measure the counting register, then work from the number you read back to the period.",
    group: "algorithms",
    pillar: "quantum-computing",
    level: "grounded",
    lesson: {
      href: "/lessons/quantum-computing/quantum-algorithms-ii/the-quantum-period-finding-circuit",
      title: "The Quantum Period-Finding Circuit",
    },
  },
  {
    id: "qaoa-explorer",
    name: "Max-Cut",
    description:
      "Set the two angles of one QAOA layer on a small graph and watch which splits of its vertices become likely.",
    why: "Drag a point across the map of cost and mixer angles and watch which splits of the graph become likely.",
    group: "algorithms",
    pillar: "quantum-computing",
    level: "grounded",
    lesson: {
      href: "/lessons/quantum-computing/quantum-algorithms-ii/qaoa-a-worked-max-cut-example",
      title: "QAOA: A Worked Max-Cut Example",
    },
  },
  {
    id: "syndrome-explorer",
    name: "Error syndromes",
    description:
      "Put bit-flip or phase-flip errors on a three-qubit code by clicking its qubits, and see what its two parity checks and the decoder make of them.",
    why: "Put errors on the qubits and see whether the decoder can undo them.",
    group: "error-correction",
    pillar: "quantum-computing",
    level: "grounded",
    lesson: {
      href: "/lessons/quantum-computing/error-correction-and-fault-tolerance/the-three-qubit-bit-flip-code",
      title: "The Three-Qubit Bit-Flip Code",
    },
  },
];

export function getSimulator(id: string): Simulator | undefined {
  return SIMULATORS.find((simulator) => simulator.id === id);
}
