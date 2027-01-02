import type { Pillar } from "./types";

/**
 * The id of a simulator, each with its own page at `/simulators/<id>`. The
 * registry in `../simulators.ts` lists what every one of them is.
 */
export type SimulatorId =
  | "bloch-sphere"
  | "compare-states-explorer"
  | "hydrogen-orbital-explorer"
  | "two-qubit-explorer"
  | "complex-amplitude-explorer"
  | "density-matrix-explorer"
  | "circuit-builder"
  | "grover-explorer"
  | "wavefunction-explorer"
  | "rabi-explorer"
  | "noise-explorer"
  | "syndrome-explorer"
  | "period-finding-explorer"
  | "qaoa-explorer"
  | "chsh-bell-test";

export type ConceptNode = {
  id: string;
  title: string;
  /** 1-2 sentence definition, written for this map. */
  definition: string;
  pillar: Pillar;
  /** Real lesson slugs (verified against src/content/lessons/**\/*.mdx), 1-3 entries. */
  lessonSlugs: string[];
  /** A real simulator id from /simulators, if one directly covers this concept. */
  simulatorId?: SimulatorId;
  /** ids of other ConceptNodes this concept depends on. */
  prerequisiteIds: string[];
};

/**
 * The load-bearing concepts of the curriculum: 59 of them, spanning all six
 * pillars (it began as ~25 across the first four and grew with the Mastery
 * and Apex courses). Every `lessonSlugs` entry was cross-checked against the
 * real file paths under `src/content/lessons/` (and matches the slug format
 * `getAllLessonsMeta()` derives from them: the path relative to that root,
 * minus `.mdx`).
 *
 * Every one of them is also a `/glossary` entry: `GLOSSARY_TERMS` merges this
 * array with the terms authored in `glossary.ts`, which reads this file and
 * must never edit it. The merged total is derived there, never typed here.
 */
