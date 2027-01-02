import type { Course, PillarInfo, Pillar } from "./types";

/**
 * The six blurbs a reader meets first, on the pages that introduce the tracks.
 *
 * The first four used to be generic one-liners ("The simulators, compilers,
 * and SDKs used to program, test, and run quantum algorithms" — a tricolon of
 * nouns inside a tricolon of verbs, saying nothing a reader could not guess
 * from the track's name) while `quantum-mastery` and `apex` were specific and
 * authored. Six blurbs read together, so that was a visible seam in the one
 * place the site introduces itself. All six now name something particular the
 * track actually contains, and every particular below is checkable against the
 * course list underneath it: the five platforms are Physical Qubit Platforms'
 * five modules, the 16×2ⁿ bytes are Simulating Quantum Systems' own figure.
 *
 * Length is capped by more than taste: this module has a 12KB gzip client
 * budget (`src/lib/design/__tests__/clientBoundary.test.ts`) because it is
 * imported by client components, and these six strings are payload. Comments
 * like this one are stripped before measurement, so the explanation is free
 * and the prose is not.
 */
export const PILLARS: PillarInfo[] = [
  {
    slug: "quantum-mechanics",
    title: "Quantum Mechanics",
    description:
      "The experiments that began quantum physics, linear algebra from the beginning, then the postulates, the Schrödinger equation, spin and the hydrogen atom, with the derivations written out.",
  },
  {
    slug: "quantum-computing",
    title: "Quantum Computing",
    description:
      "One qubit, then many, then algorithms that work by interference: Deutsch-Jozsa, Grover and Shor. The last course is the error correction a large machine would need to run them.",
  },
  {
    slug: "quantum-hardware",
    title: "Quantum Hardware",
    description:
      "Five ways to build a qubit, the pulses and refrigerators needed to drive and read one, and how noise limits the size of a machine.",
  },
  {
    slug: "quantum-software",
    title: "Quantum Software",
    description:
      "A circuit written as data, the 16×2ⁿ bytes it takes to simulate one on an ordinary computer, and how a compiler fits it onto a chip whose qubits are not all connected.",
  },
  {
    slug: "quantum-mastery",
    title: "Quantum Mastery",
    description:
      "Graduate-level mathematical physics and quantum information theory, with the proofs written out. It builds on the first four tracks.",
  },
  {
    slug: "apex",
    title: "Apex",
    description:
      "Research-level algorithms, fault tolerance, complexity theory, large-scale simulation and compilation, and a last course on reading quantum computing papers.",
  },
];

/**
 * ============================================================
 * `estimatedHours`: what the number means, and how it is derived
 * ============================================================
 * Every value below is the sum of that course's authored lesson
 * `estimatedMinutes`, rounded to the nearest half hour. Nothing else goes in:
 * no allowance for practice problems, no padding for "and then you think about
 * it for a while."
 *
 * The rule exists because the previous numbers were hand-guessed and had
 * drifted into an outright contradiction that a reader meets on their very
 * first course card. `CourseList` renders `{course.estimatedHours}h` in the
 * stats block and `{lesson.estimatedMinutes} min` on every module row of the
 * *same card*. Quantum Shannon Theory said "11h" above six rows summing to 160
 * minutes; Approximation Methods said "10h" above 105 minutes. The overstatement
 * ran from 1.1x (Mathematical Foundations, which was very nearly right) to 4.1x,
 * with no consistent factor, so it could not even be read as "hours including
 * exercises": it was just noise. A reader who budgets ten hours for a
 * two-hour course notices on the first sitting, and from then on discounts
 * every number on the site.
 *
 * Keeping the rule mechanical is the point: `curriculumCoverage.test.ts`
 * re-derives every value from `LESSON_METAS` and fails if any drifts, so
 * adding a lesson without updating its course's hours is caught at test time
 * rather than by a reader with a stopwatch.
 *
 * Half-hour granularity (so non-integers appear here) is deliberate: every
 * consumer either renders the value directly next to an "h"/"hrs" unit or sums
 * it, and "1.5h" is a truthful readout where rounding to "1h" or "2h" would
 * throw away a third of the answer on the shortest courses.
 */
