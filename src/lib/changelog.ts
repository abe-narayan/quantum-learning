/**
 * What was added to the site, newest first, and what was corrected after launch. /changes,
 * /feed.xml and the "new lessons" email all read this list.
 *
 * Add an entry at the top when you add a lesson or a simulator, or correct a
 * statement a reader may have learned. "addition" is anything else added to what
 * is there. The "new lessons" email takes only the entries of kind "new lesson".
 * Dates are the day of the commit.
 * Server only: it is too big for the client bundle.
 */
export type ChangeKind = "new lesson" | "new simulator" | "addition" | "correction";

export type Change = {
  /** YYYY-MM-DD */
  date: string;
  kind: ChangeKind;
  title: string;
  /** Path on this site. */
  url: string;
  summary: string;
  /** Slugs of the lessons a correction touched. */
  lessons?: readonly string[];
};

export const CHANGELOG: readonly Change[] = [
  {
    date: "2027-01-02",
    kind: "new lesson",
    title: "New course: How Quantum Physics Began",
    url: "/courses/how-quantum-physics-began",
    summary:
      "Six lessons with school algebra: blackbody radiation and the photoelectric effect, Compton scattering, the Bohr model, matter waves, the uncertainty principle and Schrödinger’s cat.",
  },
  {
    date: "2027-01-02",
    kind: "correction",
    title: "Corrected statements",
    url: "/lessons",
    summary:
      "Sentences found to be wrong, or to claim too much, were rewritten in lessons, problems and the glossary.",
  },
  {
    date: "2027-01-02",
    kind: "correction",
    title: "The answer checker reads “No, …” and pi/4",
    url: "/problems",
    summary:
      "A “No,” that only answers the question is no longer taken to deny the rest of a written answer. Number fields accept fractions, square roots and multiples of π, such as pi/4.",
  },
  {
    date: "2027-01-02",
    kind: "addition",
    title: "Problems that stand on their own",
    url: "/problems",
    summary:
      "Some problems leaned on a lesson’s text or picture. They now state what they need, some with a figure of their own.",
  },
  {
    date: "2027-01-02",
    kind: "addition",
    title: "More worked examples",
    url: "/lessons/quantum-mechanics/wave-mechanics/the-infinite-square-well",
    summary:
      "⟨x²⟩ and Δx for a particle in a box and for the harmonic oscillator, and ⟨r⟩, ⟨1/r⟩ and ⟨1/r²⟩ for hydrogen.",
  },
  {
    date: "2027-01-02",
    kind: "addition",
    title: "Five new photographs",
    url: "/credits",
    summary:
      "In five lessons: a 24-qubit chip, electron waves inside a ring of atoms, the surface of graphite, two lines in a candle flame and spectral lines split by a magnetic field.",
  },
  {
    date: "2026-12-06",
    kind: "new simulator",
    title: "Hydrogen orbitals simulator",
    url: "/simulators/hydrogen-orbital-explorer",
    summary: "Electron positions sampled from each orbital up to n\u00a0=\u00a03, with the radial probability.",
  },
  {
    date: "2026-08-25",
    kind: "new lesson",
    title: "New course: Quantum Shannon Theory",
    url: "/courses/quantum-shannon-theory",
    summary: "Generalized measurement, entropy and channel capacities.",
  },
  {
    date: "2026-08-25",
    kind: "new lesson",
    title: "New course: Algorithmic Frontiers",
    url: "/courses/algorithmic-frontiers",
    summary: "Block encodings, signal processing and the singular value transformation.",
  },
  {
    date: "2026-08-25",
    kind: "new lesson",
    title: "New course: Fault Tolerance Frontiers",
    url: "/courses/fault-tolerance-frontiers",
    summary: "Surface codes, decoding, magic states and resource estimates.",
  },
  {
    date: "2026-08-25",
    kind: "new lesson",
    title: "New course: Quantum Complexity Theory",
    url: "/courses/quantum-complexity-theory",
    summary: "BQP, QMA, the local Hamiltonian problem and lower bounds.",
  },
  {
    date: "2026-08-25",
    kind: "new lesson",
    title: "New course: Simulation & Compilation Frontiers",
    url: "/courses/simulation-and-compilation-frontiers",
    summary: "Molecules, tensor networks and compiling for fault tolerance.",
  },
  {
    date: "2026-08-25",
    kind: "new lesson",
    title: "New course: Research Methods and Synthesis",
    url: "/courses/research-methods-and-synthesis",
    summary: "How to read, check and reproduce research results.",
  },
  {
    date: "2026-08-24",
    kind: "new simulator",
    title: "Bell test simulator",
    url: "/simulators/chsh-bell-test",
    summary: "Set the analyzers, send entangled pairs and count S.",
  },
  {
    date: "2026-08-24",
    kind: "new simulator",
    title: "Three views simulator",
    url: "/simulators/compare-states-explorer",
    summary: "One qubit state on the sphere, on amplitude dials and on probability bars.",
  },
  {
    date: "2026-08-24",
    kind: "new lesson",
    title: "New course: Hilbert Space & Spectral Theory",
    url: "/courses/hilbert-space-and-spectral-theory",
    summary: "Self-adjoint operators, continuous spectra and Green's functions.",
  },
  {
    date: "2026-08-24",
    kind: "new lesson",
    title: "New course: Symmetry, Scattering & Semiclassical Methods",
    url: "/courses/symmetry-scattering-and-semiclassical-methods",
    summary: "Selection rules, scattering, Berry phase and coherent states.",
  },
  {
    date: "2026-08-24",
    kind: "new lesson",
    title: "New course: Rigorous Quantum Information Theory",
    url: "/courses/quantum-information-theory",
    summary: "Distance measures, channels and stabilizer codes.",
  },
  {
    date: "2026-08-24",
    kind: "new lesson",
    title: "New course: Quantum Algorithms, Complexity & Simulation at Scale",
    url: "/courses/advanced-algorithms-and-complexity",
    summary: "Query complexity, simulation, quantum walks and barren plateaus.",
  },
  {
    date: "2026-08-24",
    kind: "new lesson",
    title: "Universal Quantum Computation",
    url: "/lessons/quantum-computing/quantum-gates-and-circuits/universal-quantum-computation",
    summary: "A new lesson in Quantum Gates & Circuits.",
  },
  {
    date: "2026-08-24",
    kind: "new lesson",
    title: "Quantum Error Mitigation",
    url: "/lessons/quantum-software/compilation-and-hybrid-algorithms/quantum-error-mitigation",
    summary: "A new lesson in Compilation & Hybrid Algorithms.",
  },
  {
    date: "2026-08-23",
    kind: "new simulator",
    title: "Circuit builder simulator",
    url: "/simulators/circuit-builder",
    summary: "Put gates on wires and read the state after each one.",
  },
  {
    date: "2026-08-23",
    kind: "new simulator",
    title: "Grover search simulator",
    url: "/simulators/grover-explorer",
    summary: "Run Grover's algorithm in half steps.",
  },
  {
    date: "2026-08-23",
    kind: "new simulator",
    title: "Period finding simulator",
    url: "/simulators/period-finding-explorer",
    summary: "Measure the counting register and work back to the period.",
  },
  {
    date: "2026-08-23",
    kind: "new simulator",
    title: "Max-Cut simulator",
    url: "/simulators/qaoa-explorer",
    summary: "One QAOA layer on a small graph.",
  },
  {
    date: "2026-08-23",
    kind: "new simulator",
    title: "Rabi oscillations simulator",
    url: "/simulators/rabi-explorer",
    summary: "A drive pulse on one qubit, with length, strength and detuning.",
  },
  {
    date: "2026-08-23",
    kind: "new simulator",
    title: "Decoherence simulator",
    url: "/simulators/noise-explorer",
    summary: "Apply noise to a qubit step by step.",
  },
  {
    date: "2026-08-23",
    kind: "new simulator",
    title: "Error syndromes simulator",
    url: "/simulators/syndrome-explorer",
    summary: "Errors on a three-qubit code and its two parity checks.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Angular Momentum & Spin",
    url: "/courses/angular-momentum-and-spin",
    summary: "Angular momentum operators, spin and the Stern-Gerlach experiment.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: The Hydrogen Atom",
    url: "/courses/the-hydrogen-atom",
    summary: "Central potentials, the radial equation and orbitals.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Approximation Methods",
    url: "/courses/approximation-methods",
    summary: "Perturbation theory, the variational method and WKB.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Identical Particles & Many-Body Systems",
    url: "/courses/identical-particles",
    summary: "Bosons, fermions and the exclusion principle.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Advanced Topics in Quantum Mechanics",
    url: "/courses/advanced-quantum-mechanics",
    summary: "Open systems, decoherence and path integrals.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Quantum Algorithms I: Foundations",
    url: "/courses/quantum-algorithms-i",
    summary: "Deutsch-Jozsa, Simon, Fourier transform, phase estimation and Grover.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Quantum Algorithms II: Advanced",
    url: "/courses/quantum-algorithms-ii",
    summary: "Period finding, Shor's algorithm and variational algorithms.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Quantum Error Correction & Fault Tolerance",
    url: "/courses/error-correction-and-fault-tolerance",
    summary: "Syndromes, stabilizers, surface codes and thresholds.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Physical Qubit Platforms",
    url: "/courses/physical-qubit-platforms",
    summary: "Superconducting circuits, ions, photons, atoms and spins.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Control & Readout",
    url: "/courses/control-and-readout",
    summary: "Control pulses, cryogenics, readout and calibration.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Noise, Decoherence & Scaling",
    url: "/courses/noise-decoherence-and-scaling",
    summary: "Noise sources, T1 and T2, crosstalk and scaling.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Programming Quantum Computers",
    url: "/courses/programming-quantum-computers",
    summary: "Software kits, circuits as code and real hardware.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Simulating Quantum Systems",
    url: "/courses/simulating-quantum-systems",
    summary: "State vectors, tensor networks and noise simulation.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "New course: Compilation & Hybrid Algorithms",
    url: "/courses/compilation-and-hybrid-algorithms",
    summary: "Gate decomposition, transpiling and hybrid loops.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "BB84 Quantum Key Distribution",
    url: "/lessons/quantum-computing/quantum-gates-and-circuits/bb84-quantum-key-distribution",
    summary: "A new lesson in Quantum Gates & Circuits.",
  },
  {
    date: "2026-08-23",
    kind: "new lesson",
    title: "Superdense Coding",
    url: "/lessons/quantum-computing/quantum-gates-and-circuits/superdense-coding",
    summary: "A new lesson in Quantum Gates & Circuits.",
  },
  {
    date: "2026-08-22",
    kind: "new simulator",
    title: "Bloch sphere simulator",
    url: "/simulators/bloch-sphere",
    summary: "Rotate one qubit, apply gates and measure.",
  },
  {
    date: "2026-08-22",
    kind: "new simulator",
    title: "Amplitudes simulator",
    url: "/simulators/complex-amplitude-explorer",
    summary: "Add two complex amplitudes and turn their phases.",
  },
  {
    date: "2026-08-22",
    kind: "new simulator",
    title: "Wavefunction simulator",
    url: "/simulators/wavefunction-explorer",
    summary: "A one-dimensional wavefunction evolving in your browser.",
  },
  {
    date: "2026-08-22",
    kind: "new simulator",
    title: "Mixed states simulator",
    url: "/simulators/density-matrix-explorer",
    summary: "Mix two pure states and read the density matrix.",
  },
  {
    date: "2026-08-22",
    kind: "new simulator",
    title: "Two-qubit states simulator",
    url: "/simulators/two-qubit-explorer",
    summary: "Gates and measurement on a pair of qubits.",
  },
  {
    date: "2026-08-22",
    kind: "new lesson",
    title: "New course: Mathematical Foundations for Quantum Mechanics",
    url: "/courses/mathematical-foundations",
    summary: "Complex numbers, linear algebra and probability for quantum mechanics.",
  },
  {
    date: "2026-08-22",
    kind: "new lesson",
    title: "New course: From Classical to Quantum",
    url: "/courses/classical-to-quantum",
    summary: "States, observables, measurement and time evolution.",
  },
  {
    date: "2026-08-22",
    kind: "new lesson",
    title: "New course: Wave Mechanics",
    url: "/courses/wave-mechanics",
    summary: "The wavefunction, the Fourier transform and the solvable one-dimensional systems.",
  },
  {
    date: "2026-08-22",
    kind: "new lesson",
    title: "New course: Operators, Observables & Measurement",
    url: "/courses/operators-observables-measurement",
    summary: "Spectral decomposition, degeneracy and compatible observables.",
  },
  {
    date: "2026-08-22",
    kind: "new lesson",
    title: "New course: One-Dimensional Quantum Systems",
    url: "/courses/one-dimensional-systems",
    summary: "The finite square well, step potentials and resonant transmission.",
  },
  {
    date: "2026-08-22",
    kind: "new lesson",
    title: "New course: Qubits & Quantum States",
    url: "/courses/qubits-and-quantum-states",
    summary: "Qubits, the Bloch sphere, gates and measurement.",
  },
  {
    date: "2026-08-22",
    kind: "new lesson",
    title: "New course: Quantum Gates & Circuits",
    url: "/courses/quantum-gates-and-circuits",
    summary: "Circuits, entanglement and teleportation.",
  },
  {
    date: "2026-08-22",
    kind: "new lesson",
    title: "New course: Entanglement, Mixed States & Bell Tests",
    url: "/courses/entanglement-and-measurement",
    summary: "Density matrices and Bell tests.",
  },
];