export const CONCEPT_NODES: ConceptNode[] = [
  // ---------------------------------------------------------------------
  // Quantum Mechanics
  // ---------------------------------------------------------------------
  {
    id: "superposition",
    title: "Superposition",
    definition:
      "A quantum system's state can be a weighted combination of basis states, written with complex amplitudes rather than classical probabilities. That is what lets contributions cancel as well as add, and most of quantum theory builds on it. For example, measuring $(|0\\rangle + |1\\rangle)/\\sqrt{2}$ gives 0 half the time and 1 half the time. It is still not the same as a qubit already set to 0 or 1 that you have not looked at. Apply a Hadamard gate (a standard one-qubit operation) before measuring: this state then gives 0 every time, while the unseen 0 or 1 still gives half and half.",
    pillar: "quantum-mechanics",
    lessonSlugs: [
      "quantum-computing/qubits-and-quantum-states/what-is-a-qubit",
      "quantum-mechanics/classical-to-quantum/superposition-interference-and-phase",
    ],
    prerequisiteIds: [],
  },
  {
    id: "measurement",
    title: "Measurement",
    definition:
      "Measurement returns exactly one outcome from a state that held several, with probability given by the squared magnitude of that outcome's amplitude (the Born rule). An ideal projective measurement also leaves the system in the state matching what was seen, so an immediate repeat returns the same answer.",
    pillar: "quantum-mechanics",
    lessonSlugs: [
      "quantum-computing/qubits-and-quantum-states/measurement-and-probability",
      "quantum-mechanics/operators-observables-measurement/the-measurement-postulate-generalized",
    ],
    prerequisiteIds: ["superposition"],
  },
  {
    id: "phase-interference",
    title: "Phase & Interference",
    definition:
      "A complex amplitude has a size and an angle, called its phase, so contributions to the same outcome can reinforce or cancel before the Born rule squares them, leaving that outcome more or less likely than either contribution alone. It is the mechanism nearly every quantum algorithm exploits for advantage.",
    pillar: "quantum-mechanics",
    lessonSlugs: [
      "quantum-mechanics/classical-to-quantum/why-complex-amplitudes",
      "quantum-computing/quantum-gates-and-circuits/interference-in-quantum-circuits",
    ],
    prerequisiteIds: ["superposition"],
  },
  {
    id: "hamiltonians-time-evolution",
    title: "Hamiltonians & Time Evolution",
    definition:
      "The Hamiltonian is the operator standing for a system's total energy, and it is also what pushes the system forward in time: when $\\hat H$ does not change with time the Schrödinger equation turns it into the unitary $U(t) = e^{-i\\hat H t/\\hbar}$, which carries the state from one moment to the next. Writing down $\\hat H$ is therefore the whole act of specifying a quantum system.",
    pillar: "quantum-mechanics",
    lessonSlugs: ["quantum-mechanics/classical-to-quantum/time-evolution-and-the-schrodinger-equation"],
    prerequisiteIds: ["superposition"],
  },
  {
    id: "angular-momentum-spin",
    title: "Angular Momentum & Spin",
    definition:
      "Angular momentum comes in discrete steps in quantum mechanics: for a quantum number $j$, $J^2$ equals $j(j+1)\\hbar^2$ and the component along any one axis runs from $-j\\hbar$ to $j\\hbar$ in steps of $\\hbar$. Orbital angular momentum, from motion through space, allows only whole-number values of $j$. Spin is an intrinsic angular momentum with no classical analogue, and its $j$ can also be a half-integer; spin-$1/2$ systems are the physical basis for many real qubit implementations.",
    pillar: "quantum-mechanics",
    lessonSlugs: ["quantum-mechanics/angular-momentum-and-spin/spin-one-half-systems"],
    prerequisiteIds: ["measurement"],
  },
  {
    id: "wave-mechanics",
    title: "Wave Mechanics",
    definition:
      "Quantum mechanics for a particle that can be anywhere along a line or in space. Its state is a wavefunction $\\psi(x)$, one complex number at every position. $|\\psi(x)|^2$ says how likely the particle is to be found near $x$, and the Schrödinger equation says how $\\psi$ changes with time. An electron trapped in a box is a standard example.",
    pillar: "quantum-mechanics",
    lessonSlugs: ["quantum-mechanics/wave-mechanics/what-is-a-wavefunction"],
    simulatorId: "wavefunction-explorer",
    prerequisiteIds: ["hamiltonians-time-evolution"],
  },
  {
    id: "hydrogen-atom",
    title: "The Hydrogen Atom",
    definition:
      "The simplest atom: one electron bound to one proton by their electric attraction. Solving the Schrödinger equation for it gives the allowed energies, $E_n = -13.6\\text{ eV}/n^2$, and the orbitals, and shows where atomic quantum numbers come from.",
    pillar: "quantum-mechanics",
    lessonSlugs: [
      "quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model",
      "quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels",
      "quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers",
    ],
    simulatorId: "hydrogen-orbital-explorer",
    prerequisiteIds: ["angular-momentum-spin", "wave-mechanics"],
  },

  // ---------------------------------------------------------------------
  // Quantum Computing
  // ---------------------------------------------------------------------
  {
    id: "qubit",
    title: "Qubit",
    definition:
      "The quantum unit of information, the counterpart of a classical bit. A bit holds 0 or 1; a qubit holds a weighted combination of both, $\\alpha|0\\rangle + \\beta|1\\rangle$, and measurement is what forces one of the two. Those weights are complex numbers, so they can cancel as well as add, which is where a quantum algorithm's advantage comes from.",
    pillar: "quantum-computing",
    lessonSlugs: ["quantum-computing/qubits-and-quantum-states/what-is-a-qubit"],
    simulatorId: "bloch-sphere",
    prerequisiteIds: [],
  },
  {
    id: "quantum-gates",
    title: "Quantum Gates",
    definition:
      "The operations a quantum circuit is built out of: each one takes the state of one or a few qubits and turns it into another, the way a classical logic gate turns bits into bits. Every quantum gate is a unitary, meaning it is reversible and leaves total probability at 1, which is the hard constraint that classical gates like AND do not have to obey.",
    pillar: "quantum-computing",
    lessonSlugs: ["quantum-computing/qubits-and-quantum-states/quantum-gates"],
    simulatorId: "bloch-sphere",
    prerequisiteIds: ["qubit"],
  },
  {
    id: "entanglement",
    title: "Entanglement",
    definition:
      "What two or more qubits have when their joint state cannot be built by preparing each qubit separately and, at most, agreeing over a classical channel on which states to prepare. In a pure entangled pair neither qubit has a pure state of its own, and the two can show correlations too strong for any account in which each already held a definite value. Measuring one half sends the other nothing a distant experimenter could detect: the correlation appears only once the two sets of results are brought together and compared. Bell's theorem turns the gap between these correlations and any such account into something an experiment can settle, and entanglement is the resource teleportation spends and error correction is built from. A mixed state is entangled when it is not separable, meaning it is not a probabilistic mixture of product states, and some entangled mixed states violate no Bell inequality.",
    pillar: "quantum-computing",
    lessonSlugs: ["quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement"],
    simulatorId: "two-qubit-explorer",
    prerequisiteIds: ["qubit", "measurement"],
  },
  {
    id: "bell-states",
    title: "Bell States",
    definition:
      "Four maximally entangled two-qubit states that together form a basis, the simplest being $(|00\\rangle+|11\\rangle)/\\sqrt{2}$. In each of the four, neither qubit has a definite value on its own, yet the two 0/1 results are perfectly linked: always matching in two of them, always opposite in the other two. Testing their correlations against the CHSH inequality is the clearest experimental evidence that no local hidden-variable account describes nature.",
    pillar: "quantum-computing",
    lessonSlugs: [
      "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement",
      "quantum-computing/entanglement-and-measurement/bells-theorem-and-local-hidden-variables",
      "quantum-computing/entanglement-and-measurement/the-chsh-inequality",
    ],
    simulatorId: "chsh-bell-test",
    prerequisiteIds: ["entanglement"],
  },
  {
    id: "density-matrices",
    title: "Density Matrices",
    definition:
      "The general way to write a quantum state: a matrix $\\rho$ rather than a vector, with $\\rho = |\\psi\\rangle\\langle\\psi|$ reproducing an ordinary state vector and weighted sums of such terms covering everything a vector cannot. Two situations force it: a statistical mixture of possible preparations, and one half of an entangled pair considered on its own.",
    pillar: "quantum-computing",
    lessonSlugs: ["quantum-computing/entanglement-and-measurement/from-state-vectors-to-density-matrices"],
    simulatorId: "density-matrix-explorer",
    prerequisiteIds: ["entanglement"],
  },
  {
    id: "quantum-circuits",
    title: "Quantum Circuits",
    definition:
      "One line per qubit, read left to right as time, gates as boxes where they act. The picture is the program, in every quantum framework.",
    pillar: "quantum-computing",
    lessonSlugs: ["quantum-computing/quantum-gates-and-circuits/quantum-circuit-notation"],
    simulatorId: "circuit-builder",
    prerequisiteIds: ["quantum-gates", "entanglement"],
  },
  {
    id: "quantum-fourier-transform",
    title: "Quantum Fourier Transform",
    definition:
      "A quantum circuit that maps computational-basis states to a Fourier-transformed superposition using exponentially fewer gates than the classical FFT needs operations. Its output is a quantum state whose amplitudes cannot be read out wholesale, so it is not a faster way to obtain an explicit transformed array; what it is, is the engine behind phase estimation and Shor's algorithm.",
    pillar: "quantum-computing",
    lessonSlugs: [
      "quantum-computing/quantum-algorithms-i/the-quantum-fourier-transform",
      "quantum-computing/quantum-algorithms-i/quantum-phase-estimation",
    ],
    prerequisiteIds: ["quantum-circuits", "phase-interference"],
  },
  {
    id: "grovers-algorithm",
    title: "Grover's Algorithm",
    definition:
      "A quantum search algorithm that finds a marked item among $N$ unsorted possibilities in roughly $\\sqrt{N}$ steps, where checking them one at a time averages $N/2$. Each step calls an oracle that recognizes the marked item, then reflects the state so that item's share of the amplitude grows; that is amplitude amplification, and the gain it buys is quadratic rather than exponential.",
    pillar: "quantum-computing",
    lessonSlugs: ["quantum-computing/quantum-algorithms-i/grovers-algorithm-oracle-and-diffusion"],
    simulatorId: "grover-explorer",
    prerequisiteIds: ["quantum-circuits", "phase-interference"],
  },
  {
    id: "shors-algorithm",
    title: "Shor's Algorithm",
    definition:
      "Reduces integer factoring to finding the period of a modular exponentiation function, then finds that period superpolynomially faster than any known classical algorithm using the quantum Fourier transform.",
    pillar: "quantum-computing",
    lessonSlugs: [
      "quantum-computing/quantum-algorithms-ii/shors-algorithm-factoring-via-period-finding",
      "quantum-computing/quantum-algorithms-ii/the-quantum-period-finding-circuit",
    ],
    simulatorId: "period-finding-explorer",
    prerequisiteIds: ["quantum-fourier-transform"],
  },
  {
    id: "qaoa",
    title: "QAOA",
    definition:
      "The Quantum Approximate Optimization Algorithm looks for good, not always best, answers to problems such as Max-Cut: split a network's nodes into two groups so that as many links as possible run between the groups. Its circuit alternates two steps, one that gives each candidate answer a phase set by its score (the cost step) and one that mixes the candidates together (the mixer), and an ordinary computer tunes the angles.",
    pillar: "quantum-computing",
    lessonSlugs: ["quantum-computing/quantum-algorithms-ii/qaoa-and-combinatorial-optimization"],
    simulatorId: "qaoa-explorer",
    // The cost and mixer layers *are* e^(-iγC) and e^(-iβB): a reader who has
    // not met a Hamiltonian generating time evolution cannot read the ansatz,
    // so the edge is a real dependency and not just course ordering.
    prerequisiteIds: ["quantum-circuits", "hamiltonians-time-evolution"],
  },
  {
    id: "quantum-error-correction",
    title: "Quantum Error Correction",
    definition:
      "Encodes one or more logical qubits across a larger number of physical qubits so that errors of the kinds the code covers, on few enough of those qubits, can be detected via syndrome measurement and corrected without ever directly measuring (and collapsing) the protected state.",
    pillar: "quantum-computing",
    lessonSlugs: [
      "quantum-computing/error-correction-and-fault-tolerance/the-three-qubit-bit-flip-code",
      "quantum-computing/error-correction-and-fault-tolerance/syndrome-measurement-and-the-recovery-map",
    ],
    simulatorId: "syndrome-explorer",
    prerequisiteIds: ["quantum-circuits", "density-matrices"],
  },

  // ---------------------------------------------------------------------
  // Quantum Hardware
  // ---------------------------------------------------------------------
  {
    id: "superconducting-qubits",
    title: "Superconducting Qubits",
    definition:
      "Qubits encoded in the quantized energy levels of a superconducting circuit built from Josephson junctions, one of the leading platforms for today's quantum processors.",
    pillar: "quantum-hardware",
    lessonSlugs: ["quantum-hardware/physical-qubit-platforms/superconducting-qubits"],
    prerequisiteIds: ["qubit"],
  },
  {
    id: "trapped-ions",
    title: "Trapped Ions",
    definition:
      "Qubits encoded in the internal energy states of individually trapped, laser-cooled ions, offering long coherence times and high-fidelity gates at the cost of slower operation.",
    pillar: "quantum-hardware",
    lessonSlugs: ["quantum-hardware/physical-qubit-platforms/trapped-ions"],
    prerequisiteIds: ["qubit"],
  },
  {
    id: "qubit-control",
    title: "Qubit Control & Readout",
    definition:
      "Turning an abstract gate into a real microwave or laser pulse, which the Rabi model of a driven two-level system describes, and reading the qubit's state back out, for superconducting qubits through the state-dependent frequency of a coupled resonator.",
    pillar: "quantum-hardware",
    lessonSlugs: ["quantum-hardware/control-and-readout/control-electronics", "quantum-hardware/control-and-readout/calibration"],
    simulatorId: "rabi-explorer",
    prerequisiteIds: ["superconducting-qubits"],
  },
  {
    id: "noise-decoherence",
    title: "Noise & Decoherence",
    definition:
      "The unwanted changes a qubit suffers because it is never fully isolated: it loses energy over a time $T_1$ and its phase over a time $T_2$. On the Bloch sphere, dephasing pulls the qubit's arrow in toward the vertical axis and relaxation pulls it toward the $|0\\rangle$ pole. Both are written with Kraus operators, the matrices that describe such a change.",
    pillar: "quantum-hardware",
    lessonSlugs: [
      "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators",
      "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence",
    ],
    simulatorId: "noise-explorer",
    prerequisiteIds: ["density-matrices", "superconducting-qubits"],
  },

  // ---------------------------------------------------------------------
  // Quantum Software
  // ---------------------------------------------------------------------
  {
    id: "quantum-circuit-simulation",
    title: "Quantum Circuit Simulation",
    definition:
      "The most direct way to simulate a quantum circuit classically is to track the full state vector, which costs $16 \\times 2^n$ bytes of memory and becomes intractable somewhere between 30 and 50 qubits. Some circuits, stabilizer circuits among them, can be simulated far beyond that by other methods.",
    pillar: "quantum-software",
    lessonSlugs: ["quantum-software/simulating-quantum-systems/state-vector-simulation"],
    prerequisiteIds: ["quantum-circuits"],
  },
  {
    id: "sdks-programming",
    title: "SDKs & Programming",
    definition:
      "An SDK (software development kit) is a package of ready-made code for writing programs of one kind. Quantum SDKs such as Qiskit, Cirq and PennyLane share one pattern: you build a circuit as data, then run it on a simulator or a real device and read the counts.",
    pillar: "quantum-software",
    lessonSlugs: [
      "quantum-software/programming-quantum-computers/quantum-sdks-overview",
      "quantum-software/programming-quantum-computers/writing-your-first-circuit",
    ],
    prerequisiteIds: ["quantum-circuits", "quantum-circuit-simulation"],
  },

  // ---------------------------------------------------------------------
  // Quantum Mastery
  // ---------------------------------------------------------------------
  {
    id: "self-adjoint-operator",
    title: "Self-Adjoint Operators",
    definition:
      "An operator that equals its own adjoint, domain included: $A = A^{\\dagger}$ demands that the domains of $A$ and $A^{\\dagger}$ match, not merely that $\\langle\\varphi|A\\psi\\rangle = \\langle A\\varphi|\\psi\\rangle$ holds. The distinction is invisible for finite-dimensional matrices but essential on the infinite-dimensional spaces quantum mechanics is set in, since self-adjointness alone guarantees a genuine spectral decomposition and unitary time evolution.",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/hilbert-space-and-spectral-theory/hilbert-spaces-and-self-adjointness"],
    prerequisiteIds: ["wave-mechanics"],
  },
  {
    id: "spectral-theorem-pvm",
    title: "Spectral Theorem (Projection-Valued Measures)",
    definition:
      "Every self-adjoint operator can be written as an integral over its spectrum, $A = \\int \\lambda\\, dE(\\lambda)$, for a unique projection-valued measure $E$. When the spectrum is discrete this reduces to the familiar $A = \\sum_i \\lambda_i P_i$, and the same statement extends Born's rule to cover discrete and continuous spectra at once.",
    pillar: "quantum-mastery",
    lessonSlugs: [
      "quantum-mastery/hilbert-space-and-spectral-theory/the-spectral-theorem-for-unbounded-operators",
    ],
    prerequisiteIds: ["self-adjoint-operator"],
  },
  {
    id: "clebsch-gordan-wigner-eckart",
    title: "Clebsch-Gordan Coefficients & the Wigner-Eckart Theorem",
    definition:
      "Clebsch-Gordan coefficients give the general recipe for coupling two angular momenta $j_1 \\otimes j_2$ into total-$j$ eigenstates; the Wigner-Eckart theorem then shows any spherical tensor operator's matrix elements factor into one of these coefficients (all the dependence on orientation) times a single reduced matrix element, yielding selection rules such as $\\Delta m = q$ from symmetry alone. Adding parity then gives the dipole rule $\\Delta l = \\pm 1$.",
    pillar: "quantum-mastery",
    lessonSlugs: [
      "quantum-mastery/symmetry-scattering-and-semiclassical-methods/clebsch-gordan-coefficients-and-the-wigner-eckart-theorem",
    ],
    prerequisiteIds: ["angular-momentum-spin"],
  },
  {
    id: "adiabatic-theorem-berry-phase",
    title: "Adiabatic Theorem & Berry Phase",
    definition:
      "A quantum system whose Hamiltonian changes slowly enough tracks its instantaneous eigenstate, up to a phase, provided the level it started in stays non-degenerate the whole way: slow means slow compared with the energy gap, so a gap that closes voids the theorem rather than merely weakening it. That phase splits into an ordinary dynamical part and a geometric (Berry) part that depends only on the path traced through parameter space, not on how long the path takes. For a spin-$1/2$ aligned with a field that is carried around a cone, it is exactly minus half the solid angle enclosed.",
    pillar: "quantum-mastery",
    lessonSlugs: [
      "quantum-mastery/symmetry-scattering-and-semiclassical-methods/the-adiabatic-theorem-and-berry-phase",
    ],
    prerequisiteIds: ["qubit", "hamiltonians-time-evolution"],
  },
  {
    id: "schmidt-decomposition",
    title: "Schmidt Decomposition",
    definition:
      "Every bipartite pure state can be written as a single sum $\\sum_k \\sqrt{\\lambda_k}\\,|u_k\\rangle|w_k\\rangle$ over matched orthonormal bases of each subsystem, proved via the singular value decomposition of the state's amplitude matrix. It is the theorem that explains why a pure state's two reduced density matrices always share the same nonzero eigenvalues.",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/quantum-information-theory/schmidt-decomposition-and-purification"],
    prerequisiteIds: ["entanglement", "density-matrices"],
  },
  {
    id: "trace-distance-fidelity",
    title: "Trace Distance & Fidelity",
    definition:
      "The two standard, non-equivalent ways to measure how close two quantum states are: trace distance is exactly twice the largest edge over guessing that any measurement can give when the two states are equally likely (Helstrom's formula), while fidelity measures their overlap via Uhlmann's theorem; the Fuchs–van de Graaf inequalities sandwich one between bounds built from the other.",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/quantum-information-theory/trace-distance-and-fidelity"],
    prerequisiteIds: ["schmidt-decomposition", "density-matrices"],
  },
  {
    id: "lindblad-master-equation",
    title: "Lindblad Master Equation",
    definition:
      "The most general continuous-time differential equation generating valid (completely positive, trace-preserving) Markovian open-system dynamics, $d\\rho/dt = -i[H,\\rho] + \\sum_k \\left(L_k \\rho L_k^{\\dagger} - \\{L_k^{\\dagger} L_k, \\rho\\}/2\\right)$ in units with $\\hbar = 1$. Each $L_k$ stands for one thing the environment can do to the system, and $\\{A,B\\} = AB + BA$. It is the generator underneath discrete noise channels like amplitude damping, and for a single qubit undergoing relaxation and pure dephasing the bound $T_2 \\le 2T_1$ follows directly from it.",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/quantum-information-theory/the-lindblad-master-equation"],
    prerequisiteIds: ["noise-decoherence"],
  },
  {
    id: "css-stabilizer-codes",
    title: "CSS Codes & General Stabilizer Formalism",
    definition:
      "A stabilizer code is a quantum error-correcting code defined by a set of commuting Pauli checks that every valid encoded state passes. A CSS code is one whose checks are each all-$X$ or all-$Z$, built from two classical linear codes, one contained in the other. Either is written $[[n,k,d]]$ for $n$ physical qubits encoding $k$ logical qubits at code distance $d$. This is the machinery behind the Steane $[[7,1,3]]$ code and most large-scale fault-tolerant proposals, including surface codes, extending the 3-qubit bit-flip code's syndrome idea to codes that correct arbitrary single-qubit errors.",
    pillar: "quantum-mastery",
    lessonSlugs: [
      "quantum-mastery/quantum-information-theory/css-codes-and-the-general-stabilizer-formalism",
    ],
    prerequisiteIds: ["quantum-error-correction"],
  },
  {
    id: "bqp-oracle-complexity",
    title: "BQP & Oracle Complexity",
    definition:
      "BQP (bounded-error quantum polynomial time) is the set of yes-or-no problems a quantum computer can answer in a polynomially growing time, and be right at least 2/3 of the time on every input. BPP is the same for a classical computer with random bits, and whether the two are equal is open. The speedups of the Deutsch-Jozsa, Simon's and Grover's algorithms are proved by counting queries to an oracle, a function used as a black box. Those proofs are rigorous but cannot settle the question: there are oracles that separate the two classes and oracles that make them equal (the relativization barrier, first shown by Baker, Gill and Solovay for P and NP).",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/advanced-algorithms-and-complexity/bqp-and-oracle-complexity"],
    prerequisiteIds: ["grovers-algorithm"],
  },
  {
    id: "hamiltonian-simulation-trotterization",
    title: "Hamiltonian Simulation & Trotterization",
    definition:
      "Hamiltonian simulation means using a quantum computer to work out how a system with a known Hamiltonian changes in time. Trotterization does it in many short steps, applying each part of the Hamiltonian in turn: for $H = A+B$ whose pieces do not commute, the time-evolution operator $e^{-iHt}$ (in units with $\\hbar = 1$) is approximated by $n$ steps $e^{-iA\\delta}e^{-iB\\delta}$ of length $\\delta = t/n$. For bounded $A$ and $B$ the total error is provably bounded by $(t^2/2n)\\,\\|[A,B]\\|$, shrinking as the number of Trotter steps grows. Boundedness is load-bearing: for an unbounded pair such as $\\hat p^2/2m$ and $V(\\hat x)$, $\\|[A,B]\\|$ is infinite and the bound says nothing.",
    pillar: "quantum-mastery",
    lessonSlugs: [
      "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization",
    ],
    prerequisiteIds: ["hamiltonians-time-evolution", "quantum-circuits"],
  },
  {
    id: "quantum-walks",
    title: "Quantum Walks",
    definition:
      "A quantum analogue of a random walk. The discrete-time kind uses a coin qubit and a shift whose direction depends on the coin. On a line, with the same Hadamard coin at every site and step, it spreads ballistically ($\\propto t$) rather than diffusively ($\\propto \\sqrt{t}$), because each momentum component moves at its own constant group velocity, which is zero only at isolated momenta and never more than $1/\\sqrt{2}$ sites per step. The continuous-time kind, defined on a graph, has no coin and is exactly Hamiltonian simulation of that graph's adjacency matrix.",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/advanced-algorithms-and-complexity/quantum-walks"],
    prerequisiteIds: ["hamiltonian-simulation-trotterization"],
  },
  {
    id: "barren-plateaus",
    title: "Barren Plateaus",
    definition:
      "For deep, random-like variational circuits, the gradient averaged over random parameter initializations is zero and its variance shrinks exponentially in qubit count (a concentration-of-measure effect). A cost function that measures every qubit at once suffers this even in shallow circuits. Either way the gradient becomes too small to estimate from a practical number of shots, so training a large variational circuit can stall even when nothing else is wrong.",
    pillar: "quantum-mastery",
    lessonSlugs: [
      "quantum-mastery/advanced-algorithms-and-complexity/barren-plateaus-and-variational-trainability",
    ],
    prerequisiteIds: ["qaoa"],
  },
  // -------------------------------------------------------------------
  // Quantum Shannon Theory (quantum-mastery)
  // -------------------------------------------------------------------
  {
    id: "povms-generalized-measurement",
    title: "POVMs & Generalized Measurement",
    definition:
      "What a measurement can do once its outcomes may outnumber the Hilbert space's dimension. Two non-orthogonal pure states can be told apart with no wrong answers, at the cost of sometimes getting no answer (unambiguous discrimination), and for equally likely states no projective measurement does as well. When the aim is the lowest error rate instead, the best measurement (Helstrom's) is projective. Naimark's theorem shows that every POVM is a projective measurement on a larger system that includes an ancilla.",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/quantum-shannon-theory/povms-and-generalized-measurement"],
    prerequisiteIds: ["measurement", "density-matrices", "spectral-theorem-pvm"],
  },
  {
    id: "stinespring-dilation",
    title: "Stinespring Dilation",
    definition:
      "Every completely positive trace-preserving channel arises from a unitary on system-plus-environment followed by discarding the environment, $N(\\rho) = \\mathrm{Tr}_E[U(\\rho \\otimes |0\\rangle\\langle 0|_E)U^{\\dagger}]$; Kraus operators are literally the blocks of that unitary, and Kraus-representation non-uniqueness is exactly the residual freedom to rotate the environment's readout basis.",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/quantum-shannon-theory/stinespring-dilation-and-channel-purification"],
    prerequisiteIds: ["povms-generalized-measurement", "density-matrices", "schmidt-decomposition"],
  },
  {
    id: "data-processing-inequality",
    title: "Data-Processing Inequality",
    definition:
      "Quantum relative entropy can never grow under a physical channel $N$, $S(N(\\rho)\\|N(\\sigma)) \\le S(\\rho\\|\\sigma)$, so mutual information cannot increase when one side alone is processed: $I(A:B') \\le I(A:B)$. It underlies bounds on what a QKD eavesdropper can learn. It says nothing of the kind about LOCC as a whole, since a classical message between the two sides can raise $I(A:B)$.",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/quantum-shannon-theory/the-data-processing-inequality"],
    prerequisiteIds: ["stinespring-dilation", "density-matrices"],
  },
  {
    id: "entanglement-distillation-typical-subspaces",
    title: "Entanglement Distillation & Typical Subspaces",
    definition:
      "A protocol that converts many weakly entangled pairs into fewer near-perfect Bell pairs using only local operations and classical communication (LOCC). Some entangled mixed states cannot be distilled at all. Given $n$ copies of a partially-entangled pure state whose reduced density matrix on one side is $\\rho$, almost all the probability weight concentrates on a typical subspace of dimension $\\approx 2^{nS(\\rho)}$. Alice and Bob reach it by measuring only the type (for qubits, how many are in one basis state), which leaves an exactly maximally entangled state; relabeling that (entanglement concentration) distills $\\approx nS(\\rho)$ Bell pairs for large $n$, giving entanglement entropy an operational, protocol-defined meaning.",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/quantum-shannon-theory/entanglement-distillation-and-typical-subspaces"],
    prerequisiteIds: ["schmidt-decomposition", "entanglement", "data-processing-inequality"],
  },
  {
    id: "quantum-channel-capacity",
    title: "Quantum Channel Capacity (Holevo, HSW & LSD)",
    definition:
      "The highest rate, per use of a noisy channel, at which information can be sent with errors made as rare as you like. There is one capacity for classical bits, the regularized Holevo quantity (HSW theorem), and another for qubits, the regularized coherent information (LSD theorem), where regularized means averaged per use over many uses of the channel at once. The two can differ dramatically, letting a channel carry classical bits reliably long after its quantum capacity, which counts what it can carry without help from classical messages or a second channel, has hit zero.",
    pillar: "quantum-mastery",
    lessonSlugs: ["quantum-mastery/quantum-shannon-theory/capstone-what-can-be-sent-through-noise"],
    prerequisiteIds: [
      "data-processing-inequality",
      "entanglement-distillation-typical-subspaces",
      "stinespring-dilation",
    ],
  },
  // -------------------------------------------------------------------
  // Apex: Algorithmic Frontiers
  // -------------------------------------------------------------------
  {
    id: "block-encoding-lcu",
    title: "Block Encoding & Linear Combination of Unitaries",
    definition:
      "Embeds an arbitrary matrix $A$ (not necessarily unitary, $\\|A\\| \\le 1$) as the top-left ancilla-$|0\\rangle$ sub-block of a larger unitary $U$; for any $A = \\sum_i \\alpha_i U_i$ with $\\alpha_i > 0$, the LCU construction builds one for $A/\\|\\alpha\\|_1$ from a PREPARE–SELECT–PREPARE$^{\\dagger}$ circuit, making it the modern universal input model for quantum linear algebra.",
    pillar: "apex",
    lessonSlugs: ["apex/algorithmic-frontiers/block-encodings-and-linear-combinations-of-unitaries"],
    prerequisiteIds: ["quantum-gates", "quantum-circuits", "hamiltonian-simulation-trotterization"],
  },
  {
    id: "quantum-signal-processing",
    title: "Quantum Signal Processing (QSP)",
    definition:
      "Computes a polynomial of a number $x$ on a quantum computer using only one qubit. Alternating $d$ copies of the fixed rotation $W(x) = e^{i\\,\\mathrm{arccos}(x) X}$, whose angle encodes the signal $x$ (between $-1$ and $1$), with tunable phase gates $e^{i\\varphi Z}$ yields a unitary whose top-left entry is a controllable polynomial $P(x)$ of degree $\\le d$, and a polynomial meeting the degree, parity, and boundedness conditions is achievable by choosing the phases alone when it also satisfies a completeness condition: $|P(x)|^2+(1-x^2)|Q(x)|^2=1$ for a suitable polynomial $Q$.",
    pillar: "apex",
    lessonSlugs: ["apex/algorithmic-frontiers/quantum-signal-processing"],
    prerequisiteIds: ["block-encoding-lcu", "phase-interference"],
  },
  {
    id: "quantum-singular-value-transformation",
    title: "Quantum Singular Value Transformation (QSVT)",
    definition:
      "Generalizes quantum signal processing from a single signal qubit to an entire block-encoded matrix by alternating the block-encoding unitary with projector-controlled phase rotations, applying one chosen polynomial $P$, of definite parity and no larger than 1 in size on $[-1,1]$, simultaneously to every singular value of $A$; now understood to unify Grover's algorithm, Hamiltonian simulation, and linear-systems solving as special cases of one construction.",
    pillar: "apex",
    lessonSlugs: ["apex/algorithmic-frontiers/the-quantum-singular-value-transformation"],
    prerequisiteIds: ["quantum-signal-processing", "block-encoding-lcu", "hamiltonian-simulation-trotterization"],
  },
  {
    id: "amplitude-estimation-qpe-free",
    title: "Amplitude Estimation (QPE-Free)",
    definition:
      "Estimates a Grover-iterate amplitude to precision $\\varepsilon$ with $O(1/\\varepsilon)$ uses of the iterate (the Heisenberg limit), quadratically better than the $O(1/\\varepsilon^2)$ samples classical Monte Carlo needs, using only plain Grover-iterate runs at classically chosen depths and classical post-processing (maximum likelihood, or an iteratively narrowed confidence interval), matching the original phase-estimation-based algorithm's scaling without its wide coherent ancilla register or QFT. The iterative version is proven to do so up to a doubly logarithmic factor; for maximum likelihood the support is a Cramér-Rao argument and simulations.",
    pillar: "apex",
    lessonSlugs: ["apex/algorithmic-frontiers/amplitude-estimation-without-phase-estimation"],
    prerequisiteIds: ["grovers-algorithm", "quantum-fourier-transform"],
  },
  {
    id: "quantum-linear-systems-qsvt",
    title: "Quantum Linear Systems via QSVT",
    definition:
      "Applies QSVT with a polynomial that approximates a rescaled $1/x$ on $[1/\\kappa, 1]$, where the singular values lie ($\\kappa$ is the condition number of $A$), and stays bounded near $x = 0$, where $1/x$ blows up. The result is a quantum state proportional to $A^{-1}|b\\rangle$. This is the modern successor to the Harrow-Hassidim-Lloyd (HHL) algorithm; the speedup is real but conditional on $A$ being well-conditioned, efficiently block-encodable, $|b\\rangle$ being efficiently preparable, and the desired output being a small readout rather than the full solution vector.",
    pillar: "apex",
    lessonSlugs: ["apex/algorithmic-frontiers/applications-eigenvalues-and-linear-systems"],
    prerequisiteIds: ["quantum-singular-value-transformation"],
  },
  // -------------------------------------------------------------------
  // Apex: Fault Tolerance Frontiers
  // -------------------------------------------------------------------
  {
    id: "surface-code-lattice",
    title: "Surface Codes (Explicit Lattice Construction)",
    definition:
      "A topological stabilizer code built by placing physical qubits on a 2D lattice with local vertex (Z-type) and face (X-type) stabilizers, so every check touches only a few physically-adjacent qubits; a distance-$d$ patch encodes one logical qubit whose $\\bar X$ and $\\bar Z$ operators are Pauli strings running between opposite lattice boundaries, with code distance equal to the shortest such string.",
    pillar: "apex",
    lessonSlugs: [
      "apex/fault-tolerance-frontiers/surface-codes-in-depth",
      "apex/fault-tolerance-frontiers/capstone-resource-estimation-for-a-real-algorithm",
    ],
    prerequisiteIds: ["css-stabilizer-codes"],
  },
  {
    id: "mwpm-decoding",
    title: "Syndrome Decoding & Minimum-Weight Matching",
    definition:
      "Reads a surface code's measured syndrome (which stabilizers flipped) and infers a likely physical error by building a weighted graph of syndrome 'defects' and finding a minimum-weight perfect matching between them. For independent errors of one type, with weights set from their probabilities, the matching is the single most probable error with that syndrome. Below a threshold physical error rate $p_{\\text{th}}$, the resulting logical error rate falls exponentially with code distance $d$, roughly as $(p/p_{\\text{th}})^{(d+1)/2}$.",
    pillar: "apex",
    lessonSlugs: [
      "apex/fault-tolerance-frontiers/decoding-surface-codes",
      "apex/fault-tolerance-frontiers/capstone-resource-estimation-for-a-real-algorithm",
    ],
    prerequisiteIds: ["surface-code-lattice"],
  },
  {
    id: "magic-state-distillation",
    title: "Magic-State Distillation",
    definition:
      "A magic state is a specially prepared qubit state that a circuit uses up to perform a gate the code cannot do directly. Distillation makes clean ones from many noisy ones. The Eastin-Knill theorem rules out a universal transversal gate set on any error-detecting code, and on a 2D topological code like the surface code the Bravyi-König theorem confines every locality-preserving logical gate to the Clifford group. Universal fault-tolerant computation therefore injects a non-Clifford 'magic state' via a Clifford-only teleportation-style circuit; distillation protocols (e.g. 15-to-1) consume many noisy copies to output fewer copies at cubically suppressed error, making the injected resource affordable.",
    pillar: "apex",
    lessonSlugs: [
      "quantum-computing/quantum-gates-and-circuits/universal-quantum-computation",
      "apex/fault-tolerance-frontiers/magic-states-and-distillation",
      "apex/fault-tolerance-frontiers/capstone-resource-estimation-for-a-real-algorithm",
    ],
    prerequisiteIds: ["css-stabilizer-codes", "quantum-gates"],
  },
  {
    id: "quantum-threshold-theorem",
    title: "The Quantum Threshold Theorem",
    definition:
      "Proves that if the physical error rate per gate sits below a constant threshold $p_{\\text{th}}$, recursively concatenating (or scaling up) a quantum error-correcting code drives the logical error rate arbitrarily close to zero at only polylogarithmic qubit overhead in the target precision. The standard proof also assumes faults are local and close to independent, which is why a correlated source such as crosstalk cannot be cleared simply by checking its rate against $p_{\\text{th}}$. It is the theorem that turned fault-tolerant quantum computing from a theoretical possibility into a scalable engineering target.",
    pillar: "apex",
    lessonSlugs: [
      "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
      "apex/fault-tolerance-frontiers/the-threshold-theorem",
      "apex/fault-tolerance-frontiers/capstone-resource-estimation-for-a-real-algorithm",
    ],
    prerequisiteIds: ["mwpm-decoding", "magic-state-distillation"],
  },
  // -------------------------------------------------------------------
  // Apex: Quantum Complexity Theory
  // -------------------------------------------------------------------
  {
    id: "qma-quantum-verification",
    title: "QMA & Quantum Verification",
    definition:
      "QMA (Quantum Merlin-Arthur) is the quantum analogue of NP: a language is in QMA if YES instances have some polynomial-size quantum witness (a quantum state offered as proof) accepted with probability $\\ge 2/3$ by a polynomial-time quantum verifier circuit, while every possible witness for a NO instance is accepted with probability $\\le 1/3$. A verifier cannot copy a quantum witness the way it can copy a classical certificate (no-cloning), so the obvious way to widen that gap is to ask for several independent copies of the witness; Marriott and Watrous later showed the gap can in fact be widened from a single copy.",
    pillar: "apex",
    lessonSlugs: ["apex/quantum-complexity-theory/qma-and-quantum-verification"],
    prerequisiteIds: ["bqp-oracle-complexity"],
  },
  {
    id: "local-hamiltonian-problem",
    title: "The Local Hamiltonian Problem",
    definition:
      "The $k$-Local Hamiltonian problem asks whether a Hamiltonian built from polynomially many terms, each acting on at most a constant $k$ qubits, has ground-state energy below one threshold or above another, given an inverse-polynomial promise gap. For $k \\ge 2$ it is QMA-complete, which means it is one of the hardest problems whose yes answers a quantum computer can check efficiently when handed a quantum proof. Kitaev proved it for $k = 5$ via a 'history state' reduction, the quantum analogue of Cook-Levin's NP-completeness of 3-SAT. Later work showed that the hardness survives down to 2-local terms and physically realistic 2D lattice models.",
    pillar: "apex",
    lessonSlugs: ["apex/quantum-complexity-theory/the-local-hamiltonian-problem"],
    // Nothing in the QMA-completeness statement uses Trotterization; what it
    // genuinely needs is the notion of a Hamiltonian and its ground-state
    // energy. The old edge to `hamiltonian-simulation-trotterization` recorded
    // where "Hamiltonian" happens to be reintroduced in the Apex course, not a
    // dependency. (Depth is unchanged either way.)
    prerequisiteIds: ["qma-quantum-verification", "hamiltonians-time-evolution"],
  },
  {
    id: "quantum-query-lower-bound-methods",
    title: "Quantum Query Lower-Bound Methods",
    definition:
      "The quantum adversary method (Ambainis) and the polynomial method (Beals-Buhrman-Cleve-Mosca-de Wolf) are two structurally independent techniques for proving unconditional lower bounds on quantum query complexity. One tracks a distinguishability progress measure across hard instance pairs, the other shows a quantum algorithm's acceptance probability is a low-degree polynomial in the oracle bits, and both independently establish the $\\Omega(\\sqrt{N})$ lower bound that makes Grover's search optimal.",
    pillar: "apex",
    lessonSlugs: ["apex/quantum-complexity-theory/query-complexity-and-lower-bounds"],
    prerequisiteIds: ["bqp-oracle-complexity", "grovers-algorithm"],
  },
  // -------------------------------------------------------------------
  // Apex: Simulation and Compilation Frontiers
  // -------------------------------------------------------------------
  {
    id: "matrix-product-states",
    title: "Tensor Networks & Matrix Product States",
    definition:
      "A matrix product state, the chain-shaped kind of tensor network, writes an $n$-qubit state as one tensor per qubit, linked by bond indices and built via repeated SVD across each cut; the bond dimension at a cut then equals the Schmidt rank there. This is exact, but for a general state the tensors toward the middle of the chain are exponentially large. When the Schmidt values fall off quickly, as in the ground states of gapped one-dimensional systems, a small bond dimension is enough for high accuracy, which makes such states classically tractable.",
    pillar: "apex",
    lessonSlugs: ["apex/simulation-and-compilation-frontiers/tensor-networks-and-matrix-product-states"],
    prerequisiteIds: ["schmidt-decomposition", "entanglement"],
  },
  {
    id: "classical-simulability-boundary",
    title: "Classical Simulability Boundary (Gottesman-Knill & Bond Dimension)",
    definition:
      "Two independent sufficient conditions make a quantum circuit classically easy: the Gottesman-Knill theorem (stabilizer circuits simulate in polynomial time regardless of entanglement) and a bounded-bond-dimension criterion from tensor networks (regardless of gate set); a genuine hardness argument requires defeating both at once, which is why real quantum-advantage experiments use random, non-Clifford, fast-entangling circuits.",
    pillar: "apex",
    lessonSlugs: ["apex/simulation-and-compilation-frontiers/when-classical-simulation-works"],
    prerequisiteIds: ["matrix-product-states", "css-stabilizer-codes", "quantum-circuit-simulation"],
  },
  {
    id: "clifford-t-synthesis",
    title: "Clifford+T Synthesis & T-Count",
    definition:
      "Compiling an arbitrary single-qubit unitary into a finite Clifford+T sequence to precision $\\varepsilon$ costs a T-count that depends heavily on the synthesis algorithm: generic Solovay-Kitaev synthesis scales as $O(\\log^c(1/\\varepsilon))$ for a construction-dependent constant $c$, while number-theoretic algorithms like Ross-Selinger exploit the ring $\\mathbb{Z}[1/\\sqrt{2}, i]$ to reach a near-optimal T-count, about 3 times $\\log_2(1/\\varepsilon)$ for a typical angle and 4 times in the worst case, for the structured $R_z(\\theta)$ family, a gap of orders of magnitude at realistic precision.",
    pillar: "apex",
    lessonSlugs: ["apex/simulation-and-compilation-frontiers/clifford-t-synthesis-and-resource-counting"],
    prerequisiteIds: ["quantum-gates", "quantum-error-correction"],
  },
  {
    id: "noise-aware-resource-estimation",
    title: "Noise-Aware Compilation & Resource Estimation",
    definition:
      "Compiling a circuit for real hardware adds one cost and one choice: extra SWAP gates, because not every pair of qubits is connected, and which physical qubits to use, since some have lower error rates than others. That second choice alone can shift overall circuit success probability by several percentage points without changing the gate count.",
    pillar: "apex",
    lessonSlugs: ["apex/simulation-and-compilation-frontiers/noise-aware-compilation-and-resource-estimation"],
    prerequisiteIds: ["clifford-t-synthesis", "qubit-control", "noise-decoherence"],
  },
  {
    id: "jordan-wigner-electronic-structure",
    title: "Jordan-Wigner Mapping & Electronic Structure Simulation",
    definition:
      "Maps fermionic creation/annihilation operators onto qubit Pauli strings by prepending a 'Z-string' of Pauli-Z operators on all lower-indexed modes, converting qubits' natural commutation into the anticommutation the canonical fermionic algebra requires. It is the encoding step that turns a molecule's second-quantized electronic Hamiltonian into a sum of Pauli strings on qubits, which VQE can measure and phase estimation can simulate.",
    pillar: "apex",
    lessonSlugs: ["apex/simulation-and-compilation-frontiers/quantum-simulation-of-molecules"],
    prerequisiteIds: ["hamiltonian-simulation-trotterization", "quantum-gates"],
  },
  // -------------------------------------------------------------------
  // Apex: Research Methods and Synthesis
  // -------------------------------------------------------------------
  {
    id: "quantum-advantage-claims",
    title: "Evaluating Quantum Advantage Claims",
    definition:
      "A five-question checklist for turning a 'quantum advantage/supremacy' headline into a set of separately checkable technical claims: what the specific task was, whether the classical comparison used the best known classical algorithm, whether the claimed classical hardness rests on an unconditional proof or an unproven complexity assumption, whether the task structurally avoids two common routes to efficient classical simulation (stabilizer circuits, and low entanglement), and whether it is practically useful or merely engineered to be hard.",
    pillar: "apex",
    lessonSlugs: [
      "apex/research-methods-and-synthesis/evaluating-quantum-advantage-claims",
      "apex/research-methods-and-synthesis/capstone-the-quantum-computing-landscape-today",
    ],
    prerequisiteIds: ["bqp-oracle-complexity", "quantum-circuit-simulation"],
  },
];

/**
 * The full prerequisite chain leading to `id`: every concept you have to
 * understand first, ordered so that each entry's own prerequisites appear
 * before it (roots first), followed by `id` itself last.
 *
 * Post-order depth-first search, which yields a valid topological order for
 * a DAG. Unknown prerequisite ids are skipped and the `visiting` set makes it
 * terminate even if hand-authored data ever introduced a cycle.
 * Returns `[]` for an id that isn't on the map at all.
 */
export function getPrerequisitePath(id: string): ConceptNode[] {
  const byId = new Map(CONCEPT_NODES.map((node) => [node.id, node]));
  if (!byId.has(id)) return [];

  const out: ConceptNode[] = [];
  const done = new Set<string>();
  const visiting = new Set<string>();

  function visit(currentId: string) {
    if (done.has(currentId) || visiting.has(currentId)) return;
    const node = byId.get(currentId);
    if (!node) return;
    visiting.add(currentId);
    for (const prereqId of node.prerequisiteIds) visit(prereqId);
    visiting.delete(currentId);
    done.add(currentId);
    out.push(node);
  }

  visit(id);
  return out;
}