export const COURSES: Course[] = [
  // ---------------------------------------------------------------------
  // Quantum Mechanics
  // ---------------------------------------------------------------------
  {
    slug: "how-quantum-physics-began",
    pillar: "quantum-mechanics",
    title: "How Quantum Physics Began",
    description:
      "The history of quantum physics from 1900 to 1935, with the calculations: light in packets, energy levels in atoms, electrons as waves, the uncertainty principle and Schrödinger's cat. School algebra and trigonometry are enough.",
    // No later course requires this one: it is for readers who want the
    // experiments first, and the other two roots stand without it.
    difficulty: "foundational",
    estimatedHours: 4.5,
    prerequisites: [],
    modules: [
      { slug: "blackbody-radiation-and-the-photoelectric-effect", title: "Blackbody Radiation and the Photoelectric Effect" },
      { slug: "photons-and-compton-scattering", title: "Photons and Compton Scattering" },
      { slug: "atomic-spectra-and-the-bohr-model", title: "Atomic Spectra and the Bohr Model" },
      { slug: "matter-waves-and-the-de-broglie-wavelength", title: "Matter Waves and the de Broglie Wavelength" },
      { slug: "the-uncertainty-principle", title: "The Uncertainty Principle" },
      { slug: "schrodingers-cat-and-measurement", title: "Schrödinger's Cat and Measurement" },
    ],
  },
  {
    slug: "mathematical-foundations",
    pillar: "quantum-mechanics",
    title: "Mathematical Foundations for Quantum Mechanics",
    description:
      "The math of quantum mechanics: the linear algebra, complex numbers and probability you need before the physics makes sense. It starts from school algebra and trigonometry and uses no calculus, but it is a mathematics course from the first page, so expect derivations and proofs, not analogies. Calculus (derivatives, integrals, first-order Taylor expansion) is assumed from the next course on.",
    // Stays "foundational" deliberately. This is one of the curriculum's three
    // zero-prerequisite courses (the others are "How Quantum Physics Began"
    // and "Qubits & Quantum States", the intuition-first way in; see the note
    // on its own `prerequisites`), and it is the rigorous one. Promoting it to "intermediate" would make
    // `DIFFICULTY_HINT.intermediate` ("Builds directly on earlier courses")
    // false for a course that builds on nothing. The real signal a reader
    // needs, that this is rigorous from page one unlike the intuition-first
    // route through "What Is a Qubit?", is carried by the description above.
    difficulty: "foundational",
    estimatedHours: 5.5,
    prerequisites: [],
    modules: [
      { slug: "complex-numbers-for-physics", title: "Complex Numbers for Physics" },
      { slug: "vector-spaces", title: "Vector Spaces" },
      { slug: "inner-products-and-orthogonality", title: "Inner Products and Orthogonality" },
      { slug: "bra-ket-formalism", title: "The Bra-Ket Formalism" },
      { slug: "linear-operators", title: "Linear Operators" },
      { slug: "eigenvalues-and-eigenvectors", title: "Eigenvalues and Eigenvectors" },
      { slug: "hermitian-operators", title: "Hermitian Operators" },
      { slug: "unitary-operators", title: "Unitary Operators" },
      { slug: "tensor-products-and-composite-systems", title: "Tensor Products and Composite Systems" },
      { slug: "probability-and-quantum-states", title: "Probability and Quantum States" },
      { slug: "mathematical-foundations-challenge", title: "Mathematical Foundations Challenge" },
    ],
  },
  {
    slug: "classical-to-quantum",
    pillar: "quantum-mechanics",
    title: "From Classical to Quantum",
    description:
      "The postulates of quantum mechanics: states, observables, measurement and time evolution, built with the linear algebra of Mathematical Foundations. Calculus (derivatives, integrals, first-order Taylor expansion) is assumed from this course on.",
    difficulty: "intermediate",
    estimatedHours: 5,
    prerequisites: ["mathematical-foundations"],
    modules: [
      { slug: "classical-states-and-observables", title: "Classical States and Observables" },
      { slug: "from-classical-to-quantum-probability", title: "From Classical to Quantum Probability" },
      { slug: "why-complex-amplitudes", title: "Why Complex Amplitudes?" },
      { slug: "the-postulates-of-quantum-mechanics", title: "The Postulates of Quantum Mechanics" },
      { slug: "expectation-values-and-uncertainty", title: "Expectation Values and Uncertainty" },
      { slug: "time-evolution-and-the-schrodinger-equation", title: "Time Evolution and the Schrödinger Equation" },
      { slug: "stationary-states", title: "Stationary States" },
      { slug: "the-quantum-harmonic-oscillator", title: "The Quantum Harmonic Oscillator" },
      { slug: "position-and-momentum", title: "Position and Momentum" },
      { slug: "superposition-interference-and-phase", title: "Superposition, Interference, and Phase" },
      { slug: "from-postulates-to-quantum-computing", title: "From Postulates to Quantum Computing" },
    ],
  },
  {
    slug: "wave-mechanics",
    pillar: "quantum-mechanics",
    title: "Wave Mechanics",
    description:
      "Wave mechanics: the wavefunction, the Schrödinger equation, the particle in a box (infinite well), the harmonic oscillator and quantum tunneling. Position is now continuous, so the equation is written in position space, and the Fourier transform links position to momentum. The oscillator returns from the previous course, and the Wavefunction simulator runs each of the classic solvable systems.",
    difficulty: "intermediate",
    estimatedHours: 5,
    prerequisites: ["classical-to-quantum"],
    modules: [
      { slug: "what-is-a-wavefunction", title: "What Is a Wavefunction?" },
      { slug: "probability-density-and-normalization", title: "Probability Density and Normalization" },
      { slug: "expectation-values-in-position-space", title: "Expectation Values in Position Space" },
      { slug: "the-position-and-momentum-operators", title: "The Position and Momentum Operators" },
      { slug: "momentum-space-and-the-fourier-transform", title: "Momentum Space and the Fourier Transform" },
      { slug: "the-schrodinger-equation-in-position-space", title: "The Schrödinger Equation in Position Space" },
      { slug: "free-particle-wave-packets", title: "Free-Particle Wave Packets" },
      { slug: "the-infinite-square-well", title: "The Infinite Square Well" },
      { slug: "the-harmonic-oscillator-in-position-space", title: "The Harmonic Oscillator in Position Space" },
      { slug: "wave-packet-dynamics-and-dispersion", title: "Wave Packet Dynamics and Dispersion" },
      { slug: "tunneling-and-the-finite-barrier", title: "Tunneling and the Finite Barrier" },
      { slug: "numerically-evolving-quantum-states", title: "Numerically Evolving Quantum States" },
      { slug: "wave-mechanics-challenge", title: "Wave Mechanics Challenge" },
    ],
  },
  {
    slug: "operators-observables-measurement",
    pillar: "quantum-mechanics",
    title: "Operators, Observables & Measurement",
    description:
      "Observables and measurement in quantum mechanics: spectral decomposition, degeneracy and when two observables can be measured together. This is the general theory behind the observables built so far. The course also states the measurement postulate for degenerate eigenspaces and derives the energy-time uncertainty relation from Ehrenfest's theorem.",
    difficulty: "intermediate",
    estimatedHours: 3,
    // `quantum-gates-and-circuits` is not decoration here. The course's final
    // worked lesson ("Degeneracy in Practice") is built end to end on a Bell
    // state and says so in its own opening line: "The target is a Bell state,
    // built originally in the Quantum Gates & Circuits course… a system you
    // already know." A reader who took the rigor-first route through
    // Mathematical Foundations → Classical to Quantum → Wave Mechanics has
    // never seen a Bell state, a CNOT, or a two-qubit tensor product, so that
    // sentence is false for them and the lesson's entire payoff evaporates.
    // The dependency was already there in the lesson metadata; only the course
    // card was hiding it. Declaring it here is what makes the two agree.
    //
    // The cost of admitting it is that this course now sits downstream of the
    // Computing pillar, which is why `one-dimensional-systems` below
    // no longer depends on this course. Left alone, this one edge would have
    // dragged every remaining Mechanics course (1D systems, angular momentum,
    // hydrogen, approximation methods, identical particles) behind the whole
    // Computing pillar, which is not what any of those courses actually need.
    //
    // Re-examined and KEPT. The edge was challenged as a possible authoring
    // artefact, on the reasonable ground that a Foundations-tier track
    // requiring a mid-Computing course looks like a curriculum bug. The
    // lesson corpus says otherwise: `degeneracy-in-practice.mdx` declares
    // `quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement`
    // in its own `prerequisites`, builds its entire worked CSCO on Z⊗I and
    // I⊗Z over a Bell state, and closes on that state's known perfect
    // correlation. There is nothing to remove without rewriting the lesson,
    // and `curriculumCoverage.test.ts` enforces that a lesson's cross-course
    // prerequisites lie inside its course's closure, so deleting the edge here
    // would fail a test rather than fix anything. What changed instead was the
    // copy that denied it: the Foundations tier blurb, /mechanics' lede and
    // curriculum line, and the homepage's Act I premise.
    prerequisites: ["wave-mechanics", "quantum-gates-and-circuits"],
    modules: [
      { slug: "spectral-decomposition-and-degeneracy", title: "Spectral Decomposition and Degeneracy" },
      { slug: "simultaneous-eigenstates-and-compatible-observables", title: "Simultaneous Eigenstates and Compatible Observables" },
      { slug: "complete-sets-of-commuting-observables", title: "Complete Sets of Commuting Observables" },
      { slug: "the-measurement-postulate-generalized", title: "The Measurement Postulate, Generalized" },
      { slug: "sequential-measurements-and-incompatibility", title: "Sequential Measurements and Incompatibility" },
      { slug: "the-energy-time-uncertainty-relation", title: "The Energy-Time Uncertainty Relation" },
      { slug: "degeneracy-in-practice", title: "Degeneracy in Practice: A Worked System" },
      { slug: "operators-observables-measurement-challenge", title: "Operators, Observables & Measurement Challenge" },
    ],
  },
  {
    slug: "one-dimensional-systems",
    pillar: "quantum-mechanics",
    title: "One-Dimensional Quantum Systems",
    description:
      "One-dimensional quantum systems that Wave Mechanics left out: the finite square well and scattering off potential steps and barriers. The finite well's quantization condition has no closed form and is solved numerically. Scattering includes partial reflection above a step the particle could classically clear, and resonant transmission at special energies.",
    difficulty: "intermediate",
    estimatedHours: 2,
    // Was `operators-observables-measurement`, which was the order these two
    // courses were written in rather than a real dependency. Every one of this
    // course's five lessons names its own prerequisites, and not one of them
    // reaches into Operators, Observables & Measurement: the finite well is
    // built from Wave Mechanics' infinite well and tunneling lessons, and the
    // scattering lessons from its free-particle wave packets. Nothing here uses
    // spectral decomposition, a complete set of commuting observables, or the
    // generalized measurement postulate, the three things that course exists
    // to supply.
    //
    // Demoting it from a prerequisite to plain curriculum order matters more
    // than usual because of the edge added just above: Operators, Observables
    // & Measurement genuinely needs the Computing pillar's Bell states, so
    // leaving this edge in place would have made every later Mechanics course
    // unreachable until a rigor-first reader had also finished Qubits and
    // Quantum Gates & Circuits, a wall none of them earn.
    prerequisites: ["wave-mechanics"],
    modules: [
      { slug: "the-finite-square-well-setting-up-the-equation", title: "The Finite Square Well: Setting Up the Equation" },
      { slug: "solving-the-finite-well-numerically", title: "Solving the Finite Well Numerically" },
      { slug: "scattering-off-a-step-potential", title: "Scattering Off a Step Potential" },
      { slug: "resonant-transmission-through-a-barrier", title: "Resonant Transmission Through a Barrier" },
      { slug: "one-dimensional-systems-challenge", title: "One-Dimensional Systems Challenge" },
    ],
  },
  {
    slug: "angular-momentum-and-spin",
    pillar: "quantum-mechanics",
    title: "Angular Momentum & Spin",
    description:
      "Angular momentum and spin in quantum mechanics: the whole quantized spectrum built from $[J_x,J_y]=i\\hbar J_z$ and its two cyclic partners. The course builds it with ladder operators, then turns to spherical harmonics and spin. You finish able to add two angular momenta and to check that the spin-0 singlet of two spin-1/2 particles is the Bell state $|\\Psi^-\\rangle$, which Quantum Gates & Circuits builds from the computing side.",
    difficulty: "advanced",
    estimatedHours: 3,
    prerequisites: ["one-dimensional-systems"],
    modules: [
      { slug: "angular-momentum-commutation-relations", title: "Angular Momentum Commutation Relations" },
      { slug: "ladder-operators-and-the-angular-momentum-spectrum", title: "Ladder Operators and the Angular Momentum Spectrum" },
      { slug: "orbital-angular-momentum-and-spherical-harmonics", title: "Orbital Angular Momentum and Spherical Harmonics" },
      { slug: "spin-one-half-systems", title: "Spin-1/2 Systems" },
      { slug: "the-stern-gerlach-experiment", title: "The Stern-Gerlach Experiment" },
      { slug: "addition-of-angular-momentum", title: "Addition of Angular Momentum" },
      { slug: "capstone-from-abstract-algebra-to-the-hydrogen-atom", title: "Capstone: From Abstract Algebra to the Hydrogen Atom" },
    ],
  },
  {
    slug: "the-hydrogen-atom",
    pillar: "quantum-mechanics",
    title: "The Hydrogen Atom",
    description:
      "The hydrogen atom in quantum mechanics: the Schrödinger equation in a Coulomb potential, separated into radial and angular parts. It is the first fully three-dimensional system in these courses, and it uses angular momentum and spherical harmonics from the previous course. The separation produces n, ℓ and mₗ, and by the end you can derive all three.",
    difficulty: "advanced",
    estimatedHours: 2,
    prerequisites: ["angular-momentum-and-spin"],
    modules: [
      { slug: "central-potentials", title: "Central Potentials" },
      { slug: "the-radial-equation", title: "The Radial Equation" },
      { slug: "hydrogen-energy-levels", title: "Hydrogen Energy Levels" },
      { slug: "orbitals-and-quantum-numbers", title: "Orbitals & Quantum Numbers" },
      { slug: "fine-structure-introduction", title: "Fine Structure (Introduction)" },
    ],
  },
  {
    slug: "approximation-methods",
    pillar: "quantum-mechanics",
    title: "Approximation Methods",
    description:
      "Approximation methods in quantum mechanics, from perturbation theory to WKB: most systems have no closed-form solution. This course covers four standard methods: perturbation theory for a Hamiltonian close to one you can solve, the variational method for a rigorous upper bound on a ground-state energy, WKB for slowly varying potentials, and time-dependent perturbation theory for transition rates. It assumes you can already solve the hydrogen atom.",
    difficulty: "advanced",
    estimatedHours: 2,
    prerequisites: ["the-hydrogen-atom"],
    modules: [
      { slug: "time-independent-perturbation-theory", title: "Time-Independent Perturbation Theory" },
      { slug: "the-variational-method", title: "The Variational Method" },
      { slug: "the-wkb-approximation", title: "The WKB Approximation" },
      { slug: "time-dependent-perturbation-theory", title: "Time-Dependent Perturbation Theory" },
    ],
  },
  {
    slug: "identical-particles",
    pillar: "quantum-mechanics",
    title: "Identical Particles & Many-Body Systems",
    description:
      "Identical particles in quantum mechanics: bosons and fermions, the Pauli exclusion principle and the shell structure of multi-electron atoms. Indistinguishable particles put a constraint on the state itself, and you derive all three from that one requirement.",
    difficulty: "advanced",
    estimatedHours: 2,
    prerequisites: ["approximation-methods"],
    modules: [
      { slug: "indistinguishability", title: "Indistinguishability" },
      { slug: "bosons-and-fermions", title: "Bosons & Fermions" },
      { slug: "the-pauli-exclusion-principle", title: "The Pauli Exclusion Principle" },
      { slug: "multi-electron-atoms-introduction", title: "Multi-Electron Atoms (Introduction)" },
    ],
  },
  {
    slug: "advanced-quantum-mechanics",
    pillar: "quantum-mechanics",
    title: "Advanced Topics in Quantum Mechanics",
    description:
      "Open quantum systems, decoherence and Feynman's path integral: two further subjects in quantum mechanics. Open systems do not evolve unitarily: you study Kraus-operator decoherence channels, and why macroscopic superpositions do not survive contact with an environment. The path integral is another formulation of quantum mechanics, built on a sum over paths instead of operators. The course uses the density matrices from Entanglement, Mixed States & Bell Tests.",
    difficulty: "advanced",
    estimatedHours: 2,
    // Two corrections in one line, both of which the course's own description
    // above already implies.
    //
    // ADDED `entanglement-and-measurement`: "Builds on, and deliberately does
    // not repeat, the Entanglement, Mixed States & Bell Tests course's
    // density-matrix foundations", and the first lesson here does exactly
    // that, listing that course's "Unitary Evolution and Measurement of
    // Density Matrices" as its only prerequisite. ρ→Σ Kₖ ρ Kₖ† is unreadable
    // without ρ. The claim was in the prose and missing from the data.
    //
    // ADDED `wave-mechanics` and REMOVED `identical-particles`: the swap keeps
    // the honest half of the old edge and drops the rest. The Path Integral
    // lesson works entirely in position space: it computes the propagator
    // K(x_f,t_f;x_i,t_i) and checks Chapman-Kolmogorov by integrating over an
    // intermediate position, so Wave Mechanics is genuinely required. Nothing
    // in these four lessons touches indistinguishability, exchange symmetry,
    // bosons, fermions, or the Pauli principle, so Identical Particles was
    // sequence, not dependency, and blocking on it cost a reader three whole
    // courses (hydrogen, approximation methods, identical particles) for
    // material none of these lessons use. `wave-mechanics` is strictly weaker
    // than the edge it replaces (it was already inside the old prerequisite's
    // closure), so no reader who could start this course before can't now.
    //
    // `entanglement-and-measurement` re-examined and KEPT, for the same reason
    // as the edge on `operators-observables-measurement` above and with less
    // room for doubt: this is the course's *first* lesson, not its seventh.
    // `open-quantum-systems-and-kraus-operators.mdx` lists
    // `quantum-computing/entanglement-and-measurement/evolution-and-measurement-of-density-matrices`
    // as its only prerequisite and opens on ρ → Σ Kₖ ρ Kₖ†, which is not
    // readable by someone who has never met ρ. Removing the edge would leave
    // the course's opening page unreadable and fail
    // `curriculumCoverage.test.ts` besides.
    prerequisites: ["wave-mechanics", "entanglement-and-measurement"],
    modules: [
      { slug: "open-quantum-systems-and-kraus-operators", title: "Open Quantum Systems & Kraus Operators" },
      { slug: "decoherence-and-the-quantum-to-classical-transition", title: "Decoherence & the Quantum-to-Classical Transition" },
      { slug: "the-path-integral-formulation", title: "The Path Integral Formulation (Introduction)" },
      { slug: "capstone-operators-and-paths", title: "Capstone: Operators, Paths, and What's Still Open" },
    ],
  },

  // ---------------------------------------------------------------------
  // Quantum Computing
  // ---------------------------------------------------------------------
  {
    slug: "qubits-and-quantum-states",
    pillar: "quantum-computing",
    title: "Qubits & Quantum States",
    description:
      "Qubits and quantum states: complex numbers, Dirac notation, the Bloch sphere, measurement and single-qubit gates, starting from the classical bit. This is the way in if you have never studied quantum physics. School algebra and trigonometry are enough.",
    difficulty: "foundational",
    estimatedHours: 4.5,
    // Deliberately empty: this course is one of the curriculum's three roots. Not one lesson here requires a Mathematical Foundations
    // lesson: the course re-teaches complex numbers and Dirac notation from
    // scratch, which is the whole reason it exists. Declaring the edge anyway
    // put "Requires Mathematical Foundations" on a card whose `foundational`
    // badge reads "no prior background needed", and contradicted /learn's own
    // fork, whose entire premise is that this is the route that needs nothing
    // first.
    //
    // The roots are the ways in, and they are a real choice rather than an
    // ordering: intuition-first starts here, rigour-first starts at
    // Mathematical Foundations, and the experiments come first in How Quantum
    // Physics Began. /learn names the last two by slug, so declaration order
    // in this file does not decide which one is offered as the rigorous path.
    prerequisites: [],
    modules: [
      { slug: "what-is-a-qubit", title: "What Is a Qubit?" },
      { slug: "complex-numbers-for-quantum-mechanics", title: "Complex Numbers for Quantum Mechanics" },
      { slug: "dirac-notation", title: "Dirac Notation" },
      { slug: "quantum-states-and-state-vectors", title: "Quantum States and State Vectors" },
      { slug: "the-bloch-sphere", title: "The Bloch Sphere" },
      { slug: "measurement-and-probability", title: "Measurement and Probability" },
      { slug: "quantum-gates", title: "Quantum Gates" },
      { slug: "single-qubit-rotations", title: "Single-Qubit Rotations" },
      { slug: "global-and-relative-phase", title: "Global Phase vs. Relative Phase" },
      { slug: "building-qubit-circuits", title: "Putting It Together: Building and Analyzing Qubit Circuits" },
    ],
  },
  {
    slug: "quantum-gates-and-circuits",
    pillar: "quantum-computing",
    title: "Quantum Gates & Circuits",
    description:
      "Quantum gates and circuits: tensor products, CNOT, entanglement, teleportation, superdense coding and BB84 key distribution. The course goes from one qubit to many, through circuit notation, multi-qubit measurement and the no-cloning theorem, and ends with universal quantum computation.",
    difficulty: "intermediate",
    estimatedHours: 6.5,
    prerequisites: ["qubits-and-quantum-states"],
    modules: [
      { slug: "tensor-products", title: "Tensor Products: Combining Qubits" },
      { slug: "multi-qubit-state-vectors", title: "Multi-Qubit State Vectors" },
      { slug: "quantum-circuit-notation", title: "Quantum Circuit Notation" },
      { slug: "controlled-gates-and-cnot", title: "Controlled Gates and CNOT" },
      { slug: "bell-states-and-entanglement", title: "Bell States and Entanglement" },
      { slug: "multi-qubit-measurement", title: "Multi-Qubit Measurement" },
      { slug: "the-no-cloning-theorem", title: "The No-Cloning Theorem" },
      { slug: "quantum-teleportation", title: "Quantum Teleportation" },
      { slug: "interference-in-quantum-circuits", title: "Interference in Quantum Circuits" },
      { slug: "building-quantum-circuits", title: "Building Quantum Circuits" },
      { slug: "bb84-quantum-key-distribution", title: "BB84: Quantum Key Distribution" },
      { slug: "superdense-coding", title: "Superdense Coding" },
      { slug: "universal-quantum-computation", title: "Universal Quantum Computation" },
    ],
  },
  {
    slug: "entanglement-and-measurement",
    pillar: "quantum-computing",
    title: "Entanglement, Mixed States & Bell Tests",
    description:
      "Entanglement, density matrices and Bell tests: why a state vector cannot describe one part of an entangled system. You see how mixedness, purity and entropy make that precise, and how the CHSH experiment rules out local hidden-variable explanations. Several of the lessons have a simulator you can run.",
    difficulty: "advanced",
    estimatedHours: 6,
    prerequisites: ["quantum-gates-and-circuits"],
    modules: [
      { slug: "from-state-vectors-to-density-matrices", title: "From State Vectors to Density Matrices" },
      { slug: "pure-states-and-mixed-states", title: "Pure States and Mixed States" },
      { slug: "convex-combinations-and-physical-mixtures", title: "Convex Combinations and Physical Mixtures" },
      { slug: "partial-trace-and-reduced-states", title: "Partial Trace and Reduced States" },
      { slug: "why-entangled-subsystems-are-mixed", title: "Why Entangled Subsystems Are Mixed" },
      { slug: "purity-entropy-and-information", title: "Purity, von Neumann Entropy, and Information" },
      { slug: "entanglement-entropy-for-pure-states", title: "Entanglement Entropy for Pure Bipartite States" },
      { slug: "concurrence-a-two-qubit-measure", title: "Concurrence: A Two-Qubit Entanglement Measure" },
      { slug: "evolution-and-measurement-of-density-matrices", title: "Unitary Evolution and Measurement of Density Matrices" },
      { slug: "bells-theorem-and-local-hidden-variables", title: "Bell's Theorem and Local Hidden Variables" },
      { slug: "the-chsh-inequality", title: "The CHSH Inequality and Quantum Violation" },
      { slug: "capstone-analyzing-quantum-correlations", title: "Capstone: Analyzing Quantum Correlations" },
    ],
  },
  {
    slug: "quantum-algorithms-i",
    pillar: "quantum-computing",
    title: "Quantum Algorithms I: Foundations",
    description:
      "Quantum algorithms: Deutsch-Jozsa, Simon's algorithm, the quantum Fourier transform, phase estimation and Grover's algorithm. You see how interference lets a quantum computer solve some problems by a different route, starting with phase kickback. Each algorithm is derived, and some of the lessons have a simulator to try.",
    difficulty: "advanced",
    estimatedHours: 4.5,
    prerequisites: ["entanglement-and-measurement"],
    modules: [
      { slug: "quantum-parallelism-and-the-oracle-model", title: "Quantum Parallelism and the Oracle Model" },
      { slug: "phase-kickback", title: "Phase Kickback" },
      { slug: "the-deutsch-jozsa-algorithm", title: "The Deutsch-Jozsa Algorithm" },
      { slug: "the-quantum-fourier-transform", title: "The Quantum Fourier Transform" },
      { slug: "quantum-phase-estimation", title: "Quantum Phase Estimation" },
      { slug: "grovers-algorithm-oracle-and-diffusion", title: "Grover's Algorithm: Oracle and Diffusion" },
      { slug: "grovers-algorithm-amplitude-amplification", title: "Grover's Algorithm: Amplitude Amplification" },
      { slug: "simons-algorithm", title: "Simon's Algorithm" },
      { slug: "capstone-comparing-quantum-advantage", title: "Capstone: Comparing Quantum Advantage" },
    ],
  },
  {
    slug: "quantum-algorithms-ii",
    pillar: "quantum-computing",
    title: "Quantum Algorithms II: Advanced",
    description:
      "Shor's algorithm: the number-theory reduction and the period-finding circuit, run end to end on the classic example of factoring 15. Then the variational quantum eigensolver and QAOA, the leading NISQ-era hybrid algorithms, each with a small worked implementation you can check.",
    difficulty: "advanced",
    estimatedHours: 3.5,
    prerequisites: ["quantum-algorithms-i"],
    modules: [
      { slug: "shors-algorithm-factoring-via-period-finding", title: "Shor's Algorithm: Factoring via Period Finding" },
      { slug: "the-quantum-period-finding-circuit", title: "The Quantum Period-Finding Circuit" },
      { slug: "worked-example-factoring-15", title: "Worked Example: Factoring 15" },
      { slug: "the-variational-principle-and-ansatz-circuits", title: "The Variational Principle and Ansatz Circuits" },
      { slug: "vqe-a-worked-toy-example", title: "VQE: A Worked Toy Example" },
      { slug: "qaoa-and-combinatorial-optimization", title: "QAOA and Combinatorial Optimization" },
      { slug: "qaoa-a-worked-max-cut-example", title: "QAOA: A Worked Max-Cut Example" },
      { slug: "capstone-hybrid-algorithms-nisq-and-honest-scope", title: "Capstone: Hybrid Algorithms, NISQ, and Honest Scope" },
    ],
  },
  {
    slug: "error-correction-and-fault-tolerance",
    pillar: "quantum-computing",
    title: "Quantum Error Correction & Fault Tolerance",
    description:
      "Quantum error correction and fault tolerance: why the classical repetition code does not carry over to quantum errors, and what replaces it. The 3-qubit bit-flip and phase-flip codes are built end to end (encoding, ancilla-based syndrome extraction, exact recovery), followed by the Shor code, the stabilizer formalism, surface codes and the fault-tolerance threshold.",
    difficulty: "advanced",
    estimatedHours: 3.5,
    prerequisites: ["quantum-algorithms-ii"],
    modules: [
      { slug: "why-quantum-errors-are-different", title: "Why Quantum Errors Are Different" },
      { slug: "the-three-qubit-bit-flip-code", title: "The Three-Qubit Bit-Flip Code" },
      { slug: "the-three-qubit-phase-flip-code", title: "The Three-Qubit Phase-Flip Code" },
      { slug: "the-shor-code-combining-both", title: "The Shor Code: Combining Both" },
      { slug: "stabilizer-formalism-basics", title: "Stabilizer Formalism Basics" },
      { slug: "syndrome-measurement-and-the-recovery-map", title: "Syndrome Measurement and the Recovery Map" },
      { slug: "surface-codes-a-conceptual-introduction", title: "Surface Codes: A Conceptual Introduction" },
      { slug: "capstone-fault-tolerant-thresholds-and-resource-overhead", title: "Capstone: Fault-Tolerant Thresholds and Resource Overhead" },
    ],
  },

  // ---------------------------------------------------------------------
  // Quantum Hardware
  // ---------------------------------------------------------------------
  {
    slug: "physical-qubit-platforms",
    pillar: "quantum-hardware",
    title: "Physical Qubit Platforms",
    description:
      "Quantum computing hardware: superconducting circuits, trapped ions, neutral atoms, photons and spins, the competing ways to build qubits. For each, what it physically is, how a qubit is encoded, how gates are driven, and the tradeoffs in coherence time, gate speed, connectivity and scalability that differ between them.",
    difficulty: "intermediate",
    estimatedHours: 3,
    prerequisites: ["qubits-and-quantum-states"],
    modules: [
      { slug: "superconducting-qubits", title: "Superconducting Qubits" },
      { slug: "trapped-ions", title: "Trapped Ions" },
      { slug: "neutral-atoms", title: "Neutral Atoms" },
      { slug: "photonic-qubits", title: "Photonic Qubits" },
      { slug: "spin-qubits", title: "Spin Qubits" },
      { slug: "capstone-comparing-qubit-platforms", title: "Capstone: Comparing Qubit Platforms" },
    ],
  },
  {
    slug: "control-and-readout",
    pillar: "quantum-hardware",
    title: "Control & Readout",
    description:
      "Qubit control and readout: the engineering that drives superconducting qubits and reads them out. You see why millikelvin cooling follows from a calculation, how a gate becomes a microwave pulse through the Rabi model, how dispersive readout measures a qubit indirectly, and how calibration recovers a device's drifting control parameters.",
    difficulty: "intermediate",
    estimatedHours: 2,
    prerequisites: ["physical-qubit-platforms"],
    modules: [
      { slug: "cryogenic-systems", title: "Cryogenic Systems" },
      { slug: "control-electronics", title: "Control Electronics" },
      { slug: "qubit-readout-techniques", title: "Qubit Readout Techniques" },
      { slug: "calibration", title: "Calibration" },
    ],
  },
  {
    slug: "noise-decoherence-and-scaling",
    pillar: "quantum-hardware",
    title: "Noise, Decoherence & Scaling",
    description:
      "Quantum noise and decoherence: why real quantum devices are fragile, in numbers, and what scaling them up costs. The course covers coherent and incoherent noise, T1 and T2 from the amplitude-damping and dephasing (Kraus) channels, the fidelity lost to crosstalk, how per-gate error compounds across a circuit, and the physical-to-logical qubit overhead that fault tolerance requires. The Kraus formalism comes from Advanced Topics in Quantum Mechanics.",
    difficulty: "advanced",
    estimatedHours: 2.5,
    prerequisites: ["control-and-readout"],
    modules: [
      { slug: "sources-of-noise", title: "Sources of Noise" },
      { slug: "t1-and-t2-decoherence", title: "T1 & T2 Decoherence" },
      { slug: "crosstalk", title: "Crosstalk" },
      { slug: "scaling-challenges", title: "Scaling Challenges" },
      { slug: "roadmaps-to-fault-tolerance", title: "Roadmaps to Fault Tolerance" },
    ],
  },

  // ---------------------------------------------------------------------
  // Quantum Software
  // ---------------------------------------------------------------------
  {
    slug: "programming-quantum-computers",
    pillar: "quantum-software",
    title: "Programming Quantum Computers",
    description:
      "Programming quantum computers: how quantum software is structured, and the pattern Qiskit, Cirq and PennyLane share. A circuit is built as data before it runs (shown with the QuantumCircuit class used on this site). A full build-run-sample walkthrough follows, and then the opposite ways simulators and real hardware fail.",
    // Was "foundational", which `DifficultyMark` renders as the visible gloss
    // "no prior background needed", directly above this same card's
    // "Requires Quantum Gates & Circuits" line, which is two courses and
    // roughly ten hours of prior background. A reader who believes the badge
    // starts here and hits tensor products and CNOT in lesson one. The course
    // is genuinely the gentlest thing in the Software pillar, but "gentlest in
    // its pillar" is what `intermediate` ("builds directly on earlier
    // courses") means; `foundational` is reserved for a course someone can
    // truthfully open first.
    difficulty: "intermediate",
    estimatedHours: 1.5,
    prerequisites: ["quantum-gates-and-circuits"],
    modules: [
      { slug: "circuit-representation-in-code", title: "Circuit Representation in Code" },
      { slug: "quantum-sdks-overview", title: "Quantum SDKs Overview" },
      { slug: "writing-your-first-circuit", title: "Writing Your First Circuit" },
      { slug: "simulators-vs-real-hardware", title: "Simulators vs. Real Hardware" },
    ],
  },
  {
    slug: "simulating-quantum-systems",
    pillar: "quantum-software",
    title: "Simulating Quantum Systems",
    description:
      "Simulating quantum systems: how classical computers simulate quantum ones, and what that costs in memory. State-vector simulation, the method the circuit simulators on this site use, costs 16×2ⁿ bytes and hits a wall around 30 to 50 qubits. Tensor networks get around the wall for states with limited entanglement, and a noisy-circuit simulator reuses the Kraus channels from Advanced Topics in Quantum Mechanics.",
    // Raised from "intermediate" alongside the prerequisite change below. Two
    // of this course's four lessons (Tensor Network Methods, Noise Simulation)
    // are authored at `advanced`, and with Advanced Topics in Quantum
    // Mechanics now declared as a prerequisite this was the only course in the
    // whole graph advertised as *easier* than something it requires: the
    // inversion `curriculum.test.ts` now forbids outright, because a reader
    // who picks courses off the difficulty ladder has no way to see it.
    difficulty: "advanced",
    estimatedHours: 2,
    // `advanced-quantum-mechanics` added: the description above promises "a
    // real noisy-circuit simulator reusing Advanced Topics in Quantum
    // Mechanics' Kraus channels directly", and the Noise Simulation lesson
    // does literally that: it lists that course's "Open Quantum Systems &
    // Kraus Operators" as a prerequisite and imports the same channel
    // constructors. Without it a quarter of this course is a wall of
    // unexplained Kraus notation. The added weight is smaller than it looks:
    // Advanced Topics now needs only Wave Mechanics and Entanglement (see its
    // entry above), not the whole Mechanics spine.
    prerequisites: ["programming-quantum-computers", "advanced-quantum-mechanics"],
    modules: [
      { slug: "state-vector-simulation", title: "State-Vector Simulation" },
      { slug: "computational-cost-and-scaling", title: "Computational Cost & Scaling" },
      { slug: "tensor-network-methods", title: "Tensor Network Methods" },
      { slug: "noise-simulation", title: "Noise Simulation" },
    ],
  },
  {
    slug: "compilation-and-hybrid-algorithms",
    pillar: "quantum-software",
    title: "Compilation & Hybrid Algorithms",
    description:
      "Quantum compilation and hybrid algorithms: turning an abstract circuit into something hardware can run. The course covers SWAP-network transpilation for limited connectivity, decomposition of single-qubit gates into a native $\\{R_z,R_y\\}$ set, the hybrid quantum-classical loop, a VQE built from circuits that reproduces the matrix-based result in Quantum Algorithms II, and error mitigation.",
    difficulty: "advanced",
    estimatedHours: 2.5,
    prerequisites: ["simulating-quantum-systems"],
    modules: [
      { slug: "quantum-compilation-and-transpilation", title: "Quantum Compilation & Transpilation" },
      { slug: "gate-decomposition", title: "Gate Decomposition" },
      { slug: "hybrid-workflows", title: "Hybrid Quantum-Classical Workflows" },
      { slug: "variational-algorithm-implementation", title: "Variational Algorithm Implementation" },
      { slug: "quantum-error-mitigation", title: "Quantum Error Mitigation" },
    ],
  },
  // ---------------------------------------------------------------------
  // Quantum Mastery (graduate-level mathematical physics and rigorous
  // quantum information theory, extending both the Mechanics and Computing
  // pillars, because each course below genuinely needs prerequisites from both,
  // which is why this is its own pillar rather than folded into one of
  // the four existing ones. See the per-lesson design notes embedded in
  // each course's description for what makes each module genuinely
  // "master" level: real derivations/proofs, not renamed intro material.)
  // ---------------------------------------------------------------------
  {
    slug: "hilbert-space-and-spectral-theory",
    pillar: "quantum-mastery",
    title: "Hilbert Space & Spectral Theory",
    description:
      "Hilbert space and spectral theory: making rigorous what Wave Mechanics and Operators, Observables & Measurement did heuristically. The course treats self-adjointness as distinct from formal Hermiticity, the spectral theorem for unbounded operators, rigged Hilbert space for continuous spectra, Green's functions and resolvents, and the Sturm-Liouville theory that ties together the solvable potentials from earlier courses.",
    difficulty: "master",
    estimatedHours: 3.5,
    // `the-hydrogen-atom` added: Sturm-Liouville Theory's whole argument is
    // that the infinite square well and the hydrogen radial equation are the
    // *same* eigenvalue problem with different (p, q, w): it tabulates them
    // side by side, plots the radial effective potential, and uses hydrogen as
    // the example of where the regular theorem stops and the singular case
    // begins. A reader who has not met the radial equation cannot follow the
    // half of that lesson that carries its point.
    prerequisites: ["operators-observables-measurement", "one-dimensional-systems", "the-hydrogen-atom"],
    modules: [
      { slug: "hilbert-spaces-and-self-adjointness", title: "Hilbert Spaces and Self-Adjointness" },
      { slug: "the-spectral-theorem-for-unbounded-operators", title: "The Spectral Theorem for Unbounded Operators" },
      { slug: "continuous-spectra-and-rigged-hilbert-space", title: "Continuous Spectra and Rigged Hilbert Space" },
      { slug: "greens-functions-and-resolvents", title: "Green's Functions and Resolvents" },
      { slug: "sturm-liouville-theory", title: "Sturm-Liouville Theory" },
      { slug: "capstone-what-rigor-buys-you", title: "Capstone: What Rigor Buys You" },
    ],
  },
  {
    slug: "symmetry-scattering-and-semiclassical-methods",
    pillar: "quantum-mastery",
    title: "Symmetry, Scattering & Semiclassical Methods",
    description:
      "Fine structure, Clebsch-Gordan coefficients, the Wigner-Eckart theorem, Berry phase, coherent states and partial-wave scattering. The course completes the spin-orbit calculation that the Fine Structure lesson in The Hydrogen Atom only introduced, using degenerate perturbation theory for the real splitting. It also treats the adiabatic theorem behind Berry phase, squeezed as well as coherent states, and three-dimensional scattering with the S-matrix.",
    difficulty: "master",
    estimatedHours: 3.5,
    // `qubits-and-quantum-states` added: The Adiabatic Theorem and Berry Phase
    // states the geometric phase as half the solid angle the state traces out
    // *on the Bloch sphere*, and cites that lesson by name. Every other
    // external reference this course's lessons make (angular momentum,
    // classical-to-quantum, one-dimensional systems, hydrogen) is already
    // inside Approximation Methods' own prerequisite closure; this one was the
    // single edge reaching outside the Mechanics pillar, and it costs a reader
    // exactly one extra course.
    prerequisites: ["approximation-methods", "qubits-and-quantum-states"],
    modules: [
      { slug: "degenerate-perturbation-theory-and-fine-structure", title: "Degenerate Perturbation Theory and Fine Structure" },
      { slug: "clebsch-gordan-coefficients-and-the-wigner-eckart-theorem", title: "Clebsch-Gordan Coefficients and the Wigner-Eckart Theorem" },
      { slug: "the-adiabatic-theorem-and-berry-phase", title: "The Adiabatic Theorem and Berry Phase" },
      { slug: "coherent-and-squeezed-states", title: "Coherent and Squeezed States" },
      { slug: "three-dimensional-scattering-and-the-s-matrix", title: "Three-Dimensional Scattering and the S-Matrix" },
      { slug: "capstone-symmetry-and-the-classical-limit", title: "Capstone: Symmetry and the Classical Limit" },
    ],
  },
  {
    slug: "quantum-information-theory",
    pillar: "quantum-mastery",
    title: "Rigorous Quantum Information Theory",
    description:
      "Quantum information theory with proofs, in which the density-matrix formalism is made exact. The course covers a proof of the Schmidt decomposition (stated but not proved in Entanglement, Mixed States & Bell Tests), trace distance and fidelity, the Choi-Jamiolkowski isomorphism, the Lindblad master equation as the continuous-time origin of T1/T2 decay, mixed-state entanglement measures, and CSS codes with the general stabilizer formalism.",
    difficulty: "master",
    estimatedHours: 4.5,
    // `noise-decoherence-and-scaling` added: the description above sells the
    // Lindblad master equation as "the genuine continuous-time origin of
    // T1/T2 decay", and the lesson delivers exactly that: it derives the
    // T2 ≤ 2T1 bound that the Hardware pillar's "T1 & T2 Decoherence" stated
    // as an empirical datasheet fact, and quotes that lesson's own numbers
    // back. The payoff is "the thing you were told is now proved", which is
    // worth nothing to a reader who was never told it. This is the one added
    // edge here that pulls in a whole pillar (three Hardware courses), and it
    // is deliberate: a graduate information-theory course whose flagship
    // result explains a hardware measurement should say that hardware is
    // assumed rather than leave the reader to discover it mid-derivation.
    prerequisites: [
      "advanced-quantum-mechanics",
      "error-correction-and-fault-tolerance",
      "noise-decoherence-and-scaling",
    ],
    modules: [
      { slug: "schmidt-decomposition-and-purification", title: "Schmidt Decomposition and Purification" },
      { slug: "trace-distance-and-fidelity", title: "Trace Distance and Fidelity" },
      { slug: "quantum-channels-kraus-and-choi", title: "Quantum Channels: Kraus and Choi" },
      { slug: "the-lindblad-master-equation", title: "The Lindblad Master Equation" },
      { slug: "relative-entropy-and-mixed-state-entanglement", title: "Relative Entropy and Mixed-State Entanglement" },
      { slug: "rigorous-teleportation-and-superdense-coding", title: "Rigorous Teleportation and Superdense Coding" },
      { slug: "css-codes-and-the-general-stabilizer-formalism", title: "CSS Codes and the General Stabilizer Formalism" },
    ],
  },
  {
    slug: "advanced-algorithms-and-complexity",
    pillar: "quantum-mastery",
    title: "Quantum Algorithms, Complexity & Simulation at Scale",
    description:
      "Quantum complexity and simulation at scale: what the Quantum Algorithms II capstone leaves open. The course covers the formal definition of BQP and what oracle separations do and do not prove, the Trotter-Suzuki product formula with an error bound, discrete-time quantum walks and their ballistic spreading, the precision and depth tradeoff of phase estimation, and why the gradients of a deep random variational circuit shrink exponentially with the number of qubits (barren plateaus).",
    difficulty: "master",
    estimatedHours: 4.5,
    // `classical-to-quantum` added: Hamiltonian Simulation and Trotterization
    // is about approximating e^{-iHt}, and lists that course's "Time Evolution
    // and the Schrödinger Equation" as a prerequisite. Neither the Computing
    // nor the Software chain this course otherwise sits on ever introduces a
    // Hamiltonian or a time-evolution operator; they work in gates. Cheap to
    // satisfy (Classical to Quantum is the third course in the curriculum)
    // and impossible to do without.
    prerequisites: ["quantum-algorithms-ii", "compilation-and-hybrid-algorithms", "classical-to-quantum"],
    modules: [
      { slug: "bqp-and-oracle-complexity", title: "BQP and Oracle Complexity" },
      { slug: "hamiltonian-simulation-and-trotterization", title: "Hamiltonian Simulation and Trotterization" },
      { slug: "quantum-walks", title: "Quantum Walks" },
      { slug: "phase-estimation-precision-and-qft-depth", title: "Phase Estimation Precision and QFT Depth" },
      { slug: "barren-plateaus-and-variational-trainability", title: "Barren Plateaus and Variational Trainability" },
      { slug: "capstone-what-scale-actually-requires", title: "Capstone: What Scale Actually Requires" },
    ],
  },
  {
    slug: "quantum-shannon-theory",
    pillar: "quantum-mastery",
    title: "Quantum Shannon Theory",
    description:
      "Quantum Shannon theory: the measurement postulate and Kraus channels, made complete and quantitative. POVMs and Naimark's theorem (every generalized measurement is a projective one on a larger space), Stinespring dilation (every channel is a unitary on a larger space, with part of that space then discarded), von Neumann entropy and quantum mutual and conditional information (which can go negative), the data-processing inequality, entanglement distillation, and the channel capacities that say how much a noisy channel can carry.",
    difficulty: "master",
    estimatedHours: 4,
    prerequisites: ["quantum-information-theory"],
    modules: [
      { slug: "povms-and-generalized-measurement", title: "POVMs and Generalized Measurement" },
      { slug: "stinespring-dilation-and-channel-purification", title: "Stinespring Dilation and Channel Purification" },
      { slug: "quantum-entropy-and-information-measures", title: "Quantum Entropy and Information Measures" },
      { slug: "the-data-processing-inequality", title: "The Data-Processing Inequality" },
      { slug: "entanglement-distillation-and-typical-subspaces", title: "Entanglement Distillation and Typical Subspaces" },
      { slug: "capstone-what-can-be-sent-through-noise", title: "Capstone: What Can Be Sent Through Noise" },
    ],
  },
  // ---------------------------------------------------------------------
  // Apex, the summit of the curriculum. Five courses, each extending a
  // specific Quantum Mastery / Quantum Software thread to research depth:
  // algorithms (QSVT), fault tolerance (surface codes to resource counts),
  // complexity theory (QMA, Local Hamiltonian), simulation & compilation at
  // scale, and finally research methods: reading and evaluating real
  // quantum-computing claims. Every prerequisite below is a real course
  // slug defined above in this same file.
  // ---------------------------------------------------------------------
  {
    slug: "algorithmic-frontiers",
    pillar: "apex",
    title: "Algorithmic Frontiers",
    description:
      "The quantum singular value transformation, a recent framework that puts many quantum algorithms into one form. The course covers block encodings and linear combinations of unitaries (turning a matrix into a circuit), quantum signal processing (applying a polynomial to a single qubit), the transformation itself (one construction covering Grover's algorithm, Hamiltonian simulation and linear-systems solving), and amplitude estimation without phase estimation.",
    difficulty: "master",
    estimatedHours: 6,
    prerequisites: ["advanced-algorithms-and-complexity"],
    modules: [
      { slug: "block-encodings-and-linear-combinations-of-unitaries", title: "Block Encodings and Linear Combinations of Unitaries" },
      { slug: "quantum-signal-processing", title: "Quantum Signal Processing" },
      { slug: "the-quantum-singular-value-transformation", title: "The Quantum Singular Value Transformation" },
      { slug: "amplitude-estimation-without-phase-estimation", title: "Amplitude Estimation Without Phase Estimation" },
      { slug: "applications-eigenvalues-and-linear-systems", title: "Applications: Eigenvalues and Linear Systems" },
      { slug: "capstone-the-toolbox-that-ate-quantum-algorithms", title: "Capstone: The Toolbox That Ate Quantum Algorithms" },
    ],
  },
  {
    slug: "fault-tolerance-frontiers",
    pillar: "apex",
    title: "Fault Tolerance Frontiers",
    description:
      "The surface code in full, which Quantum Error Correction & Fault Tolerance only introduced. The course covers the 2D lattice and its logical operators, decoding, and why logical error rate falls exponentially with code distance below threshold. Then lattice surgery for logical two-qubit gates, magic-state distillation as the cost of a universal gate set, the threshold theorem's proof strategy, and a worked resource estimate for running one algorithm fault-tolerantly.",
    difficulty: "master",
    estimatedHours: 7,
    prerequisites: ["quantum-information-theory"],
    modules: [
      { slug: "surface-codes-in-depth", title: "Surface Codes in Depth" },
      { slug: "decoding-surface-codes", title: "Decoding Surface Codes" },
      { slug: "lattice-surgery", title: "Lattice Surgery" },
      { slug: "magic-states-and-distillation", title: "Magic States and Distillation" },
      { slug: "the-threshold-theorem", title: "The Threshold Theorem" },
      { slug: "capstone-resource-estimation-for-a-real-algorithm", title: "Capstone: Resource Estimation for a Real Algorithm" },
    ],
  },
  {
    slug: "quantum-complexity-theory",
    pillar: "apex",
    title: "Quantum Complexity Theory",
    description:
      "Quantum complexity theory: from the formal definition of BQP to the open questions about quantum advantage. The course covers QMA as the quantum version of NP verification, the Local Hamiltonian problem and why it is QMA-complete (Kitaev's theorem), the lower-bound techniques that show Grover's quadratic speedup is optimal, and a current map of what is proven, conjectured and open.",
    difficulty: "master",
    estimatedHours: 6.5,
    prerequisites: ["advanced-algorithms-and-complexity"],
    modules: [
      { slug: "complexity-classes-p-np-and-bqp", title: "Complexity Classes: P, NP, and BQP" },
      { slug: "qma-and-quantum-verification", title: "QMA and Quantum Verification" },
      { slug: "the-local-hamiltonian-problem", title: "The Local Hamiltonian Problem" },
      { slug: "query-complexity-and-lower-bounds", title: "Query Complexity and Lower Bounds" },
      { slug: "capstone-what-we-know-and-dont", title: "Capstone: What We Know and Don't" },
    ],
  },
  {
    slug: "simulation-and-compilation-frontiers",
    pillar: "apex",
    title: "Simulation & Compilation Frontiers",
    description:
      "Tensor networks and compilation, applied to one question: is a quantum computer worth building for a given task? The course covers matrix product states and bond dimension as a measure of entanglement, which circuits a classical computer can simulate efficiently, Clifford+T synthesis and T-count, noise-aware compilation and resource estimation for hardware graphs, and quantum chemistry from a molecule to a qubit count.",
    difficulty: "master",
    estimatedHours: 5.5,
    // `fault-tolerance-frontiers` added, and it is the one Apex→Apex edge in
    // the pillar, so it is worth saying why it earns the serialization. Two of
    // this course's lessons reach into fault tolerance and neither can be
    // rewritten around it: Clifford+T Synthesis exists *because* every T gate
    // spends one distilled magic state (its opening line is "every T gate in
    // a compiled circuit is a purchase from the magic-state factory"), and
    // When Classical Simulation Works is Gottesman-Knill, which is a statement
    // about the stabilizer group. Naming this course also covers the second
    // one for free: Fault Tolerance Frontiers reaches Error Correction & Fault
    // Tolerance (where the stabilizer formalism is introduced) through
    // Rigorous Quantum Information Theory.
    prerequisites: [
      "advanced-algorithms-and-complexity",
      "compilation-and-hybrid-algorithms",
      "fault-tolerance-frontiers",
    ],
    modules: [
      { slug: "tensor-networks-and-matrix-product-states", title: "Tensor Networks and Matrix Product States" },
      { slug: "when-classical-simulation-works", title: "When Classical Simulation Works" },
      { slug: "clifford-t-synthesis-and-resource-counting", title: "Clifford+T Synthesis and Resource Counting" },
      { slug: "noise-aware-compilation-and-resource-estimation", title: "Noise-Aware Compilation and Resource Estimation" },
      { slug: "quantum-simulation-of-molecules", title: "Quantum Simulation of Molecules" },
      { slug: "capstone-from-algorithm-to-qubit-count", title: "Capstone: From Algorithm to Qubit Count" },
    ],
  },
  {
    slug: "research-methods-and-synthesis",
    pillar: "apex",
    title: "Research Methods and Synthesis",
    description:
      "How to read a quantum computing paper: the final course in Apex, with no new physics. You learn to weigh a paper's claims against its assumptions, tell a theorem from a heuristic from a numerical result, catch a 'quantum advantage' claim that rests on a weak classical baseline, and judge what a reproducible benchmark needs. A capstone surveys the field from 'what is a qubit' to the research frontier.",
    difficulty: "master",
    estimatedHours: 6,
    prerequisites: ["algorithmic-frontiers", "fault-tolerance-frontiers", "quantum-complexity-theory", "simulation-and-compilation-frontiers"],
    modules: [
      { slug: "how-to-read-a-quantum-computing-paper", title: "How to Read a Quantum Computing Paper" },
      { slug: "distinguishing-theorem-from-heuristic", title: "Distinguishing Theorem from Heuristic" },
      { slug: "evaluating-quantum-advantage-claims", title: "Evaluating Quantum Advantage Claims" },
      { slug: "reproducing-and-designing-experiments", title: "Reproducing and Designing Experiments" },
      { slug: "capstone-the-quantum-computing-landscape-today", title: "Capstone: The Quantum Computing Landscape Today" },
    ],
  },
];

export function getPillar(slug: string): PillarInfo | undefined {
  return PILLARS.find((pillar) => pillar.slug === slug);
}

export function getCoursesByPillar(pillar: Pillar): Course[] {
  return COURSES.filter((course) => course.pillar === pillar);
}

export function getCourse(slug: string): Course | undefined {
  return COURSES.find((course) => course.slug === slug);
}
