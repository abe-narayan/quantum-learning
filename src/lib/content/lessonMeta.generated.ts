/**
 * AUTO-GENERATED — do not hand-edit.
 *
 * Produced by `node scripts/generate-lesson-registry.mjs` (`npm run
 * generate:lesson-registry`; also runs automatically before `dev`/`build`/
 * `test` via the npm lifecycle hooks). Re-run it after adding, renaming, or
 * deleting a lesson under `src/content/lessons/**` or editing a lesson's
 * `lessonMeta` export — this file is silently overwritten on the next run.
 *
 * This is the ONLY place lesson metadata is materialized for consumers
 * (`src/lib/content/lessons.ts` re-exports it). Nothing outside a lesson
 * page's own render may import a compiled `.mdx` module — that is the
 * build-memory invariant this registry exists to protect; see the generator
 * script's header.
 */
import type { LessonMetaWithSlug } from "./types";

export const LESSON_METAS: LessonMetaWithSlug[] = [
  {
    "title": "Amplitude Estimation Without Phase Estimation",
    "description": "Estimating an amplitude from plain Grover runs and maximum likelihood, with no quantum Fourier transform.",
    "course": "algorithmic-frontiers",
    "module": "amplitude-estimation-without-phase-estimation",
    "order": 4,
    "difficulty": "master",
    "estimatedMinutes": 50,
    "prerequisites": [
      "quantum-mastery/advanced-algorithms-and-complexity/phase-estimation-precision-and-qft-depth",
      "apex/algorithmic-frontiers/block-encodings-and-linear-combinations-of-unitaries"
    ],
    "objectives": [
      "Recall the original amplitude-estimation algorithm (Grover iteration + quantum phase estimation) and its query-vs-precision tradeoff, achieving Heisenberg-limited $O(1/\\epsilon)$ scaling instead of the classical $O(1/\\epsilon^2)$ Monte Carlo scaling",
      "Explain modern 'QPE-free' amplitude estimation techniques (maximum-likelihood/iterative amplitude estimation) that achieve the same asymptotic $O(1/\\epsilon)$ scaling using only Grover iterations and classical post-processing, without a QFT or large phase-estimation ancilla register",
      "Compare circuit depth/ancilla-count/coherence-time requirements of the two approaches and explain why the QPE-free version matters for near-term (NISQ-era) hardware specifically"
    ],
    "related": [
      {
        "slug": "quantum-mastery/advanced-algorithms-and-complexity/phase-estimation-precision-and-qft-depth",
        "note": "That lesson derives QPE's exact closed-form measurement probability and the QFT's $O(t^2)$ gate cost, which the algorithms here are built to avoid."
      },
      {
        "slug": "quantum-computing/quantum-algorithms-i/grovers-algorithm-amplitude-amplification",
        "note": "The Grover iterate here is that lesson's rotation by $2\\theta$, with the uniform superposition $|s\\rangle$ generalized to an arbitrary state preparation $A|0\\rangle$. The success probability $\\sin^2((2k+1)\\theta)$ carries over unchanged."
      }
    ],
    "slug": "apex/algorithmic-frontiers/amplitude-estimation-without-phase-estimation"
  },
  {
    "title": "Applications: Eigenvalues and Linear Systems",
    "searchTitle": "HHL Algorithm: Linear Systems with QSVT",
    "description": "HHL prepares a quantum state proportional to the solution of a linear system. How QSVT does it, and what you can read from that state.",
    "course": "algorithmic-frontiers",
    "module": "applications-eigenvalues-and-linear-systems",
    "order": 5,
    "difficulty": "master",
    "estimatedMinutes": 55,
    "prerequisites": [
      "apex/algorithmic-frontiers/the-quantum-singular-value-transformation"
    ],
    "objectives": [
      "State the quantum linear systems problem precisely: given a block encoding of a Hermitian matrix $A$ and a way to prepare $|b\\rangle$, produce a quantum state proportional to $A^{-1}|b\\rangle = |x\\rangle$, the solution of $Ax = b$",
      "Explain how QSVT applies a polynomial approximation to $1/x$ (suitably regularized) to realize $A^{-1}$ approximately, and why the achievable precision/query count depends on A's condition number $\\kappa$ (the ratio of largest to smallest singular value)",
      "State what the algorithm gives you and what it does not: a quantum state encoding the solution vector (useful for reading out a few global properties via further measurement), but not the classical solution vector itself, and explain why that distinction decides whether a speedup is realized in a given application"
    ],
    "related": [
      {
        "slug": "apex/algorithmic-frontiers/the-quantum-singular-value-transformation",
        "note": "QSVT applies a polynomial to a block-encoded matrix through quantum signal processing. Choosing P(x)≈c/x turns 'apply a function of A' into 'apply A⁻¹'."
      }
    ],
    "slug": "apex/algorithmic-frontiers/applications-eigenvalues-and-linear-systems"
  },
  {
    "title": "Block Encodings and Linear Combinations of Unitaries",
    "searchTitle": "Block Encoding and LCU in Quantum Computing",
    "description": "A block encoding is a larger unitary with your matrix, scaled if needed, in one corner. How LCU builds one, worked by hand for (X+Z)/2.",
    "course": "algorithmic-frontiers",
    "module": "block-encodings-and-linear-combinations-of-unitaries",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 65,
    "prerequisites": [
      "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization"
    ],
    "objectives": [
      "Define a block encoding of a matrix $A$: a unitary $U$ such that $A = \\langle 0|\\,U\\,|0\\rangle$, with the bra and ket on the ancilla, up to a normalization factor",
      "Construct the linear-combination-of-unitaries (LCU) technique explicitly: writing a target operator as $A = \\sum_i \\alpha_i U_i$ for unitaries $U_i$, and implementing it via a PREPARE + SELECT + $\\text{PREPARE}^\\dagger$ circuit",
      "Explain why block encodings are the modern 'universal input model' that Hamiltonian simulation, amplitude estimation, and linear-systems solving all now build on, replacing older, more specialized constructions"
    ],
    "related": [
      {
        "slug": "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization",
        "note": "Trotterization simulates $e^{-iHt}$ for one specific, already-unitary operator by chopping time into small commuting-ish steps; block encodings instead take an arbitrary, not-necessarily-unitary A and embed the whole thing, unapproximated, as a sub-block of a single bigger unitary, which is what lets Hamiltonian simulation itself later be re-derived as a special case (via quantum signal processing) rather than needing its own bespoke product-formula argument."
      }
    ],
    "slug": "apex/algorithmic-frontiers/block-encodings-and-linear-combinations-of-unitaries"
  },
  {
    "title": "Capstone: The Toolbox That Ate Quantum Algorithms",
    "searchTitle": "Unifying Quantum Algorithms with QSVT",
    "description": "QSVT writes Grover search, amplitude estimation, Hamiltonian simulation and linear systems as one kind of circuit. What is still hard.",
    "course": "algorithmic-frontiers",
    "module": "capstone-the-toolbox-that-ate-quantum-algorithms",
    "order": 6,
    "difficulty": "master",
    "estimatedMinutes": 55,
    "prerequisites": [
      "apex/algorithmic-frontiers/applications-eigenvalues-and-linear-systems",
      "apex/algorithmic-frontiers/amplitude-estimation-without-phase-estimation"
    ],
    "objectives": [
      "Synthesize the whole course: block encodings, QSP, and QSVT as one unified construction, and Grover's algorithm, amplitude estimation, Hamiltonian simulation, and linear-systems solving as its special cases",
      "Evaluate which of these unifications are exact equivalences, which are asymptotic-scaling matches, and where still-open algorithmic questions remain",
      "Explain what kind of new algorithmic problem a researcher would now approach by first asking 'what polynomial do I need, and can I find and apply it via QSVT'"
    ],
    "related": [
      {
        "slug": "apex/algorithmic-frontiers/the-quantum-singular-value-transformation",
        "note": "That lesson derives the QSVT machinery, one polynomial applied to every singular value of a block-encoded matrix at once. Here the same machinery, unmodified, handles search, Hamiltonian simulation and linear systems."
      }
    ],
    "slug": "apex/algorithmic-frontiers/capstone-the-toolbox-that-ate-quantum-algorithms"
  },
  {
    "title": "Quantum Signal Processing",
    "description": "How a sequence of phase angles applies a polynomial to the signal carried by one qubit.",
    "course": "algorithmic-frontiers",
    "module": "quantum-signal-processing",
    "order": 2,
    "difficulty": "master",
    "estimatedMinutes": 75,
    "prerequisites": [
      "apex/algorithmic-frontiers/block-encodings-and-linear-combinations-of-unitaries"
    ],
    "objectives": [
      "Explain the quantum signal processing (QSP) protocol: alternating a fixed 'signal' rotation $W(x)$ with tunable Z-rotations produces a single-qubit unitary whose top-left entry is a controllable polynomial $P(x)$",
      "State precisely which polynomials are achievable (real/complex, degree, parity, and boundedness constraints) and why these constraints matter",
      "Compute the resulting polynomial for a short, explicit sequence of phases by hand, and check it numerically at specific values of $x$"
    ],
    "related": [
      {
        "slug": "apex/algorithmic-frontiers/block-encodings-and-linear-combinations-of-unitaries",
        "note": "Block encoding buries an arbitrary bounded operator A in the top-left corner of some larger unitary; quantum signal processing is the one-number case, where the fixed $2\\times2$ signal rotation W(x) is itself a block encoding of x and is interleaved with tunable phases, and the polynomial this produces in x is exactly the kind of function the quantum singular value transformation applies to A's singular values by combining both constructions."
      }
    ],
    "slug": "apex/algorithmic-frontiers/quantum-signal-processing"
  },
  {
    "title": "The Quantum Singular Value Transformation",
    "searchTitle": "Quantum Singular Value Transformation (QSVT)",
    "description": "QSVT applies a polynomial to every singular value of a matrix stored inside a larger circuit. How it works, and three algorithms it covers.",
    "course": "algorithmic-frontiers",
    "module": "the-quantum-singular-value-transformation",
    "order": 3,
    "difficulty": "master",
    "estimatedMinutes": 70,
    "prerequisites": [
      "apex/algorithmic-frontiers/quantum-signal-processing"
    ],
    "objectives": [
      "Explain how QSVT lifts single-qubit Quantum Signal Processing to act on the singular values of an arbitrary block-encoded matrix, by alternating the block-encoding unitary with projector-controlled phase rotations",
      "State the key theorem, parity clause included: for a block-encoded matrix $A$ with singular value decomposition $A = \\sum_i \\sigma_i |u_i\\rangle\\langle v_i|$, QSVT with the right phases produces a block encoding of the singular value transform, $\\sum_i P(\\sigma_i) |u_i\\rangle\\langle v_i|$ for odd $P$ and $\\sum_i P(\\sigma_i) |v_i\\rangle\\langle v_i|$ for even $P$, for the same polynomial $P$ realized in single-qubit QSP, the two coinciding when $A$ is Hermitian",
      "Recover, concretely, Grover's amplitude amplification, Hamiltonian simulation, and (qualitatively) the HHL linear-systems algorithm as special cases of one construction"
    ],
    "related": [
      {
        "slug": "apex/algorithmic-frontiers/quantum-signal-processing",
        "note": "QSVT is that lesson's alternating construction, run independently for each singular value between a pair of 2D subspaces: same polynomial and same degree/parity constraints, with the phases shifted by fixed offsets, embedded in ancilla-tagged subspaces instead of applied by hand to a bare qubit."
      },
      {
        "slug": "apex/algorithmic-frontiers/block-encodings-and-linear-combinations-of-unitaries",
        "note": "The unitary U and ancilla register this lesson alternates with $U^\\dagger$ and phase rotations are exactly that lesson's block encoding and its $|0\\rangle$-ancilla subspace. QSVT is what you can do once a matrix is block-encoded, not a substitute for encoding it."
      }
    ],
    "slug": "apex/algorithmic-frontiers/the-quantum-singular-value-transformation"
  },
  {
    "title": "Capstone: Resource Estimation for a Real Algorithm",
    "searchTitle": "Quantum Resource Estimation, Step by Step",
    "description": "Resource estimation counts the physical qubits a circuit needs to run reliably. Done for one small circuit, from error budget to total.",
    "course": "fault-tolerance-frontiers",
    "module": "capstone-resource-estimation-for-a-real-algorithm",
    "order": 6,
    "difficulty": "master",
    "estimatedMinutes": 60,
    "prerequisites": [
      "apex/fault-tolerance-frontiers/lattice-surgery",
      "apex/fault-tolerance-frontiers/the-threshold-theorem"
    ],
    "objectives": [
      "Combine every ingredient of this course, code distance/logical error rate, magic-state distillation cost, and lattice-surgery gate overhead, into one complete physical-resource estimate for a small, concrete toy algorithm",
      "Show explicitly how the required code distance depends on the algorithm's total gate count and target overall success probability",
      "State which parts of a real resource estimate (like those published for Shor's algorithm factoring cryptographically-relevant numbers) are well-established methodology versus which numbers are sensitive to architecture-specific assumptions",
      "Work out what fraction of the final qubit count the magic-state factory claims in this toy estimate, and what sets that share"
    ],
    "related": [
      {
        "slug": "apex/fault-tolerance-frontiers/magic-states-and-distillation",
        "note": "This capstone reuses that lesson's 15-to-1 distillation output-error formula $p_{\\text{out}} = 35\\,p_{\\text{in}}^3$ directly, and computes how much of the machine a factory takes for one toy circuit."
      },
      {
        "slug": "quantum-mastery/advanced-algorithms-and-complexity/capstone-what-scale-actually-requires",
        "note": "A synthesis of the three walls (noise, depth, readout) that this lesson's counted estimate puts numbers on for one algorithm."
      }
    ],
    "slug": "apex/fault-tolerance-frontiers/capstone-resource-estimation-for-a-real-algorithm"
  },
  {
    "title": "Decoding Surface Codes",
    "searchTitle": "Surface Code Decoding with Matching (MWPM)",
    "description": "A decoder picks a correction from the checks that flagged. Minimum-weight perfect matching by hand, with a case where it can fail.",
    "course": "fault-tolerance-frontiers",
    "module": "decoding-surface-codes",
    "order": 2,
    "difficulty": "master",
    "estimatedMinutes": 80,
    "prerequisites": [
      "apex/fault-tolerance-frontiers/surface-codes-in-depth"
    ],
    "objectives": [
      "Explain the decoding problem: given a syndrome (which stabilizers flagged), infer the most likely physical error and correct it, and why this is fundamentally a graph-matching problem for the surface code",
      "Describe minimum-weight perfect matching (MWPM) decoding explicitly: syndrome defects as graph vertices, edge weights from error probabilities, and a matching that pairs defects via plausible error chains",
      "State and interpret the empirical/numerical relationship between code distance $d$ and logical error rate: exponential suppression below threshold, $p_L \\sim (p/p_{\\text{th}})^{(d+1)/2}$, and explain precisely what 'threshold' means operationally"
    ],
    "related": [
      {
        "slug": "apex/fault-tolerance-frontiers/surface-codes-in-depth",
        "note": "That lesson built the lattice and the two stabilizer types. Their defect pairs are what the decoding graph is made of, and matching adds an algorithm for reading the syndrome with no new physics."
      },
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/syndrome-measurement-and-the-recovery-map",
        "note": "The general recovery procedure there (measure, look up, correct) used a small lookup table because the 3-qubit code's syndrome space was tiny; MWPM is what 'look up the syndrome' has to become once the syndrome space is combinatorially large."
      }
    ],
    "slug": "apex/fault-tolerance-frontiers/decoding-surface-codes"
  },
  {
    "title": "Lattice Surgery",
    "searchTitle": "Lattice Surgery: CNOT on Surface Codes",
    "description": "How merging and splitting two surface-code patches gives a logical CNOT.",
    "course": "fault-tolerance-frontiers",
    "module": "lattice-surgery",
    "order": 3,
    "difficulty": "master",
    "estimatedMinutes": 65,
    "prerequisites": [
      "apex/fault-tolerance-frontiers/surface-codes-in-depth"
    ],
    "objectives": [
      "Explain why applying a transversal (physical-qubit-by-physical-qubit) two-qubit gate between two separate surface-code patches is not generally possible, motivating an alternative logical two-qubit gate mechanism",
      "Describe the lattice-surgery merge operation: temporarily measuring a new set of joint stabilizers along the boundary between two patches to fuse them into one larger patch, and the corresponding split operation to separate them again",
      "Assemble a full logical CNOT from a sequence of merge/split operations between two logical qubits' patches: a logical $ZZ$ measurement, an ancilla patch, and classically-controlled Pauli corrections"
    ],
    "related": [
      {
        "slug": "apex/fault-tolerance-frontiers/surface-codes-in-depth",
        "note": "The lattice convention is the same (vertex Z-type and face X-type stabilizers, plus the rough/smooth boundary classification where $X_L$ and $Z_L$ strings terminate), and surgery only adds or removes stabilizers along one of those boundaries."
      },
      {
        "slug": "quantum-mastery/quantum-information-theory/rigorous-teleportation-and-superdense-coding",
        "note": "The logical CNOT built here from an ancilla patch, two joint measurements, and classically-controlled Pauli corrections is structurally the same gate-teleportation gadget that lesson made rigorous at the single-qubit level, just running one level up, on entire code patches instead of bare physical qubits."
      }
    ],
    "slug": "apex/fault-tolerance-frontiers/lattice-surgery"
  },
  {
    "title": "Magic States and Distillation",
    "searchTitle": "Magic State Distillation and the T Gate",
    "description": "Why fault-tolerant T gates need specially prepared states, and the 15-to-1 protocol that cleans them up.",
    "course": "fault-tolerance-frontiers",
    "module": "magic-states-and-distillation",
    "order": 4,
    "difficulty": "master",
    "estimatedMinutes": 65,
    "prerequisites": [
      "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
      "apex/fault-tolerance-frontiers/surface-codes-in-depth",
      "apex/fault-tolerance-frontiers/lattice-surgery"
    ],
    "objectives": [
      "State the Gottesman-Knill theorem precisely: circuits that start from computational-basis states and use only Clifford gates (H, S, CNOT) and Pauli measurements can be efficiently simulated classically, so Clifford gates alone are not universal for quantum computation, however fault-tolerantly you implement them",
      "Explain why the surface code admits fault-tolerant Clifford operations (CNOT via lattice surgery, S and H by less direct routes) but not a fault-tolerant transversal T gate, and state precisely what the Eastin-Knill no-go theorem does and does not forbid",
      "Describe magic-state injection and distillation: preparing many noisy copies of a 'magic state' (e.g. the $T$-state $|T\\rangle = (|0\\rangle + e^{i\\pi/4}|1\\rangle)/\\sqrt{2}$) and using a Clifford-only circuit plus post-selection to purify fewer, higher-fidelity copies, exponentially suppressing error with each distillation round"
    ],
    "related": [
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
        "note": "That capstone cited hundreds-to-thousands of physical qubits per logical qubit and pointed to a separate block of qubits for non-Clifford gates; this lesson opens that block, the magic-state factory, and shows what it costs."
      }
    ],
    "slug": "apex/fault-tolerance-frontiers/magic-states-and-distillation"
  },
  {
    "title": "Surface Codes in Depth",
    "searchTitle": "Distance-3 Surface Code and Its Stabilizers",
    "description": "A surface code stores a logical qubit in a grid of physical qubits. An unrotated distance-3 patch, with its checks and logical operators.",
    "course": "fault-tolerance-frontiers",
    "module": "surface-codes-in-depth",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 70,
    "prerequisites": [
      "quantum-mastery/quantum-information-theory/css-codes-and-the-general-stabilizer-formalism",
      "quantum-computing/error-correction-and-fault-tolerance/surface-codes-a-conceptual-introduction"
    ],
    "objectives": [
      "Construct the surface code's 2D qubit lattice explicitly: data qubits on edges, $Z$-type stabilizers on vertices and $X$-type stabilizers on faces, and verify that a small patch's stabilizers all commute",
      "Identify the code's logical X and Z operators as strings of Pauli operators running between opposite boundaries, and explain why the code distance equals the minimum such string length",
      "Compute the exact number of data qubits, stabilizer generators and logical qubits for a small surface-code patch, and state how each depends on the distance $d$"
    ],
    "related": [
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/surface-codes-a-conceptual-introduction",
        "note": "That lesson's $3\\times3$-vertex picture (Z on vertices, X on faces, both weight 4) is the convention used here, now with boundaries, qubit labels and a commutation check done by hand."
      },
      {
        "slug": "quantum-mastery/quantum-information-theory/css-codes-and-the-general-stabilizer-formalism",
        "note": "The surface code is a CSS code, and the X/Z commutation check here is the mod-2 rule on $g\\cdot h$ proved there, applied to a 2D lattice where that lesson used the Hamming code's parity-check rows."
      }
    ],
    "slug": "apex/fault-tolerance-frontiers/surface-codes-in-depth"
  },
  {
    "title": "The Threshold Theorem",
    "searchTitle": "The Quantum Threshold Theorem",
    "description": "Below a certain error rate per gate, error correction can make a long quantum computation as reliable as you like. Shown by concatenation.",
    "course": "fault-tolerance-frontiers",
    "module": "the-threshold-theorem",
    "order": 5,
    "difficulty": "master",
    "estimatedMinutes": 65,
    "prerequisites": [
      "apex/fault-tolerance-frontiers/decoding-surface-codes",
      "apex/fault-tolerance-frontiers/magic-states-and-distillation"
    ],
    "objectives": [
      "State the quantum threshold theorem precisely: if the physical error rate per gate/timestep is below a constant threshold $p_{\\text{th}}$, an arbitrarily long quantum computation can be run with arbitrarily small logical error probability, at only polylogarithmic overhead in circuit size",
      "Explain the concatenated-code proof strategy at a conceptual level: nesting a code inside itself reduces the effective error rate at each level as $(p/p_{\\text{th}})^2$-like, and iterating enough levels drives the error arbitrarily low",
      "Contrast the concatenated-code threshold argument with the surface-code/topological threshold argument from the prerequisite lesson, and state what is rigorously proven versus what is a well-supported numerical/heuristic estimate for real architectures"
    ],
    "related": [
      {
        "slug": "apex/fault-tolerance-frontiers/decoding-surface-codes",
        "note": "That lesson's numerical, decoder-specific surface-code threshold estimate is the 'realistic but not fully rigorous' counterpart this lesson's proven-but-pessimistic concatenated threshold is contrasted against."
      },
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
        "note": "The qualitative version of this result, with the surface-code numbers that motivate asking for a proof."
      }
    ],
    "slug": "apex/fault-tolerance-frontiers/the-threshold-theorem"
  },
  {
    "title": "Capstone: What We Know and Don't",
    "searchTitle": "Quantum Complexity: Proven, Conjectured, Open",
    "description": "What quantum complexity theory has proven, what it conjectures and what is still open.",
    "course": "quantum-complexity-theory",
    "module": "capstone-what-we-know-and-dont",
    "order": 5,
    "difficulty": "master",
    "estimatedMinutes": 90,
    "prerequisites": [
      "apex/quantum-complexity-theory/the-local-hamiltonian-problem",
      "apex/quantum-complexity-theory/query-complexity-and-lower-bounds"
    ],
    "objectives": [
      "Sort the course's results into proven, conjectured and open",
      "Say what a quantum supremacy experiment such as random circuit sampling does and doesn't establish",
      "Place a new claim about quantum computing in one of those three tiers",
      "Place the NLTS theorem and classical verification of quantum computation on that map, and say which tier each moved"
    ],
    "related": [
      {
        "slug": "apex/quantum-complexity-theory/complexity-classes-p-np-and-bqp",
        "note": "That lesson first drew the proven/conjectured/open line for P, NP, and BQP specifically; this capstone widens that same three-way distinction to everything the rest of the course added (QMA, Local Hamiltonian, query lower bounds) and to experimental claims like random circuit sampling."
      }
    ],
    "slug": "apex/quantum-complexity-theory/capstone-what-we-know-and-dont"
  },
  {
    "title": "Complexity Classes: P, NP, and BQP",
    "searchTitle": "P, NP and BQP: Definitions and Relations",
    "description": "BQP is the class of decision problems a quantum computer solves efficiently with a small error. Where it sits among P, NP and PSPACE.",
    "course": "quantum-complexity-theory",
    "module": "complexity-classes-p-np-and-bqp",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 65,
    "prerequisites": [
      "quantum-mastery/advanced-algorithms-and-complexity/bqp-and-oracle-complexity"
    ],
    "objectives": [
      "Define P, NP, and BQP precisely as classes of decision problems (with the standard error-bounded/verifier definitions), and state the known containment relationships ($\\mathsf{P}\\subseteq\\mathsf{BQP}$, $\\mathsf{P}\\subseteq\\mathsf{NP}$, $\\mathsf{BQP}\\subseteq\\mathsf{PSPACE}$)",
      "Say what is known about '$\\mathsf{NP}\\subseteq\\mathsf{BQP}$?' and '$\\mathsf{BQP}\\subseteq\\mathsf{NP}$?', and what a positive/negative resolution of each would mean",
      "State Shor's algorithm's complexity-theoretic status: it puts an integer-factoring problem in BQP with no known classical polynomial algorithm",
      "Does Shor's algorithm prove $\\mathsf{P} \\ne \\mathsf{BQP}$? Give the reason, and say what the algorithm tells us about NP-complete problems"
    ],
    "related": [
      {
        "slug": "quantum-mastery/advanced-algorithms-and-complexity/bqp-and-oracle-complexity",
        "note": "That lesson builds BQP's formal bounded-error, polynomial-time-uniform circuit definition and its majority-vote amplification argument from scratch. Here the same class is placed among P, NP, and PSPACE."
      }
    ],
    "slug": "apex/quantum-complexity-theory/complexity-classes-p-np-and-bqp"
  },
  {
    "title": "QMA and Quantum Verification",
    "searchTitle": "QMA Complexity Class and Quantum Verification",
    "description": "QMA is the quantum version of NP: a quantum computer checks a proof that is a quantum state. Why it contains NP and lies inside PSPACE.",
    "course": "quantum-complexity-theory",
    "module": "qma-and-quantum-verification",
    "order": 2,
    "difficulty": "master",
    "estimatedMinutes": 75,
    "prerequisites": [
      "apex/quantum-complexity-theory/complexity-classes-p-np-and-bqp"
    ],
    "objectives": [
      "Define QMA precisely: decision problems where a yes instance has a polynomial-size quantum state (the 'quantum witness') that a polynomial-time quantum verifier circuit accepts with probability $\\ge 2/3$, while every witness for a NO instance is accepted with probability $\\le 1/3$",
      "Explain the completeness-soundness gap and why it can be amplified (via parallel repetition, with care taken over how many repetitions are needed and why naive intuition about independent trials needs adjustment for quantum witnesses)",
      "State the known containment $\\mathsf{NP}\\subseteq\\mathsf{QMA}\\subseteq\\mathsf{PSPACE}$, and explain conceptually why a quantum witness could plausibly be more powerful than a classical NP witness for some problems"
    ],
    "related": [
      {
        "slug": "apex/quantum-complexity-theory/complexity-classes-p-np-and-bqp",
        "note": "That lesson defines BQP as the quantum analogue of BPP (a decider with no help); this lesson defines QMA as the quantum analogue of NP (a decider with an untrustworthy, all-powerful helper), reusing the same 2/3-vs-1/3 bounded-error convention and the same Chernoff-Hoeffding amplification citation, but now applied to a witness that can't be re-read for free."
      }
    ],
    "slug": "apex/quantum-complexity-theory/qma-and-quantum-verification"
  },
  {
    "title": "Query Complexity and Lower Bounds",
    "searchTitle": "Grover's Algorithm Is Optimal: Lower Bounds",
    "description": "Two ways to prove that no quantum algorithm searches faster than Grover's: adversaries and polynomials.",
    "course": "quantum-complexity-theory",
    "module": "query-complexity-and-lower-bounds",
    "order": 4,
    "difficulty": "master",
    "estimatedMinutes": 75,
    "prerequisites": [
      "apex/quantum-complexity-theory/complexity-classes-p-np-and-bqp"
    ],
    "objectives": [
      "Explain the query (black-box) model, where only oracle calls are counted, and why lower bounds can be proved in it",
      "Use Ambainis' adversary method to compute a lower bound for unstructured search",
      "Reach the same bound with the polynomial method, and say what a second, independent proof adds"
    ],
    "related": [
      {
        "slug": "quantum-mastery/advanced-algorithms-and-complexity/bqp-and-oracle-complexity",
        "note": "That lesson's BBBV proof sketch used the 'hybrid method' (comparing an algorithm's state against a no-marked-item baseline) to get Ω(√N). This lesson develops the more general adversary method (which may weigh any pairs of inputs with different answers, not only pairs that include a no-marked-item baseline, although unstructured search uses exactly those) and an entirely independent polynomial method, both confirming the identical bound."
      }
    ],
    "slug": "apex/quantum-complexity-theory/query-complexity-and-lower-bounds"
  },
  {
    "title": "The Local Hamiltonian Problem",
    "searchTitle": "The Local Hamiltonian Problem Is QMA-Complete",
    "description": "Finding a ground-state energy as a decision problem, and why it is as hard as anything in QMA.",
    "course": "quantum-complexity-theory",
    "module": "the-local-hamiltonian-problem",
    "order": 3,
    "difficulty": "master",
    "estimatedMinutes": 80,
    "prerequisites": [
      "apex/quantum-complexity-theory/qma-and-quantum-verification",
      "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization"
    ],
    "objectives": [
      "State the k-Local Hamiltonian problem precisely: given a Hamiltonian H = sum of terms each acting on at most k qubits, decide whether its ground-state energy is below a or above b (with b-a at least inverse-polynomial), promised one of the two holds",
      "Explain why this problem is naturally in QMA (the ground state itself is a natural quantum witness) and sketch, at a conceptual level, Kitaev's QMA-hardness construction via a 'history state' encoding a verification circuit's execution",
      "Trace the precise sequence of hardness results (5-local, then 2-local, then physically-motivated model-specific results like 2D nearest-neighbor spin lattices) and what each successive tightening actually establishes"
    ],
    "related": [
      {
        "slug": "apex/quantum-complexity-theory/qma-and-quantum-verification",
        "note": "That lesson closed by noting a many-body ground state has no known compact classical encoding yet is the right size to serve as a QMA witness; this lesson turns that observation into a QMA-membership proof for Local Hamiltonian and completes the picture with Kitaev's QMA-hardness construction, the quantum analogue of that lesson's own NP-completeness intuition."
      },
      {
        "slug": "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization",
        "note": "That lesson's Trotter-Suzuki machinery is what a verifier would need to simulate evolution under the full Hamiltonian $H = \\sum_i H_i$; this lesson's QMA-verification argument sidesteps that need entirely by estimating each k-qubit term $H_i$ on its own, showing that it is the local structure of H, not general simulability, that makes Local Hamiltonian efficiently verifiable."
      }
    ],
    "slug": "apex/quantum-complexity-theory/the-local-hamiltonian-problem"
  },
  {
    "title": "Capstone: The Quantum Computing Landscape Today",
    "searchTitle": "The State of Quantum Computing",
    "description": "From the postulates to the research frontier: what has been proven, what has good evidence and what is open.",
    "course": "research-methods-and-synthesis",
    "module": "capstone-the-quantum-computing-landscape-today",
    "order": 5,
    "difficulty": "master",
    "estimatedMinutes": 90,
    "prerequisites": [
      "apex/research-methods-and-synthesis/reproducing-and-designing-experiments",
      "apex/fault-tolerance-frontiers/capstone-resource-estimation-for-a-real-algorithm"
    ],
    "objectives": [
      "Trace one account from the postulates of quantum mechanics through algorithms, hardware, error correction, complexity theory and research methods",
      "Give a current, calibrated map of the quantum computing field's actual state: what is built, what is proven, what is believed, and what remains open",
      "Say what you can now check in a new claim about quantum computing"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/classical-to-quantum/the-postulates-of-quantum-mechanics",
        "note": "The four postulates stated there (state, observable, measurement, evolution) are what the state-of-the-field table here is still about: a physical qubit realizes postulate 1, a logical qubit's syndrome measurement realizes postulate 3, a fault-tolerant gate realizes postulate 4. Nothing since has replaced them; everything since is what it takes to engineer and reason about them at scale."
      }
    ],
    "slug": "apex/research-methods-and-synthesis/capstone-the-quantum-computing-landscape-today"
  },
  {
    "title": "Distinguishing Theorem from Heuristic",
    "searchTitle": "Theorem vs Heuristic in Quantum Computing",
    "description": "Four questions that sort a claim into theorem, heuristic, conjecture or open problem.",
    "course": "research-methods-and-synthesis",
    "module": "distinguishing-theorem-from-heuristic",
    "order": 2,
    "difficulty": "master",
    "estimatedMinutes": 75,
    "prerequisites": [
      "apex/research-methods-and-synthesis/how-to-read-a-quantum-computing-paper",
      "apex/quantum-complexity-theory/capstone-what-we-know-and-dont"
    ],
    "objectives": [
      "Build an explicit checklist for classifying a claim as a proven theorem, a numerically/empirically supported heuristic, or a conjecture, using specific real examples from the earlier courses",
      "Explain why some important, widely-used quantum algorithms (e.g. QAOA's real-world performance) rest on heuristic/numerical evidence rather than proven worst-case guarantees, and why this doesn't make them worthless",
      "Practice applying the checklist to several specific claims, correctly classifying each and stating what additional evidence (if any) would be needed to upgrade a heuristic to a theorem"
    ],
    "related": [
      {
        "slug": "apex/quantum-complexity-theory/capstone-what-we-know-and-dont",
        "note": "That capstone sorts complexity-class questions (P vs. NP, BQP vs. NP, random circuit sampling) into proven, strongly-evidenced conjecture and open. Here the middle tier splits into well-supported heuristic and conjecture, two kinds of unproven claim with evidence, and the checklist covers any quantum-computing claim."
      }
    ],
    "slug": "apex/research-methods-and-synthesis/distinguishing-theorem-from-heuristic"
  },
  {
    "title": "Evaluating Quantum Advantage Claims",
    "description": "Five questions to ask of a quantum advantage headline: which task, which classical baseline, which assumptions.",
    "course": "research-methods-and-synthesis",
    "module": "evaluating-quantum-advantage-claims",
    "order": 3,
    "difficulty": "master",
    "estimatedMinutes": 60,
    "prerequisites": [
      "apex/research-methods-and-synthesis/distinguishing-theorem-from-heuristic",
      "apex/simulation-and-compilation-frontiers/when-classical-simulation-works"
    ],
    "objectives": [
      "Build an explicit checklist for evaluating a 'quantum advantage/supremacy' claim: what specific task was solved, what specific classical baseline was compared against, was that baseline actually the best known classical approach, and what complexity-theoretic assumption (if any) underlies the claimed classical hardness",
      "Apply the checklist to the real, well-documented history of quantum advantage claims being challenged or narrowed by improved classical algorithms, correctly identifying what this pattern does and doesn't mean about the field's validity",
      "Explain the distinction between a quantum advantage claim for a specifically-engineered task versus for a useful computational problem, and why this distinction matters for evaluating real-world impact"
    ],
    "related": [
      {
        "slug": "apex/simulation-and-compilation-frontiers/when-classical-simulation-works",
        "note": "Its two routes to efficient classical simulation, Gottesman-Knill/stabilizer structure and bounded bond-dimension/entanglement growth, are the structural checks that question 4 asks a claimed-hard task to survive."
      },
      {
        "slug": "quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage",
        "note": "The earlier, smaller case: query-complexity separations for Deutsch-Jozsa and Grover, with the promise and optimality caveats made explicit."
      }
    ],
    "slug": "apex/research-methods-and-synthesis/evaluating-quantum-advantage-claims"
  },
  {
    "title": "How to Read a Quantum Computing Paper",
    "description": "An order for reading a paper, and how to check what it claims for yourself.",
    "course": "research-methods-and-synthesis",
    "module": "how-to-read-a-quantum-computing-paper",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 75,
    "prerequisites": [
      "apex/algorithmic-frontiers/capstone-the-toolbox-that-ate-quantum-algorithms"
    ],
    "objectives": [
      "Identify the standard structural anatomy of a quantum-computing research paper (abstract's actual claim, the precise theorem/result statement, the assumptions/model section, numerical results vs. proven bounds, and the limitations/discussion section) and what to look for in each",
      "Distinguish a paper's precise technical claim from its abstract's more casually-worded framing, using a worked practice example",
      "Spot the common places where a paper's own abstract or introduction can (even unintentionally) oversell a result relative to its actual, precisely-stated theorem or numerical finding"
    ],
    "related": [
      {
        "slug": "apex/algorithmic-frontiers/capstone-the-toolbox-that-ate-quantum-algorithms",
        "note": "That capstone calls recognizing a block encoding or a QSVT construction in a paper a durable research-reading skill. The reading strategy here is general, and its worked claim is about an oracle separation."
      }
    ],
    "slug": "apex/research-methods-and-synthesis/how-to-read-a-quantum-computing-paper"
  },
  {
    "title": "Reproducing and Designing Experiments",
    "searchTitle": "Shots and Error Bars in Quantum Experiments",
    "description": "A measured probability has an error bar that shrinks as you take more shots. How to compute it, and what a repeatable result must report.",
    "course": "research-methods-and-synthesis",
    "module": "reproducing-and-designing-experiments",
    "order": 4,
    "difficulty": "master",
    "estimatedMinutes": 55,
    "prerequisites": [
      "apex/research-methods-and-synthesis/evaluating-quantum-advantage-claims"
    ],
    "objectives": [
      "Identify the components a real quantum-computing experimental claim needs to be reproducible: exact circuit specification, exact hardware/simulator and its calibration data, exact classical post-processing/error-mitigation pipeline, and statistical uncertainty reporting",
      "Explain why statistical/sampling noise (shot noise) requires a stated number of circuit repetitions and confidence interval, not just a single reported number, and compute a concrete example",
      "Design a small, well-specified benchmark experiment for a specific claim (reusing the earlier QAOA Max-Cut example) that would meaningfully test it, stating explicitly what result would confirm vs. refute the claim"
    ],
    "related": [
      {
        "slug": "apex/research-methods-and-synthesis/evaluating-quantum-advantage-claims",
        "note": "That lesson checked whether a claim's classical baseline was fair. The other check is whether the claim is reproducible and statistically well-supported at all. A claim needs to pass both before it is worth believing."
      }
    ],
    "slug": "apex/research-methods-and-synthesis/reproducing-and-designing-experiments"
  },
  {
    "title": "Capstone: From Algorithm to Qubit Count",
    "searchTitle": "From Algorithm to Physical Qubit Count",
    "description": "An algorithm's physical qubits, estimated in four stages: classical check, T gates, routing, error correction. Done for a toy circuit.",
    "course": "simulation-and-compilation-frontiers",
    "module": "capstone-from-algorithm-to-qubit-count",
    "order": 6,
    "difficulty": "master",
    "estimatedMinutes": 70,
    "prerequisites": [
      "apex/simulation-and-compilation-frontiers/noise-aware-compilation-and-resource-estimation",
      "apex/simulation-and-compilation-frontiers/quantum-simulation-of-molecules",
      "apex/fault-tolerance-frontiers/capstone-resource-estimation-for-a-real-algorithm"
    ],
    "objectives": [
      "Combine every ingredient of this course (classical-simulability boundary, T-count synthesis, routing/noise-aware compilation) with the Fault Tolerance Frontiers course's own resource-estimation methodology into one complete, end-to-end pipeline",
      "Walk a small toy molecular-simulation problem through every stage of this pipeline: algorithm gate count → T-count via synthesis → routing overhead → fault-tolerant physical-qubit estimate",
      "State which parts of this pipeline are well-established engineering practice and where active research uncertainty remains",
      "Check first whether the circuit is classically simulable at all, and recognize that a negative answer at that stage makes every later stage moot"
    ],
    "related": [
      {
        "slug": "apex/simulation-and-compilation-frontiers/quantum-simulation-of-molecules",
        "note": "States the molecular problem and quotes published estimates. Here an invented toy Trotterized time-evolution circuit for such a Hamiltonian is pushed through synthesis, routing and fault tolerance to a qubit count."
      },
      {
        "slug": "apex/fault-tolerance-frontiers/capstone-resource-estimation-for-a-real-algorithm",
        "note": "The four-step error-budget → code-distance → distillation → qubit-count methodology derived and worked there is reused here unchanged, applied to this course's own gate counts instead of that lesson's stand-alone $N_T$, $N_2$ pair."
      }
    ],
    "slug": "apex/simulation-and-compilation-frontiers/capstone-from-algorithm-to-qubit-count"
  },
  {
    "title": "Clifford+T Synthesis and Resource Counting",
    "searchTitle": "Clifford+T Synthesis and Solovay-Kitaev",
    "description": "Approximating a rotation with Clifford and T gates, and how the choice of algorithm sets the T count.",
    "course": "simulation-and-compilation-frontiers",
    "module": "clifford-t-synthesis-and-resource-counting",
    "order": 3,
    "difficulty": "master",
    "estimatedMinutes": 50,
    "prerequisites": [
      "quantum-software/compilation-and-hybrid-algorithms/gate-decomposition",
      "apex/fault-tolerance-frontiers/magic-states-and-distillation"
    ],
    "objectives": [
      "Explain why T-count (the number of T gates in a Clifford+T circuit) is the dominant resource metric for fault-tolerant algorithm cost, directly connecting to the magic-state-distillation prerequisite's finding that magic-state factories are a major cost",
      "State the Solovay-Kitaev theorem precisely: any single-qubit unitary can be approximated to precision $\\epsilon$ by a sequence of $O(\\log^c(1/\\epsilon))$ gates from a fixed universal gate set, for some constant $c$ (historically $c$ around 2-4 depending on the specific algorithm variant), and explain what this guarantees and what it doesn't",
      "Distinguish Solovay-Kitaev-style generic synthesis from number-theoretic exact/near-optimal synthesis algorithms (e.g. the Ross-Selinger algorithm for single-qubit Z-rotations) that achieve provably optimal or near-optimal T-count for specific useful gate families, and explain why the distinction matters practically"
    ],
    "related": [
      {
        "slug": "quantum-software/compilation-and-hybrid-algorithms/gate-decomposition",
        "note": "Verifies exact decompositions like $H=R_y(\\pi/2)R_z(\\pi)$, up to a global phase, to machine precision. A Clifford+T decomposition of a generic rotation can never be exact, so the question here is the length of the best approximate sequence, and the tradeoff behind that word 'best'."
      },
      {
        "slug": "apex/fault-tolerance-frontiers/magic-states-and-distillation",
        "note": "Every T gate consumes one expensively distilled magic state, so T-count sets the fault-tolerant cost. The compiler's question is how few of them a circuit needs."
      }
    ],
    "slug": "apex/simulation-and-compilation-frontiers/clifford-t-synthesis-and-resource-counting"
  },
  {
    "title": "Noise-Aware Compilation and Resource Estimation",
    "searchTitle": "Noise-Aware Compilation and SWAP Overhead",
    "description": "Noise-aware compilation uses each coupler's measured error rate to choose which physical qubits to use. Worked on a four-qubit chain.",
    "course": "simulation-and-compilation-frontiers",
    "module": "noise-aware-compilation-and-resource-estimation",
    "order": 4,
    "difficulty": "master",
    "estimatedMinutes": 45,
    "prerequisites": [
      "quantum-software/compilation-and-hybrid-algorithms/quantum-compilation-and-transpilation",
      "apex/simulation-and-compilation-frontiers/clifford-t-synthesis-and-resource-counting"
    ],
    "objectives": [
      "Explain qubit routing and SWAP overhead precisely: mapping a circuit's logical two-qubit gates onto a real device's limited connectivity graph, and computing the SWAP-gate overhead for a specific concrete circuit and device topology",
      "Judge why noise-aware compilation (choosing among multiple valid circuit compilations based on which specific physical qubits/gates have the lowest measured error rates, not just gate count) can meaningfully change a circuit's expected success probability on real, non-uniform hardware",
      "Combine gate count, routing overhead, and per-gate error rates into a single estimated circuit success probability for a concrete small example, synthesizing this course's compilation threads into one number an experimentalist would care about"
    ],
    "related": [
      {
        "slug": "quantum-software/compilation-and-hybrid-algorithms/quantum-compilation-and-transpilation",
        "note": "Its swap-overhead formula, 2(d-1) per non-adjacent gate, is applied here to a 4-logical-qubit routing problem and combined with non-uniform per-coupler error rates to give a success probability."
      }
    ],
    "slug": "apex/simulation-and-compilation-frontiers/noise-aware-compilation-and-resource-estimation"
  },
  {
    "title": "Quantum Simulation of Molecules",
    "description": "How electrons in a molecule are written on qubits with the Jordan-Wigner transformation, and what VQE and phase estimation each promise.",
    "course": "simulation-and-compilation-frontiers",
    "module": "quantum-simulation-of-molecules",
    "order": 5,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization"
    ],
    "objectives": [
      "State the electronic structure problem precisely: finding the ground-state energy of a molecular Hamiltonian (electrons in the Coulomb field of fixed nuclei, the Born-Oppenheimer approximation), and explain why this is believed classically hard for some strongly correlated molecules",
      "Explain the second-quantized molecular Hamiltonian and the Jordan-Wigner transformation for mapping fermionic creation/annihilation operators to qubit Pauli operators, verifying the mapping preserves the fermionic anticommutation relations on a small explicit example",
      "Weigh the two main quantum algorithmic approaches, VQE (variational, NISQ-friendly) and quantum phase estimation (fault-tolerant, asymptotically superior), and state, with real numbers where possible, the qubit/gate-count scale needed for classically-hard, chemically-significant molecules"
    ],
    "related": [
      {
        "slug": "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization",
        "note": "Its first-order Trotter product formula and error bound give the circuit cost of the phase-estimation approach: 'simulate $e^{-iHt}$' here means running those Trotter steps on the Jordan-Wigner-mapped molecular Hamiltonian."
      },
      {
        "slug": "quantum-software/compilation-and-hybrid-algorithms/variational-algorithm-implementation",
        "note": "Its ansatz circuit and grid-search optimizer are the near-term route, VQE, applied here to the Jordan-Wigner-mapped molecular Hamiltonian."
      },
      {
        "slug": "quantum-computing/quantum-algorithms-ii/vqe-a-worked-toy-example",
        "note": "A toy VQE run with an exact answer to compare against, before the molecular Hamiltonians here."
      }
    ],
    "slug": "apex/simulation-and-compilation-frontiers/quantum-simulation-of-molecules"
  },
  {
    "title": "Tensor Networks and Matrix Product States",
    "searchTitle": "Matrix Product States and Tensor Networks",
    "description": "A matrix product state writes a many-qubit state as a chain of small tensors. How to build one by SVD, and when it stays small.",
    "course": "simulation-and-compilation-frontiers",
    "module": "tensor-networks-and-matrix-product-states",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 55,
    "prerequisites": [
      "quantum-software/simulating-quantum-systems/tensor-network-methods"
    ],
    "objectives": [
      "Construct the matrix product state (MPS) decomposition of an n-qubit state explicitly via repeated singular value decomposition (SVD), and define bond dimension precisely as the number of singular values kept at each cut",
      "Prove, on a worked example, that a state's bond dimension across a given cut equals exactly the Schmidt rank of that bipartition, connecting directly to entanglement entropy across that cut",
      "Explain the area law for ground states of gapped, local 1D Hamiltonians (entanglement entropy across any cut is bounded, not growing with system size), and why entropy bounds bond dimension only from below, so that what makes an efficient MPS possible is the fast singular-value decay behind the law, giving a truncated bond dimension polynomial in $n$ and $1/\\varepsilon$ rather than a cap on the exact Schmidt rank"
    ],
    "related": [
      {
        "slug": "quantum-software/simulating-quantum-systems/tensor-network-methods",
        "note": "It says bond dimension controls how much entanglement a tensor network can capture, without the SVD that defines it. Here the SVD construction is carried out, and GHZ comes to bond dimension 2."
      },
      {
        "slug": "quantum-mastery/quantum-shannon-theory/entanglement-distillation-and-typical-subspaces",
        "note": "Its typical-subspace argument uses the same bipartite Schmidt decomposition, applied to n identical copies of a state instead of n distinct sites, and its distillation rate is the entanglement entropy per copy, the quantity found here for one cut of GHZ."
      }
    ],
    "slug": "apex/simulation-and-compilation-frontiers/tensor-networks-and-matrix-product-states"
  },
  {
    "title": "When Classical Simulation Works",
    "searchTitle": "Gottesman-Knill Theorem: Classical Simulation",
    "description": "Two reasons an ordinary computer can follow a quantum circuit: Clifford gates and little entanglement.",
    "course": "simulation-and-compilation-frontiers",
    "module": "when-classical-simulation-works",
    "order": 2,
    "difficulty": "master",
    "estimatedMinutes": 80,
    "prerequisites": [
      "apex/simulation-and-compilation-frontiers/tensor-networks-and-matrix-product-states",
      "quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics"
    ],
    "objectives": [
      "State the Gottesman-Knill theorem precisely: stabilizer circuits (Clifford gates + Pauli measurements, starting from a computational-basis state) admit an efficient classical simulation algorithm, polynomial in qubit count and circuit depth",
      "Explain the low-entanglement/bounded-bond-dimension boundary for tensor-network-based classical simulation, using the area-law and bond-dimension ideas from the prerequisite lesson",
      "Synthesize both boundaries into a precise statement of what makes a quantum circuit or state 'classically easy,' and why this is the operational definition researchers actually use when evaluating a claimed quantum advantage result"
    ],
    "related": [
      {
        "slug": "apex/simulation-and-compilation-frontiers/tensor-networks-and-matrix-product-states",
        "note": "Defines the bond dimension χ as the size of an MPS's virtual bond and shows that the entanglement entropy across a cut is bounded by log2(χ). The second simulability criterion is built on χ: here one circuit reaches the maximum across its middle cut and another stays at a bond dimension of 2 on every cut."
      },
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics",
        "note": "Its n×2n binary tableau for the bit-flip code's 2 generators on 3 qubits is the same object scaled up here to n generators describing a whole n-qubit state, with the Clifford update rules and the deterministic or random measurement split that make Gottesman-Knill's efficient algorithm work in general."
      },
      {
        "slug": "quantum-software/simulating-quantum-systems/tensor-network-methods",
        "note": "A picture-level introduction to tensor networks."
      }
    ],
    "slug": "apex/simulation-and-compilation-frontiers/when-classical-simulation-works"
  },
  {
    "title": "Bell's Theorem and Local Hidden Variables",
    "description": "Bell's theorem: no local hidden-variable theory can match all of quantum mechanics. A proof of the CHSH limit of 2 that such theories obey.",
    "course": "entanglement-and-measurement",
    "module": "bells-theorem-and-local-hidden-variables",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/evolution-and-measurement-of-density-matrices"
    ],
    "objectives": [
      "State the local hidden-variable (LHV) model, including what 'local' means",
      "Prove that the CHSH inequality $|S| \\le 2$ holds for every LHV model",
      "Say what kind of theory Bell's theorem rules out, and what it leaves open"
    ],
    "related": [
      {
        "slug": "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement",
        "note": "The Bell-state circuit and its correlations in two bases, which this lesson sharpens into a proof."
      }
    ],
    "slug": "quantum-computing/entanglement-and-measurement/bells-theorem-and-local-hidden-variables"
  },
  {
    "title": "Capstone: Analyzing Quantum Correlations",
    "searchTitle": "Two-Qubit Entanglement: A Worked Example",
    "description": "How entangled is one two-qubit state? Purity, entropy, concurrence and CHSH, then which formulas still work once noise is added.",
    "course": "entanglement-and-measurement",
    "module": "capstone-analyzing-quantum-correlations",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/the-chsh-inequality"
    ],
    "objectives": [
      "Apply the density matrix, partial trace, purity, entropy, concurrence and CHSH to a single unfamiliar state",
      "Distinguish which computations require a pure global state and which work on any valid density matrix",
      "State, with a working example, where the pure-state formulas and the closed-form $2\\times2$ eigenvalue formula stop applying"
    ],
    "slug": "quantum-computing/entanglement-and-measurement/capstone-analyzing-quantum-correlations"
  },
  {
    "title": "Concurrence: A Two-Qubit Entanglement Measure",
    "description": "Concurrence is a number from 0 to 1 for how entangled two qubits are. For a pure state it comes straight from the four amplitudes.",
    "course": "entanglement-and-measurement",
    "module": "concurrence-a-two-qubit-measure",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/entanglement-entropy-for-pure-states"
    ],
    "objectives": [
      "Define concurrence for a pure 2-qubit state directly from its amplitudes",
      "Prove concurrence's exact algebraic relationship to reduced-state purity",
      "Say why the mixed-state Wootters concurrence takes a harder calculation"
    ],
    "slug": "quantum-computing/entanglement-and-measurement/concurrence-a-two-qubit-measure"
  },
  {
    "title": "Convex Combinations and Physical Mixtures",
    "searchTitle": "Different Ensembles, Same Density Matrix",
    "description": "Why different ways of preparing a mixture can give the same density matrix, which no experiment tells apart.",
    "course": "entanglement-and-measurement",
    "module": "convex-combinations-and-physical-mixtures",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/pure-states-and-mixed-states"
    ],
    "objectives": [
      "Build a density matrix from an arbitrary N-component probabilistic ensemble",
      "Prove that two different ensembles can produce an identical density matrix",
      "Say why $\\rho$, not the preparation recipe, is the physically complete description"
    ],
    "slug": "quantum-computing/entanglement-and-measurement/convex-combinations-and-physical-mixtures"
  },
  {
    "title": "Entanglement Entropy for Pure Bipartite States",
    "searchTitle": "Entanglement Entropy: Definition and Examples",
    "description": "How the entropy of one half of a pure state measures its entanglement, and why that fails for mixed states.",
    "course": "entanglement-and-measurement",
    "module": "entanglement-entropy-for-pure-states",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/why-entangled-subsystems-are-mixed",
      "quantum-computing/entanglement-and-measurement/purity-entropy-and-information"
    ],
    "objectives": [
      "Define entanglement entropy as the reduced state's von Neumann entropy, for globally pure states",
      "Compute entanglement entropy for a product state, a Bell state, and a partially entangled state",
      "Construct a counterexample proving reduced entropy fails as an entanglement measure for mixed global states"
    ],
    "related": [
      {
        "slug": "quantum-software/simulating-quantum-systems/tensor-network-methods",
        "note": "This lesson's entanglement entropy is the exact quantity that decides when a tensor-network simulation stays cheap: small entropy (an area law) means a small bond dimension suffices."
      },
      {
        "slug": "quantum-mastery/quantum-information-theory/relative-entropy-and-mixed-state-entanglement",
        "note": "Where this lesson's pure-state entropy stops working: relative entropy gives an entanglement measure for mixed global states."
      }
    ],
    "slug": "quantum-computing/entanglement-and-measurement/entanglement-entropy-for-pure-states"
  },
  {
    "title": "Unitary Evolution and Measurement of Density Matrices",
    "searchTitle": "Density Matrix Evolution and Measurement",
    "description": "How gates and measurements act on a density matrix, derived from the rules for state vectors.",
    "course": "entanglement-and-measurement",
    "module": "evolution-and-measurement-of-density-matrices",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "symbols": [
      "up",
      "down"
    ],
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/concurrence-a-two-qubit-measure"
    ],
    "objectives": [
      "Derive $\\rho ' = U\\rho U^{\\dagger}$ from the state-vector evolution rule, and extend it to mixtures by linearity",
      "Derive the generalized Born rule $p_i = \\operatorname{Tr}(P_i\\rho)$ and the post-measurement collapse formula",
      "Compute a measurement on a mixed state with no state-vector equivalent"
    ],
    "slug": "quantum-computing/entanglement-and-measurement/evolution-and-measurement-of-density-matrices"
  },
  {
    "title": "From State Vectors to Density Matrices",
    "searchTitle": "What Is a Density Matrix?",
    "description": "A density matrix describes a quantum state as a matrix. For a ket it is $\\rho=|\\psi\\rangle\\langle\\psi|$. How to build it and take averages.",
    "course": "entanglement-and-measurement",
    "module": "from-state-vectors-to-density-matrices",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/multi-qubit-state-vectors"
    ],
    "objectives": [
      "Construct the density matrix $\\rho = |\\psi\\rangle\\langle\\psi|$ for a pure state from its amplitudes",
      "Prove $\\operatorname{Tr}(\\rho) = 1$ and $\\rho = \\rho^{\\dagger}$ follow directly from $|\\psi\\rangle$ being normalized",
      "Derive $\\langle A\\rangle = \\operatorname{Tr}(\\rho A)$ from the ordinary expectation-value formula $\\langle\\psi|A|\\psi\\rangle$"
    ],
    "slug": "quantum-computing/entanglement-and-measurement/from-state-vectors-to-density-matrices"
  },
  {
    "title": "Partial Trace and Reduced States",
    "searchTitle": "Partial Trace and Reduced Density Matrix",
    "description": "The reduced density matrix is the state of one qubit of a pair. The partial trace gives it: derived, then used on product and Bell states.",
    "course": "entanglement-and-measurement",
    "module": "partial-trace-and-reduced-states",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/convex-combinations-and-physical-mixtures"
    ],
    "objectives": [
      "Derive the partial trace from the requirement that it preserve local expectation values",
      "Compute the reduced density matrix of one qubit from a 2-qubit density matrix, product and entangled",
      "State and use the qubit-ordering convention (qubit 0 = most significant bit) in a partial trace"
    ],
    "slug": "quantum-computing/entanglement-and-measurement/partial-trace-and-reduced-states"
  },
  {
    "title": "Pure States and Mixed States",
    "searchTitle": "Pure vs Mixed States in Quantum Mechanics",
    "description": "The difference between |+⟩ and a coin flip between |0⟩ and |1⟩, which measuring 0 or 1 cannot show.",
    "course": "entanglement-and-measurement",
    "module": "pure-states-and-mixed-states",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/from-state-vectors-to-density-matrices"
    ],
    "objectives": [
      "Construct a mixed-state density matrix as a probability-weighted sum of pure-state density matrices",
      "Distinguish a classical mixture from a quantum superposition using an explicit worked example",
      "Use $\\operatorname{Tr}(\\rho^2)$ to detect the difference between two states with identical diagonal entries"
    ],
    "slug": "quantum-computing/entanglement-and-measurement/pure-states-and-mixed-states"
  },
  {
    "title": "Purity, von Neumann Entropy, and Information",
    "description": "Two numbers that say how mixed a state is, computed from its density matrix.",
    "course": "entanglement-and-measurement",
    "module": "purity-entropy-and-information",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/why-entangled-subsystems-are-mixed"
    ],
    "objectives": [
      "Compute a qubit density matrix's eigenvalues in closed form and use them to define von Neumann entropy",
      "Show that von Neumann entropy reduces to classical Shannon entropy for a diagonal $\\rho$",
      "Explain why entropy must be computed from eigenvalues, not diagonal entries, using a concrete counterexample"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-shannon-theory/quantum-entropy-and-information-measures",
        "note": "Extends von Neumann entropy to mutual and conditional entropy for composite systems."
      }
    ],
    "slug": "quantum-computing/entanglement-and-measurement/purity-entropy-and-information"
  },
  {
    "title": "The CHSH Inequality and Quantum Violation",
    "description": "CHSH violation: a Bell state reaches $S=2\\sqrt2$, above the local hidden-variable limit of 2. The angles, and how enough noise ends that.",
    "course": "entanglement-and-measurement",
    "module": "the-chsh-inequality",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/bells-theorem-and-local-hidden-variables"
    ],
    "objectives": [
      "Derive the quantum correlation formula $E(a,b)=\\cos(\\theta_a-\\theta_b)$ for a Bell state by direct calculation",
      "Compute the CHSH value $S = 2\\sqrt{2}$ exactly, at a specific measurement configuration, and check it against a direct numerical computation",
      "Explain, with numerical evidence, why entangled-but-noisy states produce a weaker or absent violation"
    ],
    "slug": "quantum-computing/entanglement-and-measurement/the-chsh-inequality"
  },
  {
    "title": "Why Entangled Subsystems Are Mixed",
    "description": "Why each half of a pure two-qubit state is mixed when, and only when, the pair is entangled.",
    "course": "entanglement-and-measurement",
    "module": "why-entangled-subsystems-are-mixed",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/partial-trace-and-reduced-states"
    ],
    "objectives": [
      "Derive an exact algebraic identity relating a 2-qubit reduced state's purity to its separability determinant",
      "Prove that a pure 2-qubit state is a product state if and only if both reduced states are pure",
      "Explain why this identity does not, by itself, extend to systems larger than two qubits"
    ],
    "slug": "quantum-computing/entanglement-and-measurement/why-entangled-subsystems-are-mixed"
  },
  {
    "title": "Capstone: Fault-Tolerant Thresholds and Resource Overhead",
    "searchTitle": "Quantum Error Correction Threshold",
    "description": "A larger code helps only if the error rate is below a threshold. Also how many physical qubits one logical qubit may take.",
    "course": "error-correction-and-fault-tolerance",
    "module": "capstone-fault-tolerant-thresholds-and-resource-overhead",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-computing/error-correction-and-fault-tolerance/surface-codes-a-conceptual-introduction"
    ],
    "objectives": [
      "Explain the threshold theorem's qualitative logic: why larger distance only helps below a critical physical error rate, and why it makes things worse above one",
      "Connect the small distance-3 codes to what Shor's algorithm (Quantum Algorithms II) needs at scale"
    ],
    "related": [
      {
        "slug": "apex/fault-tolerance-frontiers/the-threshold-theorem",
        "note": "The recursion proof behind the qualitative threshold logic used here, with the explicit hypotheses a device must satisfy for the threshold to apply."
      },
      {
        "slug": "quantum-hardware/noise-decoherence-and-scaling/roadmaps-to-fault-tolerance",
        "note": "How vendor roadmaps turn the overhead numbers here into dated qubit-count targets."
      }
    ],
    "slug": "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead"
  },
  {
    "title": "Stabilizer Formalism Basics",
    "searchTitle": "Stabilizer Codes: Generators and Syndromes",
    "description": "A stabilizer code finds errors by measuring commuting Pauli products. A Pauli error flips exactly the checks it anticommutes with.",
    "course": "error-correction-and-fault-tolerance",
    "module": "stabilizer-formalism-basics",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/error-correction-and-fault-tolerance/the-shor-code-combining-both"
    ],
    "objectives": [
      "Define a stabilizer generator and verify $Z_0Z_1$, $Z_1Z_2$ stabilize the bit-flip code's two basis states",
      "Explain syndrome measurement as measuring stabilizer generators' ±1 eigenvalues",
      "Derive why an X error anticommutes with exactly the stabilizers whose syndrome it flips"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/operators-observables-measurement/simultaneous-eigenstates-and-compatible-observables",
        "note": "The general theorem (commuting Hermitian operators share an eigenbasis) behind stabilizer codes, whose states are simultaneous +1 eigenstates of the commuting generators."
      }
    ],
    "slug": "quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics"
  },
  {
    "title": "Surface Codes: A Conceptual Introduction",
    "searchTitle": "Surface Code: Error Correction on a 2D Grid",
    "description": "The surface code is an error-correcting code on a flat grid of qubits, where every check touches only neighboring ones.",
    "course": "error-correction-and-fault-tolerance",
    "module": "surface-codes-a-conceptual-introduction",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 35,
    "symbols": [
      "zCheck",
      "xCheck"
    ],
    "prerequisites": [
      "quantum-computing/error-correction-and-fault-tolerance/syndrome-measurement-and-the-recovery-map"
    ],
    "objectives": [
      "Describe the surface code's 2D lattice structure and its two types of local stabilizers",
      "Explain why nearest-neighbor-only stabilizers matter for real hardware, in contrast to a simulation, where any two qubits can interact",
      "State what simulating even a small surface code would additionally require"
    ],
    "slug": "quantum-computing/error-correction-and-fault-tolerance/surface-codes-a-conceptual-introduction"
  },
  {
    "title": "Syndrome Measurement and the Recovery Map",
    "searchTitle": "Syndrome Measurement and Code Distance",
    "description": "Measure the stabilizers, look up the syndrome, apply the correction, and read a code's [[n,k,d]] label.",
    "course": "error-correction-and-fault-tolerance",
    "module": "syndrome-measurement-and-the-recovery-map",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics"
    ],
    "objectives": [
      "State the general recovery procedure for any stabilizer code",
      "Define the [[n,k,d]] code parameters and give the 3-qubit codes' own parameters",
      "Explain the relationship between code distance and how many errors a code can correct"
    ],
    "slug": "quantum-computing/error-correction-and-fault-tolerance/syndrome-measurement-and-the-recovery-map"
  },
  {
    "title": "The Shor Code: Combining Both",
    "searchTitle": "Shor Code: 9-Qubit Error Correction",
    "description": "The Shor code uses nine qubits to correct any error on one of them, with the bit-flip code nested inside the phase-flip code.",
    "course": "error-correction-and-fault-tolerance",
    "module": "the-shor-code-combining-both",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/error-correction-and-fault-tolerance/the-three-qubit-phase-flip-code"
    ],
    "objectives": [
      "Describe the Shor code's concatenated construction: phase-flip encoding, then bit-flip encoding each resulting qubit",
      "Explain why concatenation corrects a Y error, which neither 3-qubit code alone corrects",
      "Argue why the 9-qubit construction can be trusted from its two 3-qubit parts"
    ],
    "slug": "quantum-computing/error-correction-and-fault-tolerance/the-shor-code-combining-both"
  },
  {
    "title": "The Three-Qubit Bit-Flip Code",
    "description": "Encoding a qubit in three, finding an X error without measuring the state, and undoing it.",
    "course": "error-correction-and-fault-tolerance",
    "module": "the-three-qubit-bit-flip-code",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/error-correction-and-fault-tolerance/why-quantum-errors-are-different"
    ],
    "objectives": [
      "Derive the encoding circuit $\\alpha|0\\rangle +\\beta|1\\rangle \\to \\alpha|000\\rangle +\\beta|111\\rangle$ from two CNOTs",
      "Construct the $Z_0Z_1$/$Z_1Z_2$ syndrome-extraction circuit and its 4-outcome decode table",
      "Verify the full encode-error-correct cycle recovers the exact original state for every single-qubit X error"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/operators-observables-measurement/the-measurement-postulate-generalized",
        "note": "Measuring the syndrome ancillas here leaves the encoded α,β undisturbed because it is a degenerate projective measurement in that lesson's generalized sense, not a measurement of the logical qubit itself."
      }
    ],
    "slug": "quantum-computing/error-correction-and-fault-tolerance/the-three-qubit-bit-flip-code"
  },
  {
    "title": "The Three-Qubit Phase-Flip Code",
    "description": "How Hadamards on both sides turn the bit-flip code into one that corrects Z errors.",
    "course": "error-correction-and-fault-tolerance",
    "module": "the-three-qubit-phase-flip-code",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-computing/error-correction-and-fault-tolerance/the-three-qubit-bit-flip-code"
    ],
    "objectives": [
      "Derive $Z = HXH$ and use it to explain why conjugating the bit-flip code by $H$ produces a phase-flip code",
      "Construct the phase-flip code's encoding and correction circuit from the bit-flip code plus Hadamards",
      "Verify the phase-flip code corrects a Z error on any of the three qubits exactly"
    ],
    "slug": "quantum-computing/error-correction-and-fault-tolerance/the-three-qubit-phase-flip-code"
  },
  {
    "title": "Why Quantum Errors Are Different",
    "searchTitle": "Why Quantum Error Correction Is Hard",
    "description": "An unknown qubit can't be copied, its errors can be of any size, and measuring it disturbs it. A code has to get around all three.",
    "course": "error-correction-and-fault-tolerance",
    "module": "why-quantum-errors-are-different",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-ii/capstone-hybrid-algorithms-nisq-and-honest-scope"
    ],
    "objectives": [
      "Explain why the no-cloning theorem rules out the classical repetition-code strategy directly",
      "Explain why a qubit's error space is continuous, not just {no error, bit flip}",
      "Explain why syndrome measurement must extract error information without measuring the encoded data"
    ],
    "slug": "quantum-computing/error-correction-and-fault-tolerance/why-quantum-errors-are-different"
  },
  {
    "title": "Capstone: Comparing Quantum Advantage",
    "searchTitle": "Exponential vs Quadratic Quantum Speedup",
    "description": "Deutsch-Jozsa's exponential gap and Grover's quadratic one, and what has to be true for either to help.",
    "course": "quantum-algorithms-i",
    "module": "capstone-comparing-quantum-advantage",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-i/grovers-algorithm-amplitude-amplification"
    ],
    "objectives": [
      "State the query complexity of Deutsch-Jozsa and Grover's algorithm precisely, classical vs. quantum",
      "Explain why Deutsch-Jozsa's exponential separation depends entirely on its promise",
      "Explain why Grover's quadratic speedup is provably optimal, not merely the best known"
    ],
    "related": [
      {
        "slug": "apex/research-methods-and-synthesis/evaluating-quantum-advantage-claims",
        "note": "A checklist for judging advantage claims in the literature, applied to real experiments rather than to Deutsch-Jozsa and Grover."
      }
    ],
    "slug": "quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage"
  },
  {
    "title": "Grover's Algorithm: Amplitude Amplification",
    "searchTitle": "Grover's Algorithm: Number of Iterations",
    "description": "Grover's algorithm needs about $\\pi\\sqrt{N}/4$ iterations to find one item among N. Why: each one rotates the state by a fixed angle.",
    "course": "quantum-algorithms-i",
    "module": "grovers-algorithm-amplitude-amplification",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-i/grovers-algorithm-oracle-and-diffusion"
    ],
    "objectives": [
      "Derive that a Grover iteration is a rotation by angle $2\\theta$ in the 2D span of marked/unmarked superpositions",
      "Derive the exact closed-form success probability $\\sin^2((2k+1)\\theta)$ after $k$ iterations",
      "Derive the $O(\\sqrt{N})$ optimal iteration count from that closed form"
    ],
    "slug": "quantum-computing/quantum-algorithms-i/grovers-algorithm-amplitude-amplification"
  },
  {
    "title": "Grover's Algorithm: Oracle and Diffusion",
    "description": "Grover's algorithm searches an unsorted list by repeating two steps: mark the wanted item with a sign, then reflect about the average.",
    "course": "quantum-algorithms-i",
    "module": "grovers-algorithm-oracle-and-diffusion",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-i/quantum-phase-estimation"
    ],
    "objectives": [
      "State Grover's problem (unstructured search) and why every classical algorithm needs on the order of N queries",
      "Derive the diffusion operator $2|s\\rangle\\langle s|-I$ as $H^{\\otimes n}(2|0\\rangle\\langle 0|-I)H^{\\otimes n}$",
      "Explain why a sign error in the reflection step is invisible to a success-probability-only test"
    ],
    "slug": "quantum-computing/quantum-algorithms-i/grovers-algorithm-oracle-and-diffusion"
  },
  {
    "title": "Phase Kickback",
    "searchTitle": "Phase Kickback in Quantum Computing",
    "description": "How a target qubit in |−⟩ turns the value of f(x) into a phase on the input.",
    "course": "quantum-algorithms-i",
    "module": "phase-kickback",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-i/quantum-parallelism-and-the-oracle-model"
    ],
    "objectives": [
      "Derive $U_f|x\\rangle|{-}\\rangle=(-1)^{f(x)}|x\\rangle|{-}\\rangle$ directly from the oracle's defining relation",
      "Explain why the ancilla qubit's own state is left unchanged by this process",
      "Show that the phase oracle is the bit oracle with the ancilla in $|{-}\\rangle$, using this identity"
    ],
    "slug": "quantum-computing/quantum-algorithms-i/phase-kickback"
  },
  {
    "title": "Quantum Parallelism and the Oracle Model",
    "description": "What a Hadamard on every qubit does to a function's inputs, and why you still can't read out all its values.",
    "course": "quantum-algorithms-i",
    "module": "quantum-parallelism-and-the-oracle-model",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/capstone-analyzing-quantum-correlations"
    ],
    "objectives": [
      "Derive the result of applying a Hadamard to every qubit of the all-zeros state: the uniform superposition over all n-bit strings",
      "State the reversible oracle model, where a query maps input $x$ and output register $y$ to $x$ and $y$ XOR $f(x)$, and explain why it's required",
      "Explain precisely why superposition alone doesn't let you extract all of f's values from one query"
    ],
    "slug": "quantum-computing/quantum-algorithms-i/quantum-parallelism-and-the-oracle-model"
  },
  {
    "title": "Quantum Phase Estimation",
    "searchTitle": "Quantum Phase Estimation: Circuit and Example",
    "description": "How to read the phase of a unitary's eigenvalue out of a register of qubits.",
    "course": "quantum-algorithms-i",
    "module": "quantum-phase-estimation",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-i/the-quantum-fourier-transform"
    ],
    "objectives": [
      "Derive the precision register's state just before the inverse QFT, exactly $\\mathrm{QFT}|\\varphi N\\rangle$ when $\\varphi N$ is an integer",
      "Explain why phase estimation needs a known eigenstate of the unitary, and what a superposition of eigenstates returns",
      "Compute a phase estimation result by hand for an exactly-representable phase"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/mathematical-foundations/unitary-operators",
        "note": "A unitary operator's eigenvalues always have modulus 1, which is why each one can be written $e^{i\\theta}$, with a phase $\\theta$ to estimate."
      }
    ],
    "slug": "quantum-computing/quantum-algorithms-i/quantum-phase-estimation"
  },
  {
    "title": "Simon's Algorithm",
    "searchTitle": "Simon's Algorithm: Circuit and Example",
    "description": "Finding a hidden XOR mask with exponentially fewer oracle queries than any classical method.",
    "course": "quantum-algorithms-i",
    "module": "simons-algorithm",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-i/the-deutsch-jozsa-algorithm"
    ],
    "objectives": [
      "State Simon's promise problem: a 2-to-1 oracle with $f(x)=f(x\\oplus s)$ hiding a nonzero string $s$",
      "Derive why every measurement of the input register lands on a $z$ orthogonal to $s$ ($z\\cdot s\\equiv0 \\bmod 2$), chosen uniformly at random among those",
      "Explain how $n-1$ independent measured $z$’s let you solve for $s$ via linear algebra over $\\mathbb{F}_2$, and how this generalizes to Shor's period-finding"
    ],
    "slug": "quantum-computing/quantum-algorithms-i/simons-algorithm"
  },
  {
    "title": "The Deutsch-Jozsa Algorithm",
    "searchTitle": "Deutsch-Jozsa Algorithm: Circuit and Proof",
    "description": "The Deutsch-Jozsa algorithm tells a constant function from a balanced one with one oracle query. The circuit, and a proof that it works.",
    "course": "quantum-algorithms-i",
    "module": "the-deutsch-jozsa-algorithm",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-i/phase-kickback"
    ],
    "objectives": [
      "State the Deutsch-Jozsa promise problem and the classical query lower bound it beats",
      "Derive the $|0\\ldots0\\rangle$-amplitude formula $(1/2^n)\\sum_x(-1)^{f(x)}$ after the full circuit",
      "Prove this amplitude is exactly $\\pm1$ for constant $f$ and exactly 0 for balanced $f$"
    ],
    "slug": "quantum-computing/quantum-algorithms-i/the-deutsch-jozsa-algorithm"
  },
  {
    "title": "The Quantum Fourier Transform",
    "searchTitle": "Quantum Fourier Transform and Its Circuit",
    "description": "The discrete Fourier transform on amplitudes, and the Hadamards and controlled phases that carry it out.",
    "course": "quantum-algorithms-i",
    "module": "the-quantum-fourier-transform",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-i/the-deutsch-jozsa-algorithm"
    ],
    "objectives": [
      "State the QFT's defining formula and verify it reduces to H for a single qubit",
      "Describe the standard QFT circuit (Hadamards, controlled-phase rotations, a final swap) and why each piece is there",
      "Compute the QFT of a small basis state by hand and cross-check it against the closed-form formula"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/wave-mechanics/momentum-space-and-the-fourier-transform",
        "note": "The continuous version of the same idea: a unitary Fourier transform that changes basis from position amplitudes to momentum amplitudes."
      }
    ],
    "slug": "quantum-computing/quantum-algorithms-i/the-quantum-fourier-transform"
  },
  {
    "title": "Capstone: Hybrid Algorithms, NISQ, and Honest Scope",
    "searchTitle": "NISQ Era: VQE and QAOA vs Shor's Algorithm",
    "description": "NISQ means today's noisy quantum computers without full error correction. Why VQE and QAOA suit them and Shor's algorithm does not.",
    "course": "quantum-algorithms-ii",
    "module": "capstone-hybrid-algorithms-nisq-and-honest-scope",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-ii/qaoa-a-worked-max-cut-example"
    ],
    "objectives": [
      "Contrast Shor's algorithm's circuit-depth and error-tolerance requirements with VQE/QAOA's",
      "Define the NISQ era and explain why it favors hybrid algorithms",
      "Say where this course's small examples fall short of real-scale versions"
    ],
    "slug": "quantum-computing/quantum-algorithms-ii/capstone-hybrid-algorithms-nisq-and-honest-scope"
  },
  {
    "title": "QAOA: A Worked Max-Cut Example",
    "description": "One layer of QAOA on a single edge and on a triangle, with the angles found by grid search.",
    "course": "quantum-algorithms-ii",
    "module": "qaoa-a-worked-max-cut-example",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-ii/qaoa-and-combinatorial-optimization"
    ],
    "objectives": [
      "Run $p = 1$ QAOA on two small graphs and compare the result to the brute-force optimum",
      "Explain what a grid search over $(\\gamma,\\beta)$ does here, and how it stands in for QAOA's classical optimizer",
      "Identify what changes for a graph large enough that brute force is no longer practical"
    ],
    "slug": "quantum-computing/quantum-algorithms-ii/qaoa-a-worked-max-cut-example"
  },
  {
    "title": "QAOA and Combinatorial Optimization",
    "searchTitle": "QAOA Explained: Max-Cut as a Hamiltonian",
    "description": "QAOA is a circuit tuned by a classical computer. Built here for Max-Cut: split a graph's points in two so that the most edges cross.",
    "course": "quantum-algorithms-ii",
    "module": "qaoa-and-combinatorial-optimization",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-ii/vqe-a-worked-toy-example"
    ],
    "objectives": [
      "Formulate Max-Cut as a cost Hamiltonian $C=\\sum(1-Z_iZ_j)/2$ over graph edges",
      "Derive the cost unitary's action as a pure phase $e^{-i\\gamma \\times \\text{cut count}}$ on each basis state",
      "Explain the mixer's role and verify the uniform superposition gives exactly half of every edge cut in expectation"
    ],
    "slug": "quantum-computing/quantum-algorithms-ii/qaoa-and-combinatorial-optimization"
  },
  {
    "title": "Shor's Algorithm: Factoring via Period Finding",
    "description": "Shor's algorithm factors N by finding the period of $a^x \\bmod N$ on a quantum computer. The classical steps around that are derived here.",
    "course": "quantum-algorithms-ii",
    "module": "shors-algorithm-factoring-via-period-finding",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-i/capstone-comparing-quantum-advantage"
    ],
    "objectives": [
      "State the order-finding problem and Shor's classical reduction from factoring to it",
      "Derive why $a^{r/2}$ yields nontrivial factors of $N$ when $r$ is even and $a^{r/2}$ mod $N$ is not $-1$",
      "Identify which part of the algorithm is classical and which needs a quantum speedup"
    ],
    "slug": "quantum-computing/quantum-algorithms-ii/shors-algorithm-factoring-via-period-finding"
  },
  {
    "title": "The Quantum Period-Finding Circuit",
    "searchTitle": "Shor's Algorithm Circuit: Period Finding",
    "description": "The quantum step of Shor's algorithm. A Fourier transform turns the hidden period of $a^x \\bmod N$ into peaks you can measure.",
    "course": "quantum-algorithms-ii",
    "module": "the-quantum-period-finding-circuit",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-ii/shors-algorithm-factoring-via-period-finding"
    ],
    "objectives": [
      "Describe the period-finding state $(1/\\sqrt{2^t})\\sum_x|x\\rangle|a^x\\text{ mod }N\\rangle$ and why applying the QFT to the $x$ register reveals $r$",
      "Describe what the controlled modular multiplications build, and why they're a large piece of engineering",
      "Predict where the QFT's output amplitude peaks, in terms of $2^t$ and $r$"
    ],
    "slug": "quantum-computing/quantum-algorithms-ii/the-quantum-period-finding-circuit"
  },
  {
    "title": "The Variational Principle and Ansatz Circuits",
    "searchTitle": "VQE Ansatz and the Variational Principle",
    "description": "VQE adjusts the angles of a circuit, called the ansatz, to lower an energy. The variational principle behind it, with proof.",
    "course": "quantum-algorithms-ii",
    "module": "the-variational-principle-and-ansatz-circuits",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-ii/worked-example-factoring-15"
    ],
    "objectives": [
      "Prove the variational principle: $\\langle\\psi|H|\\psi\\rangle \\ge E_0$ for any normalized $|\\psi\\rangle$, given an $H$ with a discrete spectrum bounded below",
      "Explain what limits an ansatz: which states it can and cannot reach",
      "Contrast the hybrid quantum-classical algorithm structure with Shor's fixed-circuit structure"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/approximation-methods/the-variational-method",
        "note": "The same variational theorem, proved the same way, minimized over a continuous trial wavefunction's width instead of a circuit's parameters."
      }
    ],
    "slug": "quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits"
  },
  {
    "title": "VQE: A Worked Toy Example",
    "searchTitle": "VQE Example: Ground Energy of One Qubit",
    "description": "VQE, the variational quantum eigensolver, searches for the lowest energy with a circuit and an optimizer. Worked here for $H=0.6Z+0.8X$.",
    "course": "quantum-algorithms-ii",
    "module": "vqe-a-worked-toy-example",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits"
    ],
    "objectives": [
      "Run VQE on a specific Hamiltonian and interpret the resulting optimization history",
      "Compute a Hamiltonian's exact ground energy in closed form and compare it to VQE's result",
      "Say what the optimizer's shrinking step size tells you about the search"
    ],
    "related": [
      {
        "slug": "apex/simulation-and-compilation-frontiers/quantum-simulation-of-molecules",
        "note": "Where VQE is aimed in practice: molecular ground-state energies, and how it compares with phase estimation."
      }
    ],
    "slug": "quantum-computing/quantum-algorithms-ii/vqe-a-worked-toy-example"
  },
  {
    "title": "Worked Example: Factoring 15",
    "searchTitle": "Shor's Algorithm Example: Factoring 15",
    "description": "Shor's algorithm on N = 15, from the circuit's output to the factors 3 and 5.",
    "course": "quantum-algorithms-ii",
    "module": "worked-example-factoring-15",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-ii/the-quantum-period-finding-circuit"
    ],
    "objectives": [
      "Run the complete factor-15 pipeline: quantum period-finding output, period recovery, classical gcd",
      "Identify which step used quantum interference and which steps were classical arithmetic",
      "Explain why this toy example does not demonstrate a cryptographic-scale quantum advantage"
    ],
    "slug": "quantum-computing/quantum-algorithms-ii/worked-example-factoring-15"
  },
  {
    "title": "BB84: Quantum Key Distribution",
    "searchTitle": "BB84 Protocol: Quantum Key Distribution",
    "description": "How the BB84 protocol gives two people a shared secret key with single qubits, and why an eavesdropper leaves errors behind.",
    "course": "quantum-gates-and-circuits",
    "module": "bb84-quantum-key-distribution",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 40,
    "symbols": [
      "up",
      "down"
    ],
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/the-no-cloning-theorem"
    ],
    "objectives": [
      "Derive why matching-basis measurement recovers Alice's bit with certainty and mismatched-basis measurement gives a random result",
      "Explain how the sifting step (comparing bases, not bits) produces a shared secret key without revealing it",
      "Compute the detectable error rate an intercept-resend eavesdropper introduces on the sifted key"
    ],
    "related": [
      {
        "slug": "quantum-hardware/physical-qubit-platforms/photonic-qubits",
        "note": "Some BB84 systems send this protocol's Z/X-basis qubits as the polarization of light, and many fiber systems use phase or time-bin encoding instead, usually with weak laser pulses standing in for single photons. In polarization hardware, what this lesson calls 'apply H, then measure' is a waveplate and a polarizing beamsplitter."
      }
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/bb84-quantum-key-distribution"
  },
  {
    "title": "Bell States and Entanglement",
    "description": "A Bell state is a special entangled state of two qubits. Make one with H and CNOT, and prove it can't be split into a state for each.",
    "course": "quantum-gates-and-circuits",
    "module": "bell-states-and-entanglement",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "symbols": [
      "up",
      "down",
      "gate"
    ],
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/controlled-gates-and-cnot"
    ],
    "objectives": [
      "Derive the Bell state $(|00\\rangle +|11\\rangle)/\\sqrt{2}$ from H then CNOT applied to $|00\\rangle$",
      "Prove this state cannot be written as any single-qubit product state",
      "Explain, with a calculation, how far a two-basis check gets toward ruling out classical shared randomness, and where Bell's theorem has to take over"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/angular-momentum-and-spin/addition-of-angular-momentum",
        "note": "That lesson proves the Bell state |Ψ⁻⟩ is not merely analogous to but identical to the total-spin-zero singlet of two combined spin-1/2 particles, verified as the same J²=0 eigenstate."
      },
      {
        "slug": "quantum-computing/entanglement-and-measurement/bells-theorem-and-local-hidden-variables",
        "note": "The theorem this lesson's perfect correlations motivate: no local hidden-variable model can match what Bell states do across several measurement angles."
      }
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement"
  },
  {
    "title": "Building Quantum Circuits",
    "searchTitle": "GHZ State Circuit: Three Entangled Qubits",
    "description": "A GHZ state is an equal superposition of 000 and 111. Build it with H and two CNOTs, then see what measuring one qubit does.",
    "course": "quantum-gates-and-circuits",
    "module": "building-quantum-circuits",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "symbols": [
      "up",
      "down",
      "gate"
    ],
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/interference-in-quantum-circuits",
      "quantum-computing/qubits-and-quantum-states/building-qubit-circuits"
    ],
    "objectives": [
      "Design a circuit that prepares a specified 3-qubit entangled state",
      "Verify a multi-qubit circuit identity by tracking a state through it step by step",
      "Predict multi-qubit measurement statistics for a circuit you designed yourself"
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/building-quantum-circuits"
  },
  {
    "title": "Controlled Gates and CNOT",
    "searchTitle": "CNOT Gate: Matrix and Truth Table",
    "description": "CNOT flips the target qubit when the control qubit is 1. Its matrix, its truth table, and how three CNOTs swap two qubits.",
    "course": "quantum-gates-and-circuits",
    "module": "controlled-gates-and-cnot",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "symbols": [
      "up",
      "down"
    ],
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/quantum-circuit-notation"
    ],
    "objectives": [
      "Derive the CNOT matrix from the general controlled-U construction",
      "Predict CNOT's action on any computational basis state",
      "Explain why SWAP decomposes into three CNOTs"
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/controlled-gates-and-cnot"
  },
  {
    "title": "Interference in Quantum Circuits",
    "description": "Quantum interference is amplitudes adding or cancelling. See it on two qubits with Hadamard and Z gates, and how algorithms use it.",
    "course": "quantum-gates-and-circuits",
    "module": "interference-in-quantum-circuits",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/quantum-teleportation"
    ],
    "objectives": [
      "Explain how a multi-qubit circuit can concentrate amplitude onto a single outcome using only interference",
      "Distinguish interference that requires entanglement from interference that doesn't",
      "State the general principle behind why quantum algorithms use interference"
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/interference-in-quantum-circuits"
  },
  {
    "title": "Multi-Qubit Measurement",
    "searchTitle": "Partial Measurement of Multi-Qubit States",
    "description": "What happens to the second qubit of an entangled pair when you measure only the first.",
    "course": "quantum-gates-and-circuits",
    "module": "multi-qubit-measurement",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "symbols": [
      "up",
      "down"
    ],
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement"
    ],
    "objectives": [
      "State the projective measurement rule for one qubit within a multi-qubit state",
      "Compute the exact post-measurement state after measuring part of an entangled system",
      "Contrast measuring an entangled qubit with measuring an unentangled one"
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/multi-qubit-measurement"
  },
  {
    "title": "Multi-Qubit State Vectors",
    "searchTitle": "Product States vs Entangled States",
    "description": "In a product state, each qubit has its own state; an entangled state can't be split like that. Why most two-qubit states are entangled.",
    "course": "quantum-gates-and-circuits",
    "module": "multi-qubit-state-vectors",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/tensor-products"
    ],
    "objectives": [
      "Write the general normalized state of an n-qubit system",
      "Count the real parameters of a general 2-qubit state vs. a product state",
      "Define what it means for a state to be entangled"
    ],
    "related": [
      {
        "slug": "quantum-software/simulating-quantum-systems/state-vector-simulation",
        "note": "How a computer stores these $2^n$ amplitudes and applies gates to them."
      }
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/multi-qubit-state-vectors"
  },
  {
    "title": "Quantum Circuit Notation",
    "searchTitle": "How to Read Quantum Circuit Diagrams",
    "description": "How to read and draw circuit diagrams, and how each one turns into a product of matrices.",
    "course": "quantum-gates-and-circuits",
    "module": "quantum-circuit-notation",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/multi-qubit-state-vectors"
    ],
    "objectives": [
      "Read a multi-qubit circuit diagram: wires, gate boxes, controls, and meters",
      "Translate a circuit diagram into the corresponding operator expression",
      "Explain the relationship between a circuit's left-to-right layout and its right-to-left operator product"
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/quantum-circuit-notation"
  },
  {
    "title": "Quantum Teleportation",
    "description": "How an unknown state moves from Alice to Bob with one Bell pair and two classical bits.",
    "course": "quantum-gates-and-circuits",
    "module": "quantum-teleportation",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 35,
    "symbols": [
      "up",
      "down",
      "gate"
    ],
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/the-no-cloning-theorem",
      "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement"
    ],
    "objectives": [
      "Derive the full teleportation protocol's state evolution term by term",
      "Explain why Bob's correction depends on Alice's two classical measurement outcomes",
      "Explain why teleportation does not violate the no-cloning theorem or allow faster-than-light signaling"
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/quantum-teleportation"
  },
  {
    "title": "Superdense Coding",
    "description": "How a shared Bell pair lets Alice send two classical bits with one qubit.",
    "course": "quantum-gates-and-circuits",
    "module": "superdense-coding",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/quantum-teleportation"
    ],
    "objectives": [
      "Derive the four Bell states Alice's four possible gates produce from a shared pair",
      "Explain why Bob's CNOT-then-H decode circuit is the inverse of the Bell-pair preparation circuit",
      "Explain why sending one qubit can carry two classical bits without violating any communication bound, since a second qubit was already spent distributing the pair"
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/superdense-coding"
  },
  {
    "title": "Tensor Products: Combining Qubits",
    "searchTitle": "Tensor Product of Two Qubits",
    "description": "The tensor product joins two qubit states into one with four amplitudes. How to compute it, and why $n$ qubits need $2^n$ of them.",
    "course": "quantum-gates-and-circuits",
    "module": "tensor-products",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/building-qubit-circuits"
    ],
    "objectives": [
      "Compute the tensor product of two qubit states from their amplitudes",
      "Explain why an $n$-qubit system needs $2^n$ amplitudes, not $2n$",
      "State and use the qubit-ordering convention this course follows"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/mathematical-foundations/tensor-products-and-composite-systems",
        "note": "The same tensor-product construction generalized to vector spaces of any dimension, with a dimension-counting argument for why entanglement is generic."
      }
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/tensor-products"
  },
  {
    "title": "The No-Cloning Theorem",
    "searchTitle": "No-Cloning Theorem and Its Proof",
    "description": "No quantum gate or circuit can copy an unknown qubit state. A proof by contradiction, and why CNOT copying 0 and 1 is no exception.",
    "course": "quantum-gates-and-circuits",
    "module": "the-no-cloning-theorem",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/multi-qubit-measurement"
    ],
    "objectives": [
      "State the no-cloning theorem precisely",
      "Reproduce the proof by contradiction using linearity",
      "Explain why copying a known basis state is not a counterexample"
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/the-no-cloning-theorem"
  },
  {
    "title": "Universal Quantum Computation",
    "searchTitle": "Universal Quantum Gates and Clifford+T",
    "description": "A universal gate set can build any quantum circuit, exactly or closely. Why it needs an entangling gate, and what T adds to Clifford gates.",
    "course": "quantum-gates-and-circuits",
    "module": "universal-quantum-computation",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 55,
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/building-quantum-circuits",
      "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement"
    ],
    "objectives": [
      "Prove that single-qubit gates alone can never map a product state to an entangled one, and conclude that single-qubit gates alone can't reach every multi-qubit unitary",
      "State the universality theorem for arbitrary single-qubit gates plus CNOT, and explain in what sense a finite gate set can reach every unitary at all",
      "Explain why real (especially fault-tolerant) hardware wants a small, fixed, discrete gate set instead of arbitrary continuous rotations",
      "Define the Clifford group, state the Gottesman-Knill theorem, and explain why Clifford alone can't be a universal set",
      "Verify directly that T is not a Clifford gate by conjugating X with it and getting a non-Pauli result",
      "Build the standard Toffoli-from-Clifford+T circuit and verify it reproduces the Toffoli truth table exactly"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/mathematical-foundations/unitary-operators",
        "note": "Every gate in this lesson is a unitary operator in the sense that lesson built; 'generates a dense subgroup of SU(2)' is the same rotation-group language, just asking whether two fixed rotations can reach every other one."
      },
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics",
        "note": "The Clifford group used here to state Gottesman-Knill is the set of operations whose action on Pauli stabilizers that lesson tracks; H and CNOT are Clifford because they map Paulis to Paulis, a test that T fails."
      },
      {
        "slug": "quantum-software/compilation-and-hybrid-algorithms/gate-decomposition",
        "note": "That lesson decomposes H, X, Z, S, T into a continuous native set ($R_z$, $R_y$) and explicitly declines to derive the general Euler decomposition. This lesson is the discrete counterpart: a fixed, finite gate set, and the harder question of whether it can reach everything at all."
      }
    ],
    "slug": "quantum-computing/quantum-gates-and-circuits/universal-quantum-computation"
  },
  {
    "title": "Putting It Together: Building and Analyzing Qubit Circuits",
    "searchTitle": "HZH = X: Analyzing Single-Qubit Circuits",
    "description": "A single-qubit circuit is a series of gates on one qubit. How to work out what it does, with a proof that H, then Z, then H equals X.",
    "course": "qubits-and-quantum-states",
    "module": "building-qubit-circuits",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/global-and-relative-phase",
      "quantum-computing/qubits-and-quantum-states/quantum-gates"
    ],
    "objectives": [
      "Compute the net effect of a sequence of single-qubit gates",
      "Prove the identity $HZH = X$ and explain what it means geometrically",
      "Predict measurement statistics after a multi-gate sequence"
    ],
    "slug": "quantum-computing/qubits-and-quantum-states/building-qubit-circuits"
  },
  {
    "title": "Complex Numbers for Quantum Mechanics",
    "searchTitle": "Complex Numbers for Quantum Computing",
    "description": "A complex number $a+bi$ is a point in a plane. How to add and multiply such numbers, use Euler's formula, and why phases add.",
    "course": "qubits-and-quantum-states",
    "module": "complex-numbers-for-quantum-mechanics",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 28,
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/what-is-a-qubit"
    ],
    "objectives": [
      "Add, multiply, and conjugate complex numbers confidently",
      "Convert between rectangular and polar form using Euler's formula",
      "Explain why multiplying complex numbers adds their phases"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/mathematical-foundations/complex-numbers-for-physics",
        "note": "The general-purpose version of this same toolkit, including a further derivation (De Moivre, roots of unity) this lesson doesn't need yet."
      }
    ],
    "slug": "quantum-computing/qubits-and-quantum-states/complex-numbers-for-quantum-mechanics"
  },
  {
    "title": "Dirac Notation",
    "searchTitle": "Dirac Notation: Bras, Kets and Inner Products",
    "description": "Dirac notation writes a quantum state as a ket, such as $|0\\rangle$. Bras, inner products and matrices acting on kets, for qubits.",
    "course": "qubits-and-quantum-states",
    "module": "dirac-notation",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 36,
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/complex-numbers-for-quantum-mechanics"
    ],
    "objectives": [
      "Explain what a bra is and how it relates to a ket",
      "Compute inner products between qubit states",
      "Use orthonormality to simplify bra-ket expressions",
      "Apply a $2\\times2$ matrix to a ket, read the Pauli matrices X, Y and Z off their columns, and multiply two $2\\times2$ matrices in the right order"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/mathematical-foundations/bra-ket-formalism",
        "note": "The same ket/bra/inner-product notation developed for a general vector space, plus outer products and the completeness relation this lesson doesn't cover."
      }
    ],
    "slug": "quantum-computing/qubits-and-quantum-states/dirac-notation"
  },
  {
    "title": "Global Phase vs. Relative Phase",
    "description": "A global phase can't be measured. A relative phase between two amplitudes can. Proofs of both, and how to tell the two apart.",
    "course": "qubits-and-quantum-states",
    "module": "global-and-relative-phase",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/single-qubit-rotations"
    ],
    "objectives": [
      "Prove that a global phase changes no measurement probability in any basis",
      "Prove that a relative phase does change some measurement probabilities",
      "Identify whether two given states differ by global phase, relative phase, or neither"
    ],
    "slug": "quantum-computing/qubits-and-quantum-states/global-and-relative-phase"
  },
  {
    "title": "Measurement and Probability",
    "searchTitle": "Qubit Measurement: The Born Rule in Any Basis",
    "description": "Measuring a qubit gives one of two outcomes, with probabilities set by its state. The Born rule for any basis, not only 0 and 1.",
    "course": "qubits-and-quantum-states",
    "module": "measurement-and-probability",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/the-bloch-sphere"
    ],
    "objectives": [
      "State the projective measurement postulate using inner products",
      "Compute measurement probabilities in bases other than the computational basis",
      "Explain why a single measurement can't reveal a state's amplitudes"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/mathematical-foundations/inner-products-and-orthogonality",
        "note": "The general inner-product and orthogonality machinery this lesson's Born rule $P(e_i) = |\\langle e_i|\\psi\\rangle|^2$ is a direct, qubit-specific instance of."
      },
      {
        "slug": "quantum-hardware/control-and-readout/qubit-readout-techniques",
        "note": "This lesson's idealized, instantaneous projective measurement, contrasted there against how a real device reads out a qubit: indirectly, and imperfectly."
      }
    ],
    "slug": "quantum-computing/qubits-and-quantum-states/measurement-and-probability"
  },
  {
    "title": "Quantum Gates",
    "searchTitle": "Quantum Gates: X, Y, Z, H, S and T",
    "description": "The X, Y, Z, H, S, and T gates: what they do to a qubit, why they must be unitary, and how each one moves the Bloch vector.",
    "course": "qubits-and-quantum-states",
    "module": "quantum-gates",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/measurement-and-probability"
    ],
    "objectives": [
      "Explain why quantum gates must be unitary",
      "Apply X, Y, Z, H, S, and T to a given state by matrix multiplication",
      "Describe each gate as a specific rotation of the Bloch vector"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/mathematical-foundations/linear-operators",
        "note": "The general theory of linear operators and matrix representation, which every gate here is a specific (unitary) example of."
      }
    ],
    "slug": "quantum-computing/qubits-and-quantum-states/quantum-gates"
  },
  {
    "title": "Quantum States and State Vectors",
    "searchTitle": "Qubit State Vectors and Superposition",
    "description": "A qubit's state is a vector of two complex amplitudes, with length 1. Why vectors allow superposition and interference.",
    "course": "qubits-and-quantum-states",
    "module": "quantum-states-and-state-vectors",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/dirac-notation"
    ],
    "objectives": [
      "State the vector-space postulate that permits superposition",
      "Explain why quantum interference has no classical-probability analogue",
      "Derive that a normalized qubit state (up to global phase) has 2 real parameters"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/classical-to-quantum/the-postulates-of-quantum-mechanics",
        "note": "The general state-space postulate (Postulate 1) this lesson specializes to a qubit's 2-dimensional Hilbert space; the same interference argument in its fully general form."
      }
    ],
    "slug": "quantum-computing/qubits-and-quantum-states/quantum-states-and-state-vectors"
  },
  {
    "title": "Single-Qubit Rotations",
    "searchTitle": "Single-Qubit Rotations: Rx, Ry and Rz Gates",
    "description": "$R_x$, $R_y$ and $R_z$ turn a qubit's Bloch vector about the x, y or z axis by any angle. The general formula, and where H and T fit.",
    "course": "qubits-and-quantum-states",
    "module": "single-qubit-rotations",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/quantum-gates"
    ],
    "objectives": [
      "State the general axis-angle rotation formula for a single qubit",
      "Compute $R_x$, $R_y$, $R_z$ as special cases and connect them to X, Y, Z, H, S, T",
      "Predict how $R_z(\\theta)$ affects $\\theta$ and $\\varphi$ separately"
    ],
    "related": [
      {
        "slug": "quantum-software/compilation-and-hybrid-algorithms/gate-decomposition",
        "note": "That lesson rewrites the named gates (H, X, S, T, ...) into the $R_z$/$R_y$ rotations this lesson derives, a step toward whatever native gates a device actually offers."
      }
    ],
    "slug": "quantum-computing/qubits-and-quantum-states/single-qubit-rotations"
  },
  {
    "title": "The Bloch Sphere",
    "searchTitle": "Bloch Sphere Explained: Qubit Angles θ and φ",
    "description": "The Bloch sphere shows a qubit's state as a point on a sphere. Where the angles $\\theta$ and $\\varphi$ come from, and what they tell you.",
    "course": "qubits-and-quantum-states",
    "module": "the-bloch-sphere",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "symbols": [
      "up",
      "down"
    ],
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/quantum-states-and-state-vectors"
    ],
    "objectives": [
      "Derive the canonical form $|\\psi\\rangle = \\cos(\\theta/2)|0\\rangle + e^{i\\varphi}\\sin(\\theta/2)|1\\rangle$",
      "Convert between amplitudes $(\\alpha,\\beta)$ and Bloch coordinates $(\\theta,\\varphi)$ and ($x$, $y$, $z$)",
      "Read the geometric meaning of a state directly off its position on the sphere"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/angular-momentum-and-spin/spin-one-half-systems",
        "note": "The physics origin of this two-level system, worked out from angular momentum first."
      }
    ],
    "slug": "quantum-computing/qubits-and-quantum-states/the-bloch-sphere"
  },
  {
    "title": "What Is a Qubit?",
    "searchTitle": "What Is a Qubit? Formula and Notation",
    "description": "A qubit is the quantum version of a bit. It can combine 0 and 1 until measured, and its state is written $\\alpha|0\\rangle+\\beta|1\\rangle$.",
    "course": "qubits-and-quantum-states",
    "module": "what-is-a-qubit",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 30,
    "symbols": [
      "up",
      "down",
      "instrument",
      "classical"
    ],
    "prerequisites": [],
    "objectives": [
      "Explain why a classical bit can't describe a quantum system",
      "Write a qubit state in Dirac notation and check it's normalized",
      "Compute measurement probabilities from a qubit's amplitudes"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/angular-momentum-and-spin/the-stern-gerlach-experiment",
        "note": "Where the two outcomes come from, and why measuring spin along a second axis erases the first answer."
      }
    ],
    "slug": "quantum-computing/qubits-and-quantum-states/what-is-a-qubit"
  },
  {
    "title": "Calibration",
    "searchTitle": "Rabi Oscillations: Qubit Calibration",
    "description": "A qubit driven on resonance swings between 0 and 1: a Rabi oscillation, or Rabi cycle. A scan of the pulse length gives the Rabi frequency.",
    "course": "control-and-readout",
    "module": "calibration",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-hardware/control-and-readout/qubit-readout-techniques"
    ],
    "objectives": [
      "Explain why every control parameter (Rabi frequency, resonance frequency) must be measured, not assumed",
      "Describe the Rabi calibration procedure: scan pulse duration, locate the first population peak",
      "Recover an unknown Rabi frequency numerically from scanned population-transfer data"
    ],
    "slug": "quantum-hardware/control-and-readout/calibration"
  },
  {
    "title": "Control Electronics",
    "searchTitle": "Quantum Gates as Microwave Pulses",
    "description": "How a gate such as X becomes a microwave pulse with a certain length and amplitude.",
    "course": "control-and-readout",
    "module": "control-electronics",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-hardware/control-and-readout/cryogenic-systems"
    ],
    "objectives": [
      "Explain how a classical microwave pulse implements a single-qubit rotation via resonant driving",
      "Compute pulse duration for any target rotation angle, such as $\\pi/3$ or $\\pi/2$",
      "Distinguish pulse duration control from pulse amplitude control as two equivalent ways to reach the same rotation"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/approximation-methods/time-dependent-perturbation-theory",
        "note": "The exact two-level Rabi solution used here to drive a qubit, compared there against first-order perturbation theory."
      }
    ],
    "slug": "quantum-hardware/control-and-readout/control-electronics"
  },
  {
    "title": "Cryogenic Systems",
    "searchTitle": "Cryogenic Systems for Quantum Computers",
    "description": "Why a 5 GHz qubit needs millikelvin cooling, worked out from the number of thermal photons, and how a dilution refrigerator gets there.",
    "course": "control-and-readout",
    "module": "cryogenic-systems",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-hardware/physical-qubit-platforms/capstone-comparing-qubit-platforms"
    ],
    "objectives": [
      "State the thermal photon occupation formula and explain what a large vs. small $\\bar{n}$ means physically for a qubit",
      "Compute $\\bar{n}$ for a realistic qubit frequency at several temperatures and decide whether cooling to 4 K is enough",
      "Describe a dilution refrigerator's staged cooling at a conceptual level"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/classical-to-quantum/the-quantum-harmonic-oscillator",
        "note": "The equally spaced ħω energy ladder whose thermal population the Bose-Einstein formula gives, which is why a qubit needs millikelvin cooling to sit reliably in its ground state."
      }
    ],
    "slug": "quantum-hardware/control-and-readout/cryogenic-systems"
  },
  {
    "title": "Qubit Readout Techniques",
    "searchTitle": "Qubit Readout Through a Resonator",
    "description": "A superconducting qubit is read through a resonator whose frequency depends on the qubit's state, and the answer is sometimes wrong.",
    "course": "control-and-readout",
    "module": "qubit-readout-techniques",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-hardware/control-and-readout/control-electronics"
    ],
    "objectives": [
      "Explain the dispersive readout scheme at a conceptual level: measuring a resonator, not the qubit directly",
      "State why readout fidelity is an imperfect probabilistic quantity, distinct from ideal projective measurement",
      "Connect readout error to the broader error budget alongside gate errors and decoherence"
    ],
    "related": [
      {
        "slug": "quantum-computing/qubits-and-quantum-states/measurement-and-probability",
        "note": "The idealized, instantaneous projective measurement that imperfect, indirect hardware readout only approximates."
      }
    ],
    "slug": "quantum-hardware/control-and-readout/qubit-readout-techniques"
  },
  {
    "title": "Crosstalk",
    "searchTitle": "Crosstalk in Quantum Computers",
    "description": "When a pulse meant for one qubit also turns its neighbor, and how much fidelity that costs.",
    "course": "noise-decoherence-and-scaling",
    "module": "crosstalk",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence"
    ],
    "objectives": [
      "Explain crosstalk as an unwanted multi-qubit effect, distinct from $T_{1}/T_{2}$'s single-qubit picture",
      "Compute the fidelity loss from a small unwanted rotation leaking onto a spectator qubit",
      "Trace why crosstalk gets structurally worse as qubit count and density increase"
    ],
    "slug": "quantum-hardware/noise-decoherence-and-scaling/crosstalk"
  },
  {
    "title": "Roadmaps to Fault Tolerance",
    "searchTitle": "Physical Qubits per Logical Qubit",
    "description": "With the surface code, one logical qubit is often estimated to take hundreds to thousands of physical qubits. Also what NISQ means.",
    "course": "noise-decoherence-and-scaling",
    "module": "roadmaps-to-fault-tolerance",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-hardware/noise-decoherence-and-scaling/scaling-challenges"
    ],
    "objectives": [
      "Summarize how this course's noise sources feed into the physical-to-logical qubit overhead question",
      "Explain the NISQ (noisy intermediate-scale quantum) era's defining characteristic",
      "State what 'fault tolerant' means as a target, distinguishing it from 'more qubits'"
    ],
    "related": [
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
        "note": "The qualitative threshold and overhead argument this lesson puts numbers on: how many physical qubits one logical qubit costs, and why the answer depends on the physical error rate."
      }
    ],
    "slug": "quantum-hardware/noise-decoherence-and-scaling/roadmaps-to-fault-tolerance"
  },
  {
    "title": "Scaling Challenges",
    "searchTitle": "Why Scaling Quantum Computers Is Hard",
    "description": "Why a thousand gates that are each 99.9% right succeed together less than 37% of the time.",
    "course": "noise-decoherence-and-scaling",
    "module": "scaling-challenges",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-hardware/noise-decoherence-and-scaling/crosstalk"
    ],
    "objectives": [
      "Compute how per-gate error compounds multiplicatively across a circuit of many sequential gates",
      "Explain why qubit count alone is an incomplete measure of a device's usefulness",
      "Connect compounding error directly to Error Correction & Fault Tolerance's threshold theorem"
    ],
    "slug": "quantum-hardware/noise-decoherence-and-scaling/scaling-challenges"
  },
  {
    "title": "Sources of Noise",
    "searchTitle": "Sources of Noise in Quantum Computers",
    "description": "Where the errors in a quantum device come from, sorted into coherent and incoherent.",
    "course": "noise-decoherence-and-scaling",
    "module": "sources-of-noise",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-hardware/control-and-readout/calibration"
    ],
    "objectives": [
      "Distinguish coherent errors (miscalibration, systematic) from incoherent errors (environmental decoherence)",
      "Name at least four concrete physical noise sources across the hardware platforms covered earlier",
      "Explain why classifying a noise source correctly (coherent vs. incoherent) determines how it can be mitigated"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/advanced-quantum-mechanics/decoherence-and-the-quantum-to-classical-transition",
        "note": "The abstract mathematics behind incoherent errors: a numerical demonstration of why environmental coupling is irreversible and can't be recalibrated away."
      },
      {
        "slug": "quantum-software/simulating-quantum-systems/noise-simulation",
        "note": "The same coherent-versus-incoherent distinction, implemented: how a simulator injects the incoherent channels cataloged here."
      }
    ],
    "slug": "quantum-hardware/noise-decoherence-and-scaling/sources-of-noise"
  },
  {
    "title": "T1 & T2 Decoherence",
    "searchTitle": "T1 and T2 Times of a Qubit",
    "description": "T1 sets how fast a qubit loses energy, T2 how fast it loses its phase. What they mean, how they are measured, and why T2 ≤ 2T1.",
    "course": "noise-decoherence-and-scaling",
    "module": "t1-and-t2-decoherence",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-hardware/noise-decoherence-and-scaling/sources-of-noise"
    ],
    "objectives": [
      "State the definitions of $T_{1}$ (energy relaxation time) and $T_{2}$ (the total coherence time, distinct from the pure-dephasing time $T_\\varphi$) as continuous exponential decay constants",
      "Connect $T_{1}/T_{2}$ to the discrete Kraus-channel model through the per-step damping probability $1-\\exp(-dt/T)$",
      "Derive where the inequality $T_{2} \\le 2T_{1}$ comes from, and state the Markovian, exponential-decay hypothesis it rests on"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators",
        "note": "The Kraus-operator machinery behind T1/T2 decay was built here first, in the general case."
      },
      {
        "slug": "quantum-mechanics/advanced-quantum-mechanics/decoherence-and-the-quantum-to-classical-transition",
        "note": "The same loss of coherence treated as a general mathematical process. On hardware it is measured as T1 and T2."
      }
    ],
    "slug": "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence"
  },
  {
    "title": "Capstone: Comparing Qubit Platforms",
    "searchTitle": "Superconducting vs Ion Trap and Other Qubits",
    "description": "Superconducting, trapped-ion, neutral-atom, photonic and spin qubits compared: coherence, speed, fidelity, connectivity and scale.",
    "course": "physical-qubit-platforms",
    "module": "capstone-comparing-qubit-platforms",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-hardware/physical-qubit-platforms/spin-qubits"
    ],
    "objectives": [
      "Compare all five platforms on the same five axes: coherence time, gate speed, two-qubit gate fidelity, connectivity, and scalability path",
      "Explain why no platform dominates on every axis simultaneously",
      "Identify which platform a given application's priorities (e.g. long computations vs. fast iteration) would favor"
    ],
    "slug": "quantum-hardware/physical-qubit-platforms/capstone-comparing-qubit-platforms"
  },
  {
    "title": "Neutral Atoms",
    "searchTitle": "Neutral-Atom Qubits and Optical Tweezers",
    "description": "Neutral-atom qubits are uncharged atoms held by focused laser light in arrays you can rearrange. Two-qubit gates use the Rydberg blockade.",
    "course": "physical-qubit-platforms",
    "module": "neutral-atoms",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-hardware/physical-qubit-platforms/trapped-ions"
    ],
    "objectives": [
      "Explain how optical tweezers trap a neutral (uncharged) atom, in contrast to an ion trap's electric fields",
      "State why neutral-atom arrays scale differently from trapped-ion chains",
      "Describe Rydberg blockade at a conceptual level as the mechanism enabling two-qubit gates between neutral atoms"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels",
        "note": "A 'Rydberg state' is a hydrogen-like high-n state named, like the Rydberg energy unit, after Johannes Rydberg; the same Eₙ=-13.6 eV/n² physics is why exciting an atom's outer electron to large n gives it the enormous, strongly-interacting orbit Rydberg blockade depends on."
      }
    ],
    "slug": "quantum-hardware/physical-qubit-platforms/neutral-atoms"
  },
  {
    "title": "Photonic Qubits",
    "searchTitle": "Photonic Qubits: Encoding, Loss and Gates",
    "description": "A qubit in the polarization or the path of one photon, which keeps its state well and hardly interacts with others.",
    "course": "physical-qubit-platforms",
    "module": "photonic-qubits",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-hardware/physical-qubit-platforms/neutral-atoms"
    ],
    "objectives": [
      "Explain how a qubit can be encoded in a photon's polarization or spatial path",
      "State why photonic qubits have essentially no decoherence in the usual sense, and what limits them instead (loss)",
      "Account, at a conceptual level, for why two-photon gates are harder than gates on matter-based qubits"
    ],
    "related": [
      {
        "slug": "quantum-computing/quantum-gates-and-circuits/bb84-quantum-key-distribution",
        "note": "Polarization encoding is one way quantum key distribution hardware sends BB84's Z/X-basis qubits (phase and time-bin encoding are others); in that form BB84's abstract H-and-measure protocol is, physically, an experiment built from this lesson's photon optics."
      }
    ],
    "slug": "quantum-hardware/physical-qubit-platforms/photonic-qubits"
  },
  {
    "title": "Spin Qubits",
    "searchTitle": "Spin Qubits in Semiconductor Quantum Dots",
    "description": "A spin qubit stores 0 and 1 in the spin of an electron or nucleus in a semiconductor. Quantum dots, coherence and two-qubit gates.",
    "course": "physical-qubit-platforms",
    "module": "spin-qubits",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-hardware/physical-qubit-platforms/photonic-qubits"
    ],
    "objectives": [
      "Explain how a quantum dot confines a single electron whose spin serves as the qubit",
      "State why spin qubits' small physical size is a scalability advantage, and where that advantage has not yet paid off",
      "Compare spin qubits' coherence/gate-speed regime to superconducting qubits and trapped ions"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/wave-mechanics/the-infinite-square-well",
        "note": "The confinement mechanism behind a quantum dot (a particle trapped by a potential barrier, forcing discrete energy levels), worked out exactly for the idealized box instead of real electrode voltages."
      }
    ],
    "slug": "quantum-hardware/physical-qubit-platforms/spin-qubits"
  },
  {
    "title": "Superconducting Qubits",
    "searchTitle": "How Superconducting Qubits Work: The Transmon",
    "description": "A superconducting qubit is a cold electrical circuit with unevenly spaced energy levels, driven by microwave pulses.",
    "course": "physical-qubit-platforms",
    "module": "superconducting-qubits",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-computing/qubits-and-quantum-states/the-bloch-sphere"
    ],
    "objectives": [
      "Explain why a Josephson junction's nonlinearity is required to isolate a usable two-level qubit from an otherwise-harmonic circuit",
      "State superconducting qubits' typical coherence-time and gate-speed regime, and why both matter for real computation",
      "Compute a single-qubit gate time from a given Rabi frequency using the exact two-level Rabi model"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/classical-to-quantum/the-quantum-harmonic-oscillator",
        "note": "A transmon qubit's energy levels are an anharmonic version of this oscillator."
      }
    ],
    "slug": "quantum-hardware/physical-qubit-platforms/superconducting-qubits"
  },
  {
    "title": "Trapped Ions",
    "searchTitle": "Ion Traps and Trapped-Ion Qubits",
    "description": "An ion trap holds charged atoms in vacuum with oscillating electric fields. As qubits, these ions have slow gates and long coherence.",
    "course": "physical-qubit-platforms",
    "module": "trapped-ions",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-hardware/physical-qubit-platforms/superconducting-qubits"
    ],
    "objectives": [
      "Explain how an ion trap confines a charged atom using oscillating electric fields",
      "State why trapped ions have much longer coherence times than superconducting qubits, and at what cost",
      "Trace how the shared motional (vibrational) mode enables two-qubit gates between any pair of trapped ions, including pairs that aren't neighbors"
    ],
    "slug": "quantum-hardware/physical-qubit-platforms/trapped-ions"
  },
  {
    "title": "Barren Plateaus and Variational Trainability",
    "searchTitle": "Barren Plateaus in Variational Circuits",
    "description": "In a barren plateau, a deep random variational circuit's gradients shrink exponentially as qubits are added. Computed here from 2 to 6 qubits.",
    "course": "advanced-algorithms-and-complexity",
    "module": "barren-plateaus-and-variational-trainability",
    "order": 5,
    "difficulty": "master",
    "estimatedMinutes": 45,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-ii/vqe-a-worked-toy-example",
      "quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits"
    ],
    "objectives": [
      "Derive that a variational circuit's parameter-shift gradient has exactly zero mean over uniformly random parameters",
      "State and motivate the concentration-of-measure argument for why gradient variance shrinks exponentially in qubit count",
      "Verify the exponential shrinkage numerically by scaling a real multi-qubit ansatz from 2 to 6 qubits and measuring actual gradient variance at each size"
    ],
    "related": [
      {
        "slug": "quantum-software/compilation-and-hybrid-algorithms/variational-algorithm-implementation",
        "note": "The variational loop written as code; this lesson explains why that loop can stall as the qubit count grows."
      }
    ],
    "slug": "quantum-mastery/advanced-algorithms-and-complexity/barren-plateaus-and-variational-trainability"
  },
  {
    "title": "BQP and Oracle Complexity",
    "description": "A definition of BQP, and what a speedup proved with an oracle does and doesn't show.",
    "course": "advanced-algorithms-and-complexity",
    "module": "bqp-and-oracle-complexity",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 50,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-ii/capstone-hybrid-algorithms-nisq-and-honest-scope",
      "quantum-computing/quantum-algorithms-i/grovers-algorithm-amplitude-amplification",
      "quantum-computing/quantum-algorithms-i/simons-algorithm"
    ],
    "objectives": [
      "State the formal definition of BQP as a bounded-error, polynomial-time uniform quantum circuit class",
      "Prove precisely that Deutsch-Jozsa's and Simon's algorithms establish oracle-relative query-complexity separations, not unconditional time-complexity separations",
      "Delimit exactly what the BBBV $\\Omega(\\sqrt{N})$ lower bound does and does not establish about quantum search, and connect this to the 'provably optimal / promise-dependent / heuristic' taxonomy"
    ],
    "related": [
      {
        "slug": "quantum-computing/quantum-algorithms-ii/capstone-hybrid-algorithms-nisq-and-honest-scope",
        "note": "That capstone names the 'provably optimal / promise-dependent / heuristic' taxonomy without proving it; this lesson supplies the missing proofs for its first two categories."
      },
      {
        "slug": "apex/quantum-complexity-theory/complexity-classes-p-np-and-bqp",
        "note": "Where BQP's place among classical classes is mapped out, building on the oracle-relative picture proved here."
      },
      {
        "slug": "apex/quantum-complexity-theory/query-complexity-and-lower-bounds",
        "note": "The BBBV bound stated here, followed by the adversary and polynomial methods that prove such lower bounds in general."
      }
    ],
    "slug": "quantum-mastery/advanced-algorithms-and-complexity/bqp-and-oracle-complexity"
  },
  {
    "title": "Capstone: What Scale Actually Requires",
    "searchTitle": "Limits on Scaling Up Quantum Algorithms",
    "description": "Oracle separations, Trotter errors and barren plateaus: what lies between a toy result and a useful one.",
    "course": "advanced-algorithms-and-complexity",
    "module": "capstone-what-scale-actually-requires",
    "order": 6,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mastery/advanced-algorithms-and-complexity/bqp-and-oracle-complexity",
      "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization",
      "quantum-mastery/advanced-algorithms-and-complexity/quantum-walks",
      "quantum-mastery/advanced-algorithms-and-complexity/phase-estimation-precision-and-qft-depth",
      "quantum-mastery/advanced-algorithms-and-complexity/barren-plateaus-and-variational-trainability"
    ],
    "objectives": [
      "Synthesize BQP's oracle-relative separations, Trotterization's error bound, and barren plateaus' variance scaling into one account of what scale requires",
      "Explain why every exactly-verified toy result on the way here sits on the near side of all three walls",
      "State, without exaggeration in either direction, what real research is doing about each wall",
      "Recognize the shape all three walls share: each is a precise limit with a stated domain, and none is a proof that quantum advantage at scale is impossible"
    ],
    "related": [
      {
        "slug": "apex/fault-tolerance-frontiers/capstone-resource-estimation-for-a-real-algorithm",
        "note": "This lesson names the three walls; that capstone carries one real algorithm through the full resource-estimation pipeline to a qubit count."
      }
    ],
    "slug": "quantum-mastery/advanced-algorithms-and-complexity/capstone-what-scale-actually-requires"
  },
  {
    "title": "Hamiltonian Simulation and Trotterization",
    "description": "Simulating time evolution in short steps when the terms of H don't commute, with a bound on the error.",
    "course": "advanced-algorithms-and-complexity",
    "module": "hamiltonian-simulation-and-trotterization",
    "order": 2,
    "difficulty": "master",
    "estimatedMinutes": 50,
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/time-evolution-and-the-schrodinger-equation",
      "quantum-computing/quantum-algorithms-ii/the-quantum-period-finding-circuit",
      "quantum-software/compilation-and-hybrid-algorithms/gate-decomposition"
    ],
    "objectives": [
      "Derive the first-order Trotter-Suzuki single-step error via direct Taylor expansion of matrix exponentials",
      "Prove a total-error bound over n steps from the lemma that errors of unitary products add",
      "Verify the derivation numerically on a real 2-qubit Hamiltonian, comparing Trotterization against exact matrix exponentiation"
    ],
    "slug": "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization"
  },
  {
    "title": "Phase Estimation Precision and QFT Depth",
    "searchTitle": "Phase Estimation Accuracy and QFT Gate Count",
    "description": "How often quantum phase estimation gives the closest answer when the phase doesn't fit in t bits, and how many gates its QFT needs.",
    "course": "advanced-algorithms-and-complexity",
    "module": "phase-estimation-precision-and-qft-depth",
    "order": 4,
    "difficulty": "master",
    "estimatedMinutes": 45,
    "prerequisites": [
      "quantum-computing/quantum-algorithms-i/quantum-phase-estimation",
      "quantum-computing/quantum-algorithms-i/the-quantum-fourier-transform"
    ],
    "objectives": [
      "Derive the exact closed-form measurement probability of QPE for an arbitrary (not necessarily exactly representable) phase, via geometric series",
      "Prove the $4/\\pi^2$ worst-case success probability guarantee and a per-outcome tail-probability bound from that closed form",
      "Count the exact QFT gate cost and a provable error bound for an approximate QFT that drops small-angle controlled-phase gates"
    ],
    "slug": "quantum-mastery/advanced-algorithms-and-complexity/phase-estimation-precision-and-qft-depth"
  },
  {
    "title": "Quantum Walks",
    "searchTitle": "Quantum Walk vs Random Walk",
    "description": "After t steps a quantum walk has spread in proportion to t, a random walk only like √t. Derived, then checked by simulating a coined walk.",
    "course": "advanced-algorithms-and-complexity",
    "module": "quantum-walks",
    "order": 3,
    "difficulty": "master",
    "estimatedMinutes": 45,
    "prerequisites": [
      "quantum-mastery/advanced-algorithms-and-complexity/hamiltonian-simulation-and-trotterization",
      "quantum-computing/quantum-algorithms-i/grovers-algorithm-oracle-and-diffusion"
    ],
    "objectives": [
      "Derive the coined discrete-time quantum walk on a line from a coin operator and a conditional shift operator",
      "Read off the walk's momentum-space dispersion relation and show it forces ballistic (∝$t$) rather than diffusive $(\\propto\\sqrt{t})$ spreading",
      "Verify ballistic vs. diffusive spreading numerically for a real coined walk against a real classical random walk, and connect continuous-time quantum walks to Hamiltonian simulation of a graph's adjacency matrix"
    ],
    "slug": "quantum-mastery/advanced-algorithms-and-complexity/quantum-walks"
  },
  {
    "title": "Capstone: What Rigor Buys You",
    "searchTitle": "Rigor in Quantum Mechanics: When It Matters",
    "description": "Four shortcuts from the earlier courses, checked against the theorems, and one case where a shortcut fails.",
    "course": "hilbert-space-and-spectral-theory",
    "module": "capstone-what-rigor-buys-you",
    "order": 6,
    "difficulty": "master",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mastery/hilbert-space-and-spectral-theory/hilbert-spaces-and-self-adjointness",
      "quantum-mastery/hilbert-space-and-spectral-theory/the-spectral-theorem-for-unbounded-operators",
      "quantum-mastery/hilbert-space-and-spectral-theory/continuous-spectra-and-rigged-hilbert-space",
      "quantum-mastery/hilbert-space-and-spectral-theory/greens-functions-and-resolvents",
      "quantum-mastery/hilbert-space-and-spectral-theory/sturm-liouville-theory"
    ],
    "objectives": [
      "State precisely which four heuristic shortcuts from the Quantum Mechanics courses this course made rigorous, and what each one turned out to actually require",
      "Explain why none of those shortcuts ever produced a wrong physical prediction, using this course's own theorems as the reason rather than luck",
      "Identify a case (self-adjoint extensions) where informal reasoning alone would not have been enough, and why the Quantum Mechanics courses never ran into it"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/advanced-quantum-mechanics/capstone-operators-and-paths",
        "note": "That capstone closed Advanced Topics in Quantum Mechanics by stating what remains open across formulations; this one closes Hilbert Space & Spectral Theory by stating what was already settled underneath the earlier courses' working shortcuts."
      }
    ],
    "slug": "quantum-mastery/hilbert-space-and-spectral-theory/capstone-what-rigor-buys-you"
  },
  {
    "title": "Continuous Spectra and Rigged Hilbert Space",
    "description": "The momentum state |p⟩ has infinite length, so it is not in the Hilbert space. A rigged Hilbert space is a larger setting where it belongs.",
    "course": "hilbert-space-and-spectral-theory",
    "module": "continuous-spectra-and-rigged-hilbert-space",
    "order": 3,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mastery/hilbert-space-and-spectral-theory/the-spectral-theorem-for-unbounded-operators",
      "quantum-mechanics/wave-mechanics/momentum-space-and-the-fourier-transform"
    ],
    "objectives": [
      "Derive directly that the momentum eigenfunction $\\phi_{p}(x) = \\exp(ipx/\\hbar)$ has infinite $L^2$ norm, hence is not a Hilbert-space vector",
      "Build the Gelfand triple $\\Phi \\subset  H\\subset \\Phi '$ and state precisely what kind of object $|p\\rangle$ actually is",
      "Verify $\\langle p|p'\\rangle = \\delta(p-p')$ as a delta-sequence limit, not an asserted identity"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/wave-mechanics/momentum-space-and-the-fourier-transform",
        "note": "The Gelfand triple makes every plane-wave step in that lesson rigorous: it is what |p⟩ and ∫|p⟩⟨p|dp=I mean once 'vector in H' is no longer available."
      }
    ],
    "slug": "quantum-mastery/hilbert-space-and-spectral-theory/continuous-spectra-and-rigged-hilbert-space"
  },
  {
    "title": "Green's Functions and Resolvents",
    "searchTitle": "Green's Functions in Quantum Mechanics",
    "description": "As a function of energy, a Green's function has a pole at each bound state and a branch cut along the continuous spectrum. Two are derived.",
    "course": "hilbert-space-and-spectral-theory",
    "module": "greens-functions-and-resolvents",
    "order": 4,
    "difficulty": "master",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mastery/hilbert-space-and-spectral-theory/the-spectral-theorem-for-unbounded-operators",
      "quantum-mechanics/one-dimensional-systems/the-finite-square-well-setting-up-the-equation"
    ],
    "objectives": [
      "Derive the resolvent $R(E) = (E-H)^{-1} = \\Sigma_n P_n/(E-E_n)$ directly from the spectral theorem and identify its poles as bound-state energies",
      "Construct the free-particle and infinite-square-well Green's functions in closed form from a jump condition, and verify the well's poles reproduce the exact known energy levels",
      "Apply the Sokhotski–Plemelj imaginary-part identity and connect it to why the continuous spectrum shows up as a branch cut rather than isolated poles"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/one-dimensional-systems/solving-the-finite-well-numerically",
        "note": "That lesson found the finite well's bound states by bisection on a transcendental condition; this lesson's resolvent poles are the same bound states, reached from a completely different direction (an analytic function's singularities) and cross-checked against the infinite well's exact closed-form spectrum."
      }
    ],
    "slug": "quantum-mastery/hilbert-space-and-spectral-theory/greens-functions-and-resolvents"
  },
  {
    "title": "Hilbert Spaces and Self-Adjointness",
    "searchTitle": "Hermitian vs Self-Adjoint Operators",
    "description": "In infinite dimensions, a Hermitian operator is self-adjoint only if its domain is right. Checked for momentum on a line and a half-line.",
    "course": "hilbert-space-and-spectral-theory",
    "module": "hilbert-spaces-and-self-adjointness",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/the-position-and-momentum-operators",
      "quantum-mechanics/mathematical-foundations/hermitian-operators"
    ],
    "objectives": [
      "State precisely what makes $L^2(\\mathbb{R})$ a Hilbert space (completeness, separability) and why both properties matter physically",
      "Derive, not assert, that a function in the domain of $\\hat{p} = -i\\hbar d/dx$ on the whole line vanishes at $\\pm\\infty$",
      "Distinguish a symmetric (formally Hermitian) operator from a fully self-adjoint one, and settle by an explicit deficiency-subspace calculation whether $\\hat{p}$ on a half-line admits a self-adjoint extension"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/the-hydrogen-atom/the-radial-equation",
        "note": "The radial equation's boundary condition u(0)=0 is a domain choice. It is a condition on the radial Hamiltonian, a second-derivative operator: for l=0 that operator has a one-parameter family of self-adjoint versions on the half-line, and u(0)=0 is the physical one. The radial momentum operator has none at all."
      }
    ],
    "slug": "quantum-mastery/hilbert-space-and-spectral-theory/hilbert-spaces-and-self-adjointness"
  },
  {
    "title": "Sturm-Liouville Theory",
    "searchTitle": "Sturm-Liouville Theory in Quantum Mechanics",
    "description": "The Sturm-Liouville equation, with proofs that its eigenvalues are real and its eigenfunctions orthogonal, checked on the infinite well.",
    "course": "hilbert-space-and-spectral-theory",
    "module": "sturm-liouville-theory",
    "order": 5,
    "difficulty": "master",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mastery/hilbert-space-and-spectral-theory/hilbert-spaces-and-self-adjointness",
      "quantum-mechanics/the-hydrogen-atom/the-radial-equation"
    ],
    "objectives": [
      "Derive the Sturm-Liouville orthogonality theorem from Lagrange's identity and a vanishing boundary term",
      "Establish that Sturm-Liouville eigenvalues are real, by the same boundary-term technique applied to a function and its own conjugate",
      "Show explicitly that the infinite square well and the hydrogen radial equation are both special cases of one Sturm-Liouville problem, with the same p and w but different q, intervals and boundary conditions"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/the-hydrogen-atom/the-radial-equation",
        "note": "The radial equation's u(0)=0 boundary condition and its equation, shaped like the 1D Schrödinger equation, are Sturm-Liouville data: p = 1, q equal to twice the effective potential, w = 1 and λ = 2E."
      }
    ],
    "slug": "quantum-mastery/hilbert-space-and-spectral-theory/sturm-liouville-theory"
  },
  {
    "title": "The Spectral Theorem for Unbounded Operators",
    "description": "The spectral theorem writes a self-adjoint operator as an integral over its spectrum. For a finite matrix it is a sum over eigenvalues.",
    "course": "hilbert-space-and-spectral-theory",
    "module": "the-spectral-theorem-for-unbounded-operators",
    "order": 2,
    "difficulty": "master",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mastery/hilbert-space-and-spectral-theory/hilbert-spaces-and-self-adjointness",
      "quantum-mechanics/operators-observables-measurement/spectral-decomposition-and-degeneracy"
    ],
    "objectives": [
      "State the projection-valued-measure (PVM) form of the spectral theorem for a self-adjoint operator",
      "Derive explicitly how the discrete-spectrum case reduces to Spectral Decomposition and Degeneracy's $A = \\Sigma\\lambda_i|e_i\\rangle\\langle e_i|$ formula",
      "Restate the measurement postulate (discrete and continuous) as one unified statement, $P(\\text{outcome}\\in\\Delta) = \\langle\\psi|E(\\Delta)|\\psi\\rangle$"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/operators-observables-measurement/spectral-decomposition-and-degeneracy",
        "note": "That lesson stated A=Σλᵢ Pᵢ. Here the same formula comes out of the general theorem as its discrete-spectrum case."
      }
    ],
    "slug": "quantum-mastery/hilbert-space-and-spectral-theory/the-spectral-theorem-for-unbounded-operators"
  },
  {
    "title": "CSS Codes and the General Stabilizer Formalism",
    "searchTitle": "CSS Codes and the Steane Code",
    "description": "The Steane code stores one qubit in seven and corrects any error on one of them. Its checks are built from one classical Hamming code.",
    "course": "quantum-information-theory",
    "module": "css-codes-and-the-general-stabilizer-formalism",
    "order": 7,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics",
      "quantum-computing/error-correction-and-fault-tolerance/surface-codes-a-conceptual-introduction"
    ],
    "objectives": [
      "Define general [[n,k,d]] stabilizer codes and the CSS construction from two nested classical linear codes",
      "Construct the Steane [[7,1,3]] code's stabilizer generators explicitly from the classical Hamming[7,4,3] code",
      "Check that every stabilizer generator commutes, by classical linear algebra and on the 128-dimensional operators, and find the code's exact distance"
    ],
    "related": [
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/surface-codes-a-conceptual-introduction",
        "note": "Surface codes are also CSS codes, built the same way from a different (topological, not Hamming) pair of classical codes. The construction proved here is the one outlined there."
      }
    ],
    "slug": "quantum-mastery/quantum-information-theory/css-codes-and-the-general-stabilizer-formalism"
  },
  {
    "title": "Quantum Channels: Kraus and Choi",
    "searchTitle": "Quantum Channels: Kraus Form and Choi Matrix",
    "description": "A quantum channel is the rule for how a state changes, noise included. A proof that every channel has a Kraus form, using the Choi matrix.",
    "course": "quantum-information-theory",
    "module": "quantum-channels-kraus-and-choi",
    "order": 3,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators",
      "quantum-mastery/quantum-information-theory/schmidt-decomposition-and-purification"
    ],
    "objectives": [
      "Define the Choi matrix of a quantum channel and prove complete positivity is equivalent to Choi-matrix positive semi-definiteness",
      "Prove trace-preservation corresponds to the Choi matrix's output-partial-trace equaling the identity",
      "Reconstruct a channel's Kraus operators directly from its Choi matrix's eigendecomposition, verified against a real channel"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-information-theory/the-lindblad-master-equation",
        "note": "The Lindblad equation generates a continuous family of CP maps; every snapshot of it has a Choi matrix obeying the positivity condition proved here."
      }
    ],
    "slug": "quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi"
  },
  {
    "title": "Relative Entropy and Mixed-State Entanglement",
    "searchTitle": "Quantum Relative Entropy and Concurrence",
    "description": "Quantum relative entropy measures how different two states are. Why it is never negative, then concurrence for a mixed two-qubit state.",
    "course": "quantum-information-theory",
    "module": "relative-entropy-and-mixed-state-entanglement",
    "order": 5,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/concurrence-a-two-qubit-measure",
      "quantum-mastery/quantum-information-theory/trace-distance-and-fidelity"
    ],
    "objectives": [
      "Define quantum relative entropy and prove its non-negativity via Klein's inequality",
      "State the general (mixed-state) Wootters concurrence formula and prove it reduces to the pure-state formula",
      "Compute the Wootters concurrence exactly for a properly mixed two-qubit state, using only the closed-form $2\\times2$ eigenvalue formula"
    ],
    "related": [
      {
        "slug": "quantum-computing/entanglement-and-measurement/concurrence-a-two-qubit-measure",
        "note": "That lesson states the general mixed-state formula without computing it. Here it is computed."
      },
      {
        "slug": "quantum-computing/entanglement-and-measurement/entanglement-entropy-for-pure-states",
        "note": "The pure-state entanglement measure that this lesson generalizes to mixed states."
      }
    ],
    "slug": "quantum-mastery/quantum-information-theory/relative-entropy-and-mixed-state-entanglement"
  },
  {
    "title": "Rigorous Teleportation and Superdense Coding",
    "searchTitle": "Noisy Teleportation and Superdense Coding",
    "description": "With a noisy Bell pair, teleported states can come out changed and superdense-coded bits wrong. Worked out exactly for a dephased pair.",
    "course": "quantum-information-theory",
    "module": "rigorous-teleportation-and-superdense-coding",
    "order": 6,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/quantum-teleportation",
      "quantum-computing/quantum-gates-and-circuits/superdense-coding",
      "quantum-mastery/quantum-information-theory/trace-distance-and-fidelity"
    ],
    "objectives": [
      "Re-derive teleportation as a single explicit quantum channel on density matrices, summed over Alice's four measurement branches",
      "Prove this channel equals the identity channel exactly for a perfect Bell pair",
      "Compute the exact fidelity loss teleportation and superdense coding suffer when the shared Bell pair is itself mixed"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi",
        "note": "The teleportation channel built here is assembled from projectors, a partial trace and conditional corrections instead of a Kraus sum, so its complete positivity has to be checked. The Choi criterion there is the general test for that."
      }
    ],
    "slug": "quantum-mastery/quantum-information-theory/rigorous-teleportation-and-superdense-coding"
  },
  {
    "title": "Schmidt Decomposition and Purification",
    "description": "The Schmidt decomposition writes a pure state of two systems as one sum of matched pairs. Proved with the SVD, then used for purification.",
    "course": "quantum-information-theory",
    "module": "schmidt-decomposition-and-purification",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/entanglement-entropy-for-pure-states",
      "quantum-computing/entanglement-and-measurement/partial-trace-and-reduced-states"
    ],
    "objectives": [
      "Prove the Schmidt decomposition theorem for a bipartite pure state via singular value decomposition of its amplitude matrix",
      "Show the Schmidt coefficients are exactly the eigenvalues shared by both reduced density matrices",
      "Derive purification, every mixed state is the reduced state of some pure state on a larger system, as a direct corollary"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-information-theory/trace-distance-and-fidelity",
        "note": "Uhlmann's theorem there defines fidelity as a maximum of overlaps over all purifications of two states. The result proved here, that any two purifications differ by a unitary on B, says which set that maximum ranges over."
      }
    ],
    "slug": "quantum-mastery/quantum-information-theory/schmidt-decomposition-and-purification"
  },
  {
    "title": "The Lindblad Master Equation",
    "description": "The Lindblad equation describes how a quantum state changes when an environment with no memory disturbs it. Solved for decay and dephasing.",
    "course": "quantum-information-theory",
    "module": "the-lindblad-master-equation",
    "order": 4,
    "difficulty": "master",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi",
      "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence"
    ],
    "objectives": [
      "State the GKLS (Lindblad) form of a Markovian generator and show that it gives completely positive, trace-preserving dynamics to first order in the time step",
      "Solve the Lindblad equation for pure amplitude damping and pure dephasing in closed form",
      "Prove the discrete amplitude-damping Kraus channel is the Lindblad equation evaluated exactly at $t = dt$, and derive the $T_2 \\le 2T_1$ bound from first principles"
    ],
    "related": [
      {
        "slug": "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence",
        "note": "That lesson states $T_2 \\le 2T_1$, on the condition that the noise is Markovian, without deriving it. Here it follows from the generator adding one term per jump operator, and you can see where the Markovian condition is used."
      }
    ],
    "slug": "quantum-mastery/quantum-information-theory/the-lindblad-master-equation"
  },
  {
    "title": "Trace Distance and Fidelity",
    "description": "Two ways to say how close two quantum states are, and the inequalities that connect them.",
    "course": "quantum-information-theory",
    "module": "trace-distance-and-fidelity",
    "order": 2,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mastery/quantum-information-theory/schmidt-decomposition-and-purification",
      "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators"
    ],
    "objectives": [
      "Derive trace distance's variational (Helstrom) characterization and its closed form for qubits",
      "Establish the Uhlmann fidelity's pure-state shortcut and state Uhlmann's theorem",
      "Prove the Fuchs–van de Graaf inequalities relating trace distance and fidelity",
      "Compute real trace-distance and fidelity numbers for amplitude-damping and dephasing channels"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi",
        "note": "Here you measure how far a channel moves one input state. The Choi matrix built there describes a channel independently of any input, for these same two channels at the same strengths."
      }
    ],
    "slug": "quantum-mastery/quantum-information-theory/trace-distance-and-fidelity"
  },
  {
    "title": "Capstone: What Can Be Sent Through Noise",
    "searchTitle": "Quantum Channel Capacity: Bits and Qubits",
    "description": "How many classical bits and how many qubits a noisy channel can carry, and why the two numbers differ.",
    "course": "quantum-shannon-theory",
    "module": "capstone-what-can-be-sent-through-noise",
    "order": 6,
    "difficulty": "master",
    "estimatedMinutes": 45,
    "prerequisites": [
      "quantum-mastery/quantum-shannon-theory/the-data-processing-inequality",
      "quantum-mastery/quantum-shannon-theory/entanglement-distillation-and-typical-subspaces"
    ],
    "objectives": [
      "State the classical capacity of a quantum channel (Holevo-Schumacher-Westmoreland theorem, via the Holevo quantity) and the quantum capacity (via the coherent information, LSD theorem), and explain precisely what each one means operationally",
      "Compute the Holevo quantity for a concrete ensemble sent through a real depolarizing/dephasing channel and compare it to the classical Shannon capacity intuition",
      "Explain why quantum capacity can be zero even when classical capacity through the same channel is positive, and connect this to what a channel destroys and what survives it"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi",
        "note": "This capstone's depolarizing channel is the kind of completely positive, trace-preserving map that lesson's Choi-matrix machinery certifies as physical; this lesson reuses that same Choi-state construction, applied to a maximally entangled input, to prove the entanglement-breaking threshold below."
      }
    ],
    "slug": "quantum-mastery/quantum-shannon-theory/capstone-what-can-be-sent-through-noise"
  },
  {
    "title": "Entanglement Distillation and Typical Subspaces",
    "description": "How many nearly perfect Bell pairs you can get from many copies of a partly entangled state.",
    "course": "quantum-shannon-theory",
    "module": "entanglement-distillation-and-typical-subspaces",
    "order": 5,
    "difficulty": "master",
    "estimatedMinutes": 50,
    "prerequisites": [
      "quantum-mastery/quantum-shannon-theory/quantum-entropy-and-information-measures",
      "quantum-mastery/quantum-information-theory/schmidt-decomposition-and-purification"
    ],
    "objectives": [
      "Explain entanglement distillation: converting many copies of a partially-entangled (or noisy) state into fewer, nearly-perfect Bell pairs using only LOCC",
      "State the typical subspace idea: for many i.i.d. copies of a state, almost all of the probability weight concentrates on a subspace of dimension approximately $2^{n S(\\rho)}$, not the full $2^n$-dimensional space",
      "Connect the typical-subspace dimension directly to the distillable entanglement rate, and to Schumacher compression's classical analogue"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-information-theory/schmidt-decomposition-and-purification",
        "note": "The n-copy joint Schmidt coefficients this lesson builds a typical subspace out of are what that lesson's SVD-based theorem guarantees exist for any bipartite pure state, applied here to $|\\psi\\rangle^{\\otimes n}$ itself."
      }
    ],
    "slug": "quantum-mastery/quantum-shannon-theory/entanglement-distillation-and-typical-subspaces"
  },
  {
    "title": "POVMs and Generalized Measurement",
    "description": "A POVM is a more general quantum measurement. It can tell two overlapping states apart without error, if it may sometimes give no answer.",
    "course": "quantum-shannon-theory",
    "module": "povms-and-generalized-measurement",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 45,
    "prerequisites": [
      "quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi"
    ],
    "objectives": [
      "State the definition of a POVM and show why $\\{E_i\\}$ summing to identity is exactly the condition needed for a valid, unbiased probability distribution",
      "Prove (or derive) Naimark's dilation theorem: every POVM measurement on a system is a projective (von Neumann) measurement on a larger system plus a partial trace",
      "Explain quantum instruments as the general object that specifies both the measurement outcome probabilities and the post-measurement state, and why POVMs alone only give the former",
      "Build the three-effect POVM that unambiguously discriminates two non-orthogonal states, and settle what a two-outcome projective measurement on the same qubit can do by comparison"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi",
        "note": "Every POVM element here is built the same way that lesson's Kraus operators build a channel ($E_i = K_i^\\dagger K_i$); this lesson's Naimark dilation is the measurement-only special case of that lesson's enlarge-then-project idea, and its Choi-positivity argument is reused almost verbatim to prove the completeness relation below."
      },
      {
        "slug": "quantum-mechanics/operators-observables-measurement/the-measurement-postulate-generalized",
        "note": "The projector form of the Born rule; this lesson drops the projector assumption and proves the optimal state-discrimination bound."
      }
    ],
    "slug": "quantum-mastery/quantum-shannon-theory/povms-and-generalized-measurement"
  },
  {
    "title": "Quantum Entropy and Information Measures",
    "searchTitle": "Quantum Mutual Information and Conditional Entropy",
    "description": "Mutual information and conditional entropy for quantum states, and how a conditional entropy can be negative.",
    "course": "quantum-shannon-theory",
    "module": "quantum-entropy-and-information-measures",
    "order": 3,
    "difficulty": "master",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mastery/quantum-information-theory/relative-entropy-and-mixed-state-entanglement"
    ],
    "objectives": [
      "Define quantum mutual information $I(A:B) = S(A) + S(B) - S(AB)$ and compute it for a worked bipartite state",
      "Compute conditional quantum entropy $S(A|B) = S(AB) - S(B)$ and show, with an example, that it can be negative for entangled states, unlike its classical counterpart",
      "Interpret coherent information $I(A\\rangle B) = -S(A|B)$ and explain why a positive value guarantees that a channel can be used to reliably send quantum information"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-information-theory/relative-entropy-and-mixed-state-entanglement",
        "note": "That lesson proved $S(\\rho\\|\\sigma) \\ge 0$ via Klein's inequality; this lesson's data-processing-flavored quantities (mutual information, conditional entropy) are built from the same von Neumann entropy, and the data-processing inequality, a stronger statement about that same relative entropy, comes next in this course."
      },
      {
        "slug": "quantum-computing/entanglement-and-measurement/purity-entropy-and-information",
        "note": "Where von Neumann entropy of a single state was first built; this lesson extends it to mutual and conditional entropy across two systems."
      }
    ],
    "slug": "quantum-mastery/quantum-shannon-theory/quantum-entropy-and-information-measures"
  },
  {
    "title": "Stinespring Dilation and Channel Purification",
    "description": "How every channel comes from a unitary on a larger system, built for amplitude damping.",
    "course": "quantum-shannon-theory",
    "module": "stinespring-dilation-and-channel-purification",
    "order": 2,
    "difficulty": "master",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mastery/quantum-shannon-theory/povms-and-generalized-measurement",
      "quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi"
    ],
    "objectives": [
      "State and prove the Stinespring dilation theorem: every CPTP channel arises from a unitary on a larger system followed by a partial trace",
      "Construct the explicit ancilla-unitary realization of a given qubit channel's Kraus operators",
      "Explain why the Kraus representation is not unique, but the minimal Stinespring isometry is unique up to a unitary on the environment"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi",
        "note": "That lesson proved every Kraus set is reconstructible from a Choi matrix; this one goes one physical layer deeper, deriving the actual joint system+environment unitary those Kraus operators came from."
      }
    ],
    "slug": "quantum-mastery/quantum-shannon-theory/stinespring-dilation-and-channel-purification"
  },
  {
    "title": "The Data-Processing Inequality",
    "searchTitle": "Quantum Data-Processing Inequality",
    "description": "Why no physical process can make two quantum states easier to tell apart.",
    "course": "quantum-shannon-theory",
    "module": "the-data-processing-inequality",
    "order": 4,
    "difficulty": "master",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mastery/quantum-shannon-theory/quantum-entropy-and-information-measures",
      "quantum-mastery/quantum-shannon-theory/stinespring-dilation-and-channel-purification"
    ],
    "objectives": [
      "State the monotonicity of quantum relative entropy under CPTP maps: $S(N(\\rho) \\| N(\\sigma)) \\le S(\\rho \\| \\sigma)$",
      "Derive the data-processing inequality for mutual information, $I(A:B) \\ge I(A:B')$ when $B' = N(B)$ for any channel $N$, as a direct corollary",
      "Explain concretely why this single inequality underlies 'you cannot gain information by processing data you already have', why a local operation cannot raise mutual information, and the security intuition behind quantum key distribution"
    ],
    "related": [
      {
        "slug": "quantum-mastery/quantum-information-theory/relative-entropy-and-mixed-state-entanglement",
        "note": "That lesson proves $S(\\rho\\|\\sigma) \\ge 0$ for a fixed pair of states via Klein's inequality; this lesson states, with the proof cited, the stronger fact that no physical channel can raise that quantity, and applies it to mutual information."
      }
    ],
    "slug": "quantum-mastery/quantum-shannon-theory/the-data-processing-inequality"
  },
  {
    "title": "Capstone: Symmetry and the Classical Limit",
    "searchTitle": "Dynamical vs Geometric Phase: Berry and WKB",
    "description": "A slowly driven quantum state picks up two phases, dynamical and geometric. Compared here with the two parts of the WKB phase.",
    "course": "symmetry-scattering-and-semiclassical-methods",
    "module": "capstone-symmetry-and-the-classical-limit",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mastery/symmetry-scattering-and-semiclassical-methods/the-adiabatic-theorem-and-berry-phase",
      "quantum-mechanics/approximation-methods/the-wkb-approximation"
    ],
    "objectives": [
      "Explain why WKB's action phase and the adiabatic theorem's dynamical phase both diverge in their respective classical limits, while a finite geometric piece (the turning-point Maslov phase, the Berry phase) survives",
      "State the connection between WKB's Bohr-Sommerfeld quantization and classical adiabatic invariance of the action variable",
      "Identify the Hannay angle as the classical counterpart of Berry's phase, the same geometric idea in classical mechanics"
    ],
    "slug": "quantum-mastery/symmetry-scattering-and-semiclassical-methods/capstone-symmetry-and-the-classical-limit"
  },
  {
    "title": "Clebsch-Gordan Coefficients and the Wigner-Eckart Theorem",
    "searchTitle": "Wigner-Eckart Theorem and Clebsch-Gordan Coefficients",
    "description": "Clebsch-Gordan coefficients combine any two angular momenta. The Wigner-Eckart theorem uses them to give selection rules without integrals.",
    "course": "symmetry-scattering-and-semiclassical-methods",
    "module": "clebsch-gordan-coefficients-and-the-wigner-eckart-theorem",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mechanics/angular-momentum-and-spin/addition-of-angular-momentum",
      "quantum-mechanics/angular-momentum-and-spin/ladder-operators-and-the-angular-momentum-spectrum",
      "quantum-mechanics/angular-momentum-and-spin/orbital-angular-momentum-and-spherical-harmonics"
    ],
    "objectives": [
      "Derive the general Clebsch-Gordan recursion relation for $j_1\\otimes j_2$ from the ladder operators alone, and explain the 'peel off the orthogonal state' step that generates each new $j$ multiplet",
      "Work the $l=1 \\otimes s=1/2$ example explicitly, producing a full numeric CG table verified as exact $J^2$ and $J_z$ eigenstates",
      "State and justify the Wigner-Eckart theorem, and derive selection rules ($\\Delta m = q$, the triangle rule) directly from Clebsch-Gordan vanishing conditions, without evaluating any integral"
    ],
    "related": [
      {
        "slug": "quantum-mastery/symmetry-scattering-and-semiclassical-methods/degenerate-perturbation-theory-and-fine-structure",
        "note": "It uses this l=1⊗s=1/2 coupled basis to diagonalize hydrogen's spin-orbit operator."
      }
    ],
    "slug": "quantum-mastery/symmetry-scattering-and-semiclassical-methods/clebsch-gordan-coefficients-and-the-wigner-eckart-theorem"
  },
  {
    "title": "Coherent and Squeezed States",
    "searchTitle": "Coherent and Squeezed States Explained",
    "description": "A coherent state is an eigenstate of the lowering operator and moves like a classical oscillator. A squeezed state narrows x or p.",
    "course": "symmetry-scattering-and-semiclassical-methods",
    "module": "coherent-and-squeezed-states",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/the-quantum-harmonic-oscillator",
      "quantum-mechanics/classical-to-quantum/expectation-values-and-uncertainty"
    ],
    "objectives": [
      "Derive coherent states as eigenstates of the annihilation operator, $a|\\alpha\\rangle=\\alpha|\\alpha\\rangle$, and expand them in the Fock basis",
      "Prove coherent states saturate the position-momentum uncertainty bound with equal $\\Delta x$ and $\\Delta p$",
      "Generalize to ideal squeezed states, the rest of the minimum-uncertainty family, and compute how squeezing trades $\\Delta x$ against $\\Delta p$ while their product stays fixed"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/classical-to-quantum/the-quantum-harmonic-oscillator",
        "note": "Its a and a† ladder operators and energy spectrum give the eigenvalue equation â|α⟩=α|α⟩ and the x, p uncertainties here, with no new postulate."
      }
    ],
    "slug": "quantum-mastery/symmetry-scattering-and-semiclassical-methods/coherent-and-squeezed-states"
  },
  {
    "title": "Degenerate Perturbation Theory and Fine Structure",
    "description": "Perturbation theory when several states share an energy, used to compute the 2p splitting in hydrogen.",
    "course": "symmetry-scattering-and-semiclassical-methods",
    "module": "degenerate-perturbation-theory-and-fine-structure",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mechanics/approximation-methods/time-independent-perturbation-theory",
      "quantum-mechanics/the-hydrogen-atom/fine-structure-introduction",
      "quantum-mechanics/angular-momentum-and-spin/addition-of-angular-momentum"
    ],
    "objectives": [
      "Derive degenerate perturbation theory: show the correct zeroth-order states diagonalize $H'$ within the degenerate subspace, not just any basis of it",
      "Build the hydrogen 2p spin-orbit operator $L\\cdot S$ explicitly and show it is diagonal in the coupled $|j,m_j\\rangle$ basis but not the uncoupled $|m_L,m_S\\rangle$ basis",
      "Compute hydrogen's $2p_{3/2}$–$2p_{1/2}$ spin-orbit splitting in eV, and check it against the formula Fine Structure (Introduction) quoted"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/the-hydrogen-atom/fine-structure-introduction",
        "note": "It names spin-orbit coupling and quotes the combined shift. Here the same L·S coupling is diagonalized in the n=2 level and the splitting is computed."
      }
    ],
    "slug": "quantum-mastery/symmetry-scattering-and-semiclassical-methods/degenerate-perturbation-theory-and-fine-structure"
  },
  {
    "title": "The Adiabatic Theorem and Berry Phase",
    "description": "What happens to a state when its Hamiltonian changes slowly, and the phase left over after a closed loop.",
    "course": "symmetry-scattering-and-semiclassical-methods",
    "module": "the-adiabatic-theorem-and-berry-phase",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mechanics/angular-momentum-and-spin/the-stern-gerlach-experiment",
      "quantum-computing/qubits-and-quantum-states/the-bloch-sphere",
      "quantum-mechanics/classical-to-quantum/time-evolution-and-the-schrodinger-equation"
    ],
    "objectives": [
      "Derive the adiabatic approximation from the time-dependent Schrödinger equation, and state what the adiabatic theorem guarantees and what a local slowness estimate does not",
      "Identify the geometric (Berry) phase as the extra, non-dynamical phase term the adiabatic derivation itself produces",
      "Compute the Berry phase for a spin-1/2 in a slowly rotating field explicitly, and verify it equals minus half the solid angle traced by the field direction"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/angular-momentum-and-spin/the-stern-gerlach-experiment",
        "note": "That lesson's spin-1/2 states, measured along an arbitrary axis, are the instantaneous eigenstates dragged slowly around a loop here; the Berry phase is a property of that same family of states."
      }
    ],
    "slug": "quantum-mastery/symmetry-scattering-and-semiclassical-methods/the-adiabatic-theorem-and-berry-phase"
  },
  {
    "title": "Three-Dimensional Scattering and the S-Matrix",
    "searchTitle": "Partial Wave Analysis and Phase Shifts",
    "description": "Partial wave analysis splits 3D scattering by angular momentum, with one phase shift for each. Used for the cross section of a hard sphere.",
    "course": "symmetry-scattering-and-semiclassical-methods",
    "module": "three-dimensional-scattering-and-the-s-matrix",
    "order": 1,
    "difficulty": "master",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mechanics/one-dimensional-systems/scattering-off-a-step-potential",
      "quantum-mechanics/one-dimensional-systems/resonant-transmission-through-a-barrier",
      "quantum-mechanics/angular-momentum-and-spin/orbital-angular-momentum-and-spherical-harmonics"
    ],
    "objectives": [
      "Derive the partial-wave radial equation from separating a 3D central-potential Schrödinger equation, and identify the phase shift $\\delta_l$ as the full content of the scattering information in each channel",
      "State and apply the differential and total cross-section formulas built from the $\\delta_l$'s, and define the $S$-matrix $S_l = \\exp(2i\\delta_l)$",
      "Work hard-sphere scattering explicitly, deriving the exact $s$-wave phase shift $\\delta_0 = -ka$ and evaluating its low-energy cross-section limit against the sphere's classical geometric area"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/one-dimensional-systems/resonant-transmission-through-a-barrier",
        "note": "That lesson's two-boundary matching (continuity of ψ,ψ' at each edge) is exactly the technique this lesson reuses at r=a for hard-sphere scattering; the new ingredients are the centrifugal term and the discrete l-channel structure."
      }
    ],
    "slug": "quantum-mastery/symmetry-scattering-and-semiclassical-methods/three-dimensional-scattering-and-the-s-matrix"
  },
  {
    "title": "Capstone: Operators, Paths, and What's Still Open",
    "description": "A review of open systems, decoherence and the path integral, and why decoherence does not solve the measurement problem.",
    "course": "advanced-quantum-mechanics",
    "module": "capstone-operators-and-paths",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-mechanics/advanced-quantum-mechanics/the-path-integral-formulation"
    ],
    "objectives": [
      "Summarize how Kraus operators, decoherence, and the path integral each extend or reframe the operator formalism from earlier courses",
      "State clearly what decoherence explains and what it leaves open about measurement",
      "Identify where each of this course's tools will reappear in the Quantum Computing and Quantum Hardware tracks (error correction, noise, hardware)"
    ],
    "slug": "quantum-mechanics/advanced-quantum-mechanics/capstone-operators-and-paths"
  },
  {
    "title": "Decoherence & the Quantum-to-Classical Transition",
    "searchTitle": "Quantum Decoherence Explained",
    "description": "Decoherence is how the surroundings destroy a superposition's coherence. A qubit example step by step, and what it leaves unexplained.",
    "course": "advanced-quantum-mechanics",
    "module": "decoherence-and-the-quantum-to-classical-transition",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators"
    ],
    "objectives": [
      "Track off-diagonal coherence decay numerically under repeated dephasing",
      "Explain decoherence's role in the quantum-to-classical transition, and what it does and doesn't resolve about measurement",
      "Distinguish decoherence (coherence loss into an unmeasured environment) from wavefunction collapse (an actual measurement outcome)"
    ],
    "related": [
      {
        "slug": "quantum-hardware/noise-decoherence-and-scaling/sources-of-noise",
        "note": "Catalogues where the amplitude-damping and dephasing channels used here come from physically in real devices, and what an engineer can do about each one."
      },
      {
        "slug": "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence",
        "note": "Turns the decoherence factor derived here into the measured T1 and T2 times used to rate real qubits, and shows how each is extracted from an experiment."
      }
    ],
    "slug": "quantum-mechanics/advanced-quantum-mechanics/decoherence-and-the-quantum-to-classical-transition"
  },
  {
    "title": "Open Quantum Systems & Kraus Operators",
    "searchTitle": "Kraus Operators and Open Quantum Systems",
    "description": "Kraus operators describe what happens to a system that interacts with its surroundings, which a unitary on the system alone can't do.",
    "course": "advanced-quantum-mechanics",
    "module": "open-quantum-systems-and-kraus-operators",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-computing/entanglement-and-measurement/evolution-and-measurement-of-density-matrices"
    ],
    "objectives": [
      "Explain why an open (environment-coupled) system cannot evolve purely unitarily",
      "State the Kraus operator sum representation and its trace-preservation condition",
      "Verify numerically that a specific Kraus set is (or isn't) a valid physical channel"
    ],
    "related": [
      {
        "slug": "quantum-hardware/noise-decoherence-and-scaling/t1-and-t2-decoherence",
        "note": "See this abstract machinery applied to real hardware decay."
      },
      {
        "slug": "quantum-software/simulating-quantum-systems/noise-simulation",
        "note": "See this abstract machinery applied to real circuit simulation."
      }
    ],
    "slug": "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators"
  },
  {
    "title": "The Path Integral Formulation (Introduction)",
    "searchTitle": "Feynman Path Integral: An Introduction",
    "description": "Feynman's path integral gives a quantum amplitude as a sum over every path a particle could take. Checked for a free particle.",
    "course": "advanced-quantum-mechanics",
    "module": "the-path-integral-formulation",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mechanics/advanced-quantum-mechanics/decoherence-and-the-quantum-to-classical-transition"
    ],
    "objectives": [
      "State the path integral's central idea: sum over all paths, each weighted by $\\exp(iS/\\hbar)$ in real time or $\\exp(-S_E/\\hbar)$ in imaginary time",
      "Explain why the numerical example uses Euclidean (imaginary) time rather than real time",
      "Verify the Chapman-Kolmogorov composition law numerically: splitting one time step into two and integrating over the intermediate position reproduces the exact propagator"
    ],
    "slug": "quantum-mechanics/advanced-quantum-mechanics/the-path-integral-formulation"
  },
  {
    "title": "Addition of Angular Momentum",
    "searchTitle": "Addition of Angular Momentum: Two Spins",
    "description": "Two spin-1/2 particles can have total spin 1 or 0: three triplet states and one singlet. The singlet turns out to be a Bell state.",
    "course": "angular-momentum-and-spin",
    "module": "addition-of-angular-momentum",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mechanics/angular-momentum-and-spin/the-stern-gerlach-experiment"
    ],
    "objectives": [
      "Construct the total angular momentum operator for two spin-1/2 particles from the individual spins",
      "Verify the singlet and triplet states as exact $J^2$ and $J_z$ eigenstates",
      "Identify the singlet exactly as the Bell state $|\\Psi^{-}\\rangle$ from Quantum Gates & Circuits"
    ],
    "related": [
      {
        "slug": "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement",
        "note": "Builds |Ψ⁻⟩ from a Hadamard and a CNOT. That construction and this lesson's spin-0 singlet produce the same vector, which this lesson verifies by checking it is a J²=0 eigenstate."
      }
    ],
    "slug": "quantum-mechanics/angular-momentum-and-spin/addition-of-angular-momentum"
  },
  {
    "title": "Angular Momentum Commutation Relations",
    "description": "A derivation of $[L_x,L_y]=i\\hbar L_z$ from $L=r\\times p$, then a check that spin obeys the same commutation relations.",
    "course": "angular-momentum-and-spin",
    "module": "angular-momentum-commutation-relations",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/one-dimensional-systems/one-dimensional-systems-challenge"
    ],
    "objectives": [
      "Write the orbital angular momentum operators $L_x,L_y,L_z$ in terms of position and momentum operators",
      "Derive $[L_x,L_y]=i\\hbar L_z$ from the canonical commutators $[x,p_x]=i\\hbar$ etc., with cross-axis operators commuting",
      "State the cyclic pattern this identity generalizes to, and why it defines the entire angular momentum algebra"
    ],
    "slug": "quantum-mechanics/angular-momentum-and-spin/angular-momentum-commutation-relations"
  },
  {
    "title": "Capstone: From Abstract Algebra to the Hydrogen Atom",
    "searchTitle": "Angular Momentum in the Hydrogen Atom",
    "description": "How angular momentum theory gives the angular part of every hydrogen wavefunction. A review of the course, with practice questions.",
    "course": "angular-momentum-and-spin",
    "module": "capstone-from-abstract-algebra-to-the-hydrogen-atom",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/angular-momentum-and-spin/addition-of-angular-momentum"
    ],
    "objectives": [
      "Summarize the logical chain from commutation relations to the quantized angular momentum spectrum",
      "State precisely which of this course's results the Hydrogen Atom course will reuse directly, and how",
      "Explain why solving a 3D central-potential problem separates into a radial equation and an angular part this course already solved"
    ],
    "slug": "quantum-mechanics/angular-momentum-and-spin/capstone-from-abstract-algebra-to-the-hydrogen-atom"
  },
  {
    "title": "Ladder Operators and the Angular Momentum Spectrum",
    "searchTitle": "Angular Momentum Ladder Operators",
    "description": "Ladder operators raise or lower m by one step. With the commutation relations alone they give every allowed value of angular momentum.",
    "course": "angular-momentum-and-spin",
    "module": "ladder-operators-and-the-angular-momentum-spectrum",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/angular-momentum-and-spin/angular-momentum-commutation-relations"
    ],
    "objectives": [
      "Derive $[J_z,J_\\pm]=\\pm\\hbar J_\\pm$ and explain why this makes $J_\\pm$ raise/lower $J_z$'s eigenvalue by $\\hbar$",
      "Derive the boundedness argument that forces $m$ between −$j$ and $+j$",
      "State why j must be an integer or half-integer, not any real number"
    ],
    "slug": "quantum-mechanics/angular-momentum-and-spin/ladder-operators-and-the-angular-momentum-spectrum"
  },
  {
    "title": "Orbital Angular Momentum and Spherical Harmonics",
    "searchTitle": "Spherical Harmonics and Orbital Shapes",
    "description": "Spherical harmonics are the functions on a sphere that shape atomic orbitals. Formulas up to l = 2, and why orbital l must be an integer.",
    "course": "angular-momentum-and-spin",
    "module": "orbital-angular-momentum-and-spherical-harmonics",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/angular-momentum-and-spin/ladder-operators-and-the-angular-momentum-spectrum"
    ],
    "objectives": [
      "Derive why single-valuedness under $\\varphi\\to\\varphi +2\\pi$ restricts orbital angular momentum to integer $l$ only",
      "Say why the same argument leaves spin untouched, and what that difference rests on",
      "State the explicit spherical harmonics $Y_l^m$ for $l = 0$,1,2 and their physical meaning",
      "Verify $Y_l^m$'s normalization and orthogonality directly by numerical integration"
    ],
    "slug": "quantum-mechanics/angular-momentum-and-spin/orbital-angular-momentum-and-spherical-harmonics"
  },
  {
    "title": "Spin-1/2 Systems",
    "searchTitle": "Spin-1/2 and the Pauli Matrices",
    "description": "A spin-1/2 particle has the mathematics of a qubit: its spin operators are $\\hbar/2$ times the Pauli matrices. What the Bloch arrow shows.",
    "course": "angular-momentum-and-spin",
    "module": "spin-one-half-systems",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-mechanics/angular-momentum-and-spin/orbital-angular-momentum-and-spherical-harmonics"
    ],
    "objectives": [
      "Identify the Pauli spin operators $S_x,S_y,S_z$ as $(\\hbar/2)$ times the Pauli matrices, the $j = 1/2$ case of $J_x,J_y,J_z$",
      "Explain why spin-1/2, unlike orbital angular momentum, has no position-space wavefunction restriction",
      "Reinterpret the Bloch sphere (Qubits & Quantum States) as the physical spin direction for a spin-1/2 particle"
    ],
    "related": [
      {
        "slug": "quantum-computing/qubits-and-quantum-states/the-bloch-sphere",
        "note": "This is the same two-level math the Bloch sphere visualizes for a qubit."
      }
    ],
    "slug": "quantum-mechanics/angular-momentum-and-spin/spin-one-half-systems"
  },
  {
    "title": "The Stern-Gerlach Experiment",
    "searchTitle": "Sequential Stern-Gerlach Experiment",
    "description": "The 1922 experiment that split a beam of silver atoms in two, then three Stern-Gerlach measurements in a row and their probabilities.",
    "course": "angular-momentum-and-spin",
    "module": "the-stern-gerlach-experiment",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/angular-momentum-and-spin/spin-one-half-systems"
    ],
    "objectives": [
      "Explain what the original Stern-Gerlach experiment measured and why two spots (not a continuum) was the surprising result",
      "Compute the outcome probabilities for a sequential Z-then-X-then-Z Stern-Gerlach experiment",
      "Explain why the third measurement doesn't reproduce the first, using measurement's disturbance of incompatible observables"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/operators-observables-measurement/sequential-measurements-and-incompatibility",
        "note": "The same Z-then-X-then-Z tree, stated for any pair of incompatible observables and tied to the commutator rather than to spin alone."
      }
    ],
    "slug": "quantum-mechanics/angular-momentum-and-spin/the-stern-gerlach-experiment"
  },
  {
    "title": "The Variational Method",
    "searchTitle": "Variational Method: Ground-State Energy",
    "description": "The average energy of any trial wavefunction is an upper bound on the ground-state energy. Tried with a Gaussian on two potential wells.",
    "course": "approximation-methods",
    "module": "the-variational-method",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/approximation-methods/time-independent-perturbation-theory"
    ],
    "objectives": [
      "State and justify the variational theorem: $\\langle\\psi_{\\text{trial}}|H|\\psi_{\\text{trial}}\\rangle \\ge E_0$ for any normalized trial state",
      "Use a parametrized trial wavefunction (a Gaussian of variable width) and minimize its energy expectation numerically",
      "Explain why the variational method needs no small parameter, unlike perturbation theory"
    ],
    "related": [
      {
        "slug": "quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits",
        "note": "Minimizes ⟨ψ|H|ψ⟩ over the parameters of an ansatz circuit instead of a Gaussian's width. The bound ⟨ψ|H|ψ⟩ ≥ E₀ and its proof carry over unchanged."
      }
    ],
    "slug": "quantum-mechanics/approximation-methods/the-variational-method"
  },
  {
    "title": "The WKB Approximation",
    "searchTitle": "WKB Approximation: Harmonic Oscillator",
    "description": "The WKB approximation estimates energy levels from the classical momentum. Its quantization rule is tested on the harmonic oscillator.",
    "course": "approximation-methods",
    "module": "the-wkb-approximation",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/approximation-methods/the-variational-method"
    ],
    "objectives": [
      "State the WKB (Bohr-Sommerfeld) quantization condition and identify the classically allowed region it integrates over",
      "Explain physically why WKB works well for large quantum numbers (the semiclassical/correspondence-principle limit)",
      "Compute WKB-quantized energies numerically and compare them to the exact harmonic oscillator spectrum"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/one-dimensional-systems/solving-the-finite-well-numerically",
        "note": "Solves a quantization condition by the same bisection. That lesson bisects on the wavenumber in k tan(ka)=κ; WKB bisects on the energy in the action integral."
      }
    ],
    "slug": "quantum-mechanics/approximation-methods/the-wkb-approximation"
  },
  {
    "title": "Time-Dependent Perturbation Theory",
    "description": "The first-order transition probability when a perturbation is switched on, and how that formula fails when the coupling is strong.",
    "course": "approximation-methods",
    "module": "time-dependent-perturbation-theory",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/approximation-methods/the-wkb-approximation"
    ],
    "objectives": [
      "State the first-order transition probability formula for a constant perturbation switched on at $t=0$",
      "Explain physically what each factor ($V_{fi}$, $\\omega_{fi}$, $t$) controls in the resulting probability",
      "Identify, from a direct numerical comparison, the regime where first-order perturbation theory breaks down"
    ],
    "related": [
      {
        "slug": "quantum-hardware/control-and-readout/control-electronics",
        "note": "Uses the exact two-level Rabi solution, not the first-order formula, to compute microwave pulse durations for single-qubit gates."
      }
    ],
    "slug": "quantum-mechanics/approximation-methods/time-dependent-perturbation-theory"
  },
  {
    "title": "Time-Independent Perturbation Theory",
    "description": "How energies and states change when a small term is added to a Hamiltonian you can solve, tested on the quartic anharmonic oscillator.",
    "course": "approximation-methods",
    "module": "time-independent-perturbation-theory",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/the-hydrogen-atom/fine-structure-introduction"
    ],
    "objectives": [
      "State the first- and second-order energy correction formulas and the first-order state correction formula",
      "Explain why the perturbation matrix $H'$ must be expressed in $H_0$'s eigenbasis for these formulas to apply directly",
      "Apply first-order perturbation theory to the quartic anharmonic oscillator and check it against an exact closed-form matrix element"
    ],
    "slug": "quantum-mechanics/approximation-methods/time-independent-perturbation-theory"
  },
  {
    "title": "Classical States and Observables",
    "searchTitle": "Phase Space: States in Classical Mechanics",
    "description": "In classical mechanics a particle's state is its position and momentum, a point in phase space. An observable is a function of them.",
    "course": "classical-to-quantum",
    "module": "classical-states-and-observables",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/mathematical-foundations-challenge"
    ],
    "objectives": [
      "Describe a classical system's state as a point in phase space",
      "Explain why classical observables are ordinary functions of the state",
      "Distinguish epistemic probability, which records ignorance about one definite state, from the different kind of probability quantum mechanics needs"
    ],
    "slug": "quantum-mechanics/classical-to-quantum/classical-states-and-observables"
  },
  {
    "title": "Expectation Values and Uncertainty",
    "searchTitle": "Quantum Expectation Values and Uncertainty",
    "description": "The expectation value is the average of many measurements, the uncertainty their standard deviation. The uncertainty relation is proved.",
    "course": "classical-to-quantum",
    "module": "expectation-values-and-uncertainty",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "symbols": [
      "up",
      "down"
    ],
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/the-postulates-of-quantum-mechanics"
    ],
    "objectives": [
      "Compute the expectation value and uncertainty (standard deviation) of an observable in a given state",
      "Derive the generalized uncertainty relation from the Cauchy-Schwarz inequality",
      "Explain the uncertainty principle as a statement about commutators, not a measurement-disturbance story"
    ],
    "slug": "quantum-mechanics/classical-to-quantum/expectation-values-and-uncertainty"
  },
  {
    "title": "From Classical to Quantum Probability",
    "searchTitle": "Double-Slit Experiment: Adding Amplitudes",
    "description": "The double-slit experiment in numbers, and why adding probabilities gives the wrong pattern.",
    "course": "classical-to-quantum",
    "module": "from-classical-to-quantum-probability",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 25,
    "symbols": [
      "instrument",
      "classical"
    ],
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/classical-states-and-observables"
    ],
    "objectives": [
      "State the classical addition rule for mutually exclusive probabilities",
      "Show, with a worked calculation, that combining amplitudes before squaring can violate that rule",
      "Explain why this rules out a one-definite-slit explanation in which each particle ignores the other slit"
    ],
    "slug": "quantum-mechanics/classical-to-quantum/from-classical-to-quantum-probability"
  },
  {
    "title": "From Postulates to Quantum Computing",
    "searchTitle": "Qubits and Gates from the Quantum Postulates",
    "description": "How states, observables and time evolution become qubits, measurements and gates.",
    "course": "classical-to-quantum",
    "module": "from-postulates-to-quantum-computing",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "symbols": [
      "up",
      "down"
    ],
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/superposition-interference-and-phase"
    ],
    "objectives": [
      "Identify a qubit as a 2-dimensional Hilbert space with the same four postulates as any other quantum system",
      "Map each result from this course onto its counterpart in the Quantum Computing track",
      "Solve synthesis problems that combine tools from more than one lesson in this course"
    ],
    "slug": "quantum-mechanics/classical-to-quantum/from-postulates-to-quantum-computing"
  },
  {
    "title": "Position and Momentum",
    "searchTitle": "Position and Momentum Commutator",
    "description": "The commutator [x, p] = iħ, the Heisenberg uncertainty bound it gives, and x and p written in terms of the oscillator's ladder operators.",
    "course": "classical-to-quantum",
    "module": "position-and-momentum",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/the-quantum-harmonic-oscillator"
    ],
    "objectives": [
      "State the canonical commutation relation $[x,p] = i\\hbar$",
      "Derive the Heisenberg uncertainty bound $\\Delta x\\Delta p \\ge \\hbar/2$ from the general relation proved earlier in this course",
      "Verify $[x,p] = i\\hbar$ directly from the harmonic oscillator's ladder-operator commutator"
    ],
    "slug": "quantum-mechanics/classical-to-quantum/position-and-momentum"
  },
  {
    "title": "Stationary States",
    "searchTitle": "Stationary States in Quantum Mechanics",
    "description": "A stationary state has one definite energy, so measurement odds never change. Proof, and why average energy is conserved in every state.",
    "course": "classical-to-quantum",
    "module": "stationary-states",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "symbols": [
      "up",
      "down",
      "instrument"
    ],
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/time-evolution-and-the-schrodinger-equation"
    ],
    "objectives": [
      "Prove that an energy eigenstate evolves only by an overall phase",
      "Explain why that makes every measurement probability time-independent for such a state",
      "Prove that $\\langle H\\rangle$ is exactly conserved for any state, not only eigenstates of $H$"
    ],
    "slug": "quantum-mechanics/classical-to-quantum/stationary-states"
  },
  {
    "title": "Superposition, Interference, and Phase",
    "searchTitle": "Quantum Superposition, Interference and Phase",
    "description": "A superposition is a sum of states. A relative phase can be hidden in one measurement and change the odds in another.",
    "course": "classical-to-quantum",
    "module": "superposition-interference-and-phase",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/position-and-momentum"
    ],
    "objectives": [
      "State the superposition principle as a direct consequence of Postulate 1",
      "Derive that relative phase is invisible when measuring in a superposition's own basis, but visible when measuring in a different one",
      "Recognize the same $\\cos^2(\\varphi/2)$-type formula appearing in both interference and time-evolution contexts"
    ],
    "slug": "quantum-mechanics/classical-to-quantum/superposition-interference-and-phase"
  },
  {
    "title": "The Postulates of Quantum Mechanics",
    "searchTitle": "The Four Postulates of Quantum Mechanics",
    "description": "The four postulates of quantum mechanics: states, observables, measurement and time evolution, each explained, with a worked example.",
    "course": "classical-to-quantum",
    "module": "the-postulates-of-quantum-mechanics",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/why-complex-amplitudes"
    ],
    "objectives": [
      "State all four postulates of quantum mechanics",
      "Explain the physical motivation behind each one, not just its mathematical statement",
      "Apply the postulates to compute measurement probabilities for a concrete two-level system"
    ],
    "related": [
      {
        "slug": "quantum-computing/qubits-and-quantum-states/quantum-states-and-state-vectors",
        "note": "Postulate 1 (state = normalized vector), applied to the smallest concrete case: a qubit's 2-dimensional Hilbert space, with the same interference argument worked out again."
      }
    ],
    "slug": "quantum-mechanics/classical-to-quantum/the-postulates-of-quantum-mechanics"
  },
  {
    "title": "The Quantum Harmonic Oscillator",
    "searchTitle": "Quantum Harmonic Oscillator: Ladder Operators",
    "description": "The quantum version of a mass on a spring. Ladder operators turn its Hamiltonian into evenly spaced energies, with no calculus.",
    "course": "classical-to-quantum",
    "module": "the-quantum-harmonic-oscillator",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/stationary-states"
    ],
    "objectives": [
      "State the canonical commutation relation $[a, a^{\\dagger} ] = 1$ and derive the number operator's key algebraic identities",
      "Prove the harmonic oscillator's energy spectrum is a non-negative integer ladder, using only algebra",
      "Say what zero-point energy is and name one laboratory consequence of it",
      "Compute ladder-operator actions in a truncated matrix representation"
    ],
    "related": [
      {
        "slug": "quantum-hardware/control-and-readout/cryogenic-systems",
        "note": "Supplies the ħω level spacing that the Bose-Einstein occupation formula there needs, which is how that lesson computes why a real qubit must be cooled to millikelvin temperatures to stay in its ground state."
      }
    ],
    "slug": "quantum-mechanics/classical-to-quantum/the-quantum-harmonic-oscillator"
  },
  {
    "title": "Time Evolution and the Schrödinger Equation",
    "description": "Where the Schrödinger equation comes from, and a two-level example that rotates on the Bloch sphere.",
    "course": "classical-to-quantum",
    "module": "time-evolution-and-the-schrodinger-equation",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/expectation-values-and-uncertainty"
    ],
    "objectives": [
      "Derive that the generator of unitary time evolution must be Hermitian",
      "State the time-dependent Schrödinger equation and derive it from the evolution operator $U(t) = e^{-iHt/\\hbar}$",
      "Compute a concrete two-level time evolution as a Bloch-sphere rotation"
    ],
    "slug": "quantum-mechanics/classical-to-quantum/time-evolution-and-the-schrodinger-equation"
  },
  {
    "title": "Why Complex Amplitudes?",
    "searchTitle": "Why Quantum Mechanics Uses Complex Numbers",
    "description": "Interference fades smoothly from bright to dark. Two amplitudes of fixed size need a phase for that; a plus or minus sign is not enough.",
    "course": "classical-to-quantum",
    "module": "why-complex-amplitudes",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/from-classical-to-quantum-probability"
    ],
    "objectives": [
      "Explain why a signed real amplitude only supports two interference outcomes",
      "Explain what a continuous phase provides that a sign bit cannot",
      "Connect the phase in an amplitude to the polar-form phase from the Mathematical Foundations course"
    ],
    "slug": "quantum-mechanics/classical-to-quantum/why-complex-amplitudes"
  },
  {
    "title": "Atomic Spectra and the Bohr Model",
    "searchTitle": "Bohr Model of the Atom: What It Gets Right and Wrong",
    "description": "Why a gas glows in a few sharp colors, how Bohr's model gives hydrogen's energy levels, and where the model is wrong.",
    "course": "how-quantum-physics-began",
    "module": "atomic-spectra-and-the-bohr-model",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect"
    ],
    "objectives": [
      "Tell continuous, emission and absorption spectra apart, and say what the lines show about a gas",
      "State Bohr's three assumptions and the problem they were meant to solve",
      "Use $E_n = -13.6\\text{ eV}/n^2$ to find the energy and wavelength of the light in a jump, and to decide which photons hydrogen can absorb",
      "Name what the Bohr model gets right and what it gets wrong"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels",
        "note": "The same energies from the Schrödinger equation, with no orbits assumed."
      },
      {
        "slug": "quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers",
        "note": "What replaces the orbits: the shapes of hydrogen's states, and where the electron is likely to be found."
      }
    ],
    "slug": "quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model"
  },
  {
    "title": "Blackbody Radiation and the Photoelectric Effect",
    "searchTitle": "Photoelectric Effect and Blackbody Radiation",
    "description": "How quantum physics began: why hot bodies led Planck to $E = hf$ in 1900, and how Einstein's 1905 equation explains electrons freed by light.",
    "course": "how-quantum-physics-began",
    "module": "blackbody-radiation-and-the-photoelectric-effect",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 55,
    "prerequisites": [],
    "objectives": [
      "Describe the light of a hot body, and say where the classical prediction for it fails",
      "Use $E = hf$ to find the energy of one quantum of light from its frequency or wavelength",
      "Use $K_{\\max} = hf - W$ to find electron energies, stopping voltages and threshold frequencies",
      "Find Planck's constant from measured stopping voltages, and say what the photoelectric effect does and does not show about photons"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels",
        "note": "The same $E = hf$ turns the gaps between the energy levels of an atom into the colors of its light."
      },
      {
        "slug": "quantum-mechanics/classical-to-quantum/the-quantum-harmonic-oscillator",
        "note": "Why an oscillator of frequency $f$ has energies that are a step $hf$ apart, as Planck's formula needs."
      },
      {
        "slug": "quantum-hardware/control-and-readout/cryogenic-systems",
        "note": "Heat radiation at microwave frequencies disturbs superconducting qubits, and Planck's formula says how cold they must be."
      },
      {
        "slug": "quantum-hardware/physical-qubit-platforms/photonic-qubits",
        "note": "Single photons used as qubits."
      }
    ],
    "slug": "quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect"
  },
  {
    "title": "Matter Waves and the de Broglie Wavelength",
    "searchTitle": "De Broglie Wavelength: Formula, Examples, Evidence",
    "description": "The de Broglie wavelength of a moving object is λ = h/p. Examples for electrons and a baseball, and the experiments that show matter waves.",
    "course": "how-quantum-physics-began",
    "module": "matter-waves-and-the-de-broglie-wavelength",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering",
      "quantum-mechanics/how-quantum-physics-began/atomic-spectra-and-the-bohr-model"
    ],
    "objectives": [
      "Use $\\lambda = h/p$ to find the wavelength of a moving object from its speed, or of an electron from its voltage",
      "Say when the wave behavior of matter can be seen, and why it is not seen for a baseball",
      "Explain how electrons scattered by a nickel crystal confirmed the formula",
      "Say what single electrons at a double slit show, and what they leave open"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/classical-to-quantum/from-classical-to-quantum-probability",
        "note": "The double slit in numbers, and what a detector at the slits does to the pattern."
      },
      {
        "slug": "quantum-mechanics/wave-mechanics/what-is-a-wavefunction",
        "note": "The function that describes a matter wave. It uses calculus and vectors."
      },
      {
        "slug": "quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers",
        "note": "The electron waves of hydrogen in three dimensions, which replace Bohr's orbits."
      }
    ],
    "slug": "quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength"
  },
  {
    "title": "Photons and Compton Scattering",
    "searchTitle": "Compton Scattering and Photon Momentum, Explained",
    "description": "In Compton scattering a photon hits an electron, gives it energy and momentum, and leaves with a longer wavelength set by the angle.",
    "course": "how-quantum-physics-began",
    "module": "photons-and-compton-scattering",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect"
    ],
    "objectives": [
      "Find the energy and the momentum of a photon from its wavelength, and say why $p = mv$ does not work for light",
      "Use $\\Delta\\lambda = (h/m_ec)(1 - \\cos\\theta)$ to find a shift, a new wavelength or an angle",
      "Explain Compton's result as a collision in which energy and momentum are conserved",
      "Say why the shift is seen with X-rays and not with visible light"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength",
        "note": "Turns $p = h/\\lambda$ around: a particle with momentum has a wavelength."
      },
      {
        "slug": "quantum-hardware/physical-qubit-platforms/photonic-qubits",
        "note": "Single photons used as qubits."
      }
    ],
    "slug": "quantum-mechanics/how-quantum-physics-began/photons-and-compton-scattering"
  },
  {
    "title": "Schrödinger's Cat and Measurement",
    "searchTitle": "Schrödinger's Cat Explained: What It Does and Doesn't Say",
    "description": "Is the cat dead and alive? What Schrödinger argued in 1935, why no one sees such a cat, and what is still an open question.",
    "course": "how-quantum-physics-began",
    "module": "schrodingers-cat-and-measurement",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 45,
    "prerequisites": [
      "quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength"
    ],
    "objectives": [
      "Say how a superposition differs from a coin under a cup, and which kind of experiment shows the difference",
      "Describe Schrödinger's box, what he wanted to show with it, and what he did not claim",
      "Find the weights of the two parts of the joint state from a half-life",
      "Say what decoherence explains about the cat and what the measurement problem leaves open"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/advanced-quantum-mechanics/decoherence-and-the-quantum-to-classical-transition",
        "note": "The same argument with density matrices: how fast a superposition loses its interference, step by step."
      },
      {
        "slug": "quantum-computing/qubits-and-quantum-states/measurement-and-probability",
        "note": "The rule for the chances of each result, for the simplest quantum system there is."
      },
      {
        "slug": "quantum-computing/entanglement-and-measurement/bells-theorem-and-local-hidden-variables",
        "note": "How experiments test the idea that every result was fixed in advance."
      }
    ],
    "slug": "quantum-mechanics/how-quantum-physics-began/schrodingers-cat-and-measurement"
  },
  {
    "title": "The Uncertainty Principle",
    "searchTitle": "Heisenberg Uncertainty Principle in Plain Words",
    "description": "No particle has both a sharp position and a sharp momentum: $\\Delta x\\,\\Delta p \\ge \\hbar/2$. Why waves require it, with worked numbers.",
    "course": "how-quantum-physics-began",
    "module": "the-uncertainty-principle",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mechanics/how-quantum-physics-began/matter-waves-and-the-de-broglie-wavelength"
    ],
    "objectives": [
      "Say what $\\Delta x$ and $\\Delta p$ mean in terms of repeated measurements",
      "Explain from waves why a short pulse needs a wide range of momenta",
      "Use $\\Delta x\\,\\Delta p \\ge \\hbar/2$ to find the smallest spread in momentum and velocity",
      "Tell the uncertainty principle apart from the observer effect"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/classical-to-quantum/expectation-values-and-uncertainty",
        "note": "The proof, for any pair of measurable quantities. It uses vectors and operators."
      },
      {
        "slug": "quantum-mechanics/classical-to-quantum/position-and-momentum",
        "note": "The same limit from the algebra of position and momentum."
      },
      {
        "slug": "quantum-mechanics/operators-observables-measurement/the-energy-time-uncertainty-relation",
        "note": "The relation between energy and time, which looks alike and means something different."
      }
    ],
    "slug": "quantum-mechanics/how-quantum-physics-began/the-uncertainty-principle"
  },
  {
    "title": "Bosons & Fermions",
    "searchTitle": "Fermions vs Bosons: Symmetry and Spin",
    "description": "Swap two identical bosons and their state stays the same. Swap two fermions and it changes sign. What each rule allows two particles to do.",
    "course": "identical-particles",
    "module": "bosons-and-fermions",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-mechanics/identical-particles/indistinguishability"
    ],
    "objectives": [
      "Construct the normalized symmetric and antisymmetric combinations of two single-particle states",
      "Verify that these combinations are +1 and −1 eigenstates of the exchange operator",
      "State the spin-statistics connection (integer spin = boson, half-integer spin = fermion) as a theorem of relativistic quantum field theory that this course takes as given"
    ],
    "slug": "quantum-mechanics/identical-particles/bosons-and-fermions"
  },
  {
    "title": "Indistinguishability",
    "searchTitle": "Indistinguishable Particles in Quantum Theory",
    "description": "Indistinguishable particles can't be told apart even in principle. In 3D, swapping two either keeps their state or flips its sign.",
    "course": "identical-particles",
    "module": "indistinguishability",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "symbols": [
      "classicalBall"
    ],
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/tensor-products-and-composite-systems"
    ],
    "objectives": [
      "Explain why quantum indistinguishability is stronger than classical 'looks the same'",
      "Define the exchange operator $P_{12}$ and show its eigenvalues must be ±1",
      "Build a two-particle product state and confirm it is (in general) neither a +1 nor a −1 exchange eigenstate"
    ],
    "slug": "quantum-mechanics/identical-particles/indistinguishability"
  },
  {
    "title": "Multi-Electron Atoms (Introduction)",
    "searchTitle": "Why Electron Shells Hold 2, 8 and 18",
    "description": "Why the shells of an atom hold 2, 8 and 18 electrons, and why they fill in a different order.",
    "course": "identical-particles",
    "module": "multi-electron-atoms-introduction",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/identical-particles/the-pauli-exclusion-principle"
    ],
    "objectives": [
      "Derive the $2n^2$ maximum shell capacity by combining hydrogen's $n^2$ orbital count with exclusion's spin-up/spin-down limit per orbital",
      "State why exact hydrogen-like orbitals are only an approximation for multi-electron atoms, and name the missing physics (electron-electron repulsion)",
      "Read off a simple electron configuration (e.g. for carbon or neon) using the shell-filling picture"
    ],
    "slug": "quantum-mechanics/identical-particles/multi-electron-atoms-introduction"
  },
  {
    "title": "The Pauli Exclusion Principle",
    "searchTitle": "Pauli Exclusion Principle Explained",
    "description": "No two identical fermions, such as electrons, can be in the same quantum state. Why that follows from antisymmetry, and what it explains.",
    "course": "identical-particles",
    "module": "the-pauli-exclusion-principle",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/identical-particles/bosons-and-fermions"
    ],
    "objectives": [
      "State the Pauli exclusion principle and derive it directly from the antisymmetrization formula",
      "Explain why antisymmetrizing a state with itself gives the zero vector and why no valid state exists",
      "Distinguish exclusion for fermions occupying the exact same single-particle state from any restriction on bosons"
    ],
    "slug": "quantum-mechanics/identical-particles/the-pauli-exclusion-principle"
  },
  {
    "title": "The Bra-Ket Formalism",
    "searchTitle": "Bra-Ket Notation and Outer Products",
    "description": "In bra-ket notation a ket is a vector and a bra its conjugate transpose. Outer products, matrix elements and completeness.",
    "course": "mathematical-foundations",
    "module": "bra-ket-formalism",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/inner-products-and-orthogonality"
    ],
    "objectives": [
      "Translate between column-vector and bra-ket notation for vectors, inner products, and outer products",
      "Derive and apply the completeness relation for an orthonormal basis",
      "Compute operator matrix elements using bra-ket sandwiches"
    ],
    "related": [
      {
        "slug": "quantum-computing/qubits-and-quantum-states/dirac-notation",
        "note": "The same bra-ket notation and inner product, applied specifically to qubits, before this lesson generalizes it and adds outer products."
      }
    ],
    "slug": "quantum-mechanics/mathematical-foundations/bra-ket-formalism"
  },
  {
    "title": "Complex Numbers for Physics",
    "searchTitle": "Complex Numbers for Physics: Euler's Formula",
    "description": "A complex number is a + bi, where i² = −1. Conjugates, modulus, polar form, and Euler's formula derived from power series.",
    "course": "mathematical-foundations",
    "module": "complex-numbers-for-physics",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 40,
    "prerequisites": [],
    "objectives": [
      "Perform arithmetic with complex numbers in rectangular and polar form",
      "Derive Euler's formula from the power series for $e^x$, $\\cos\\theta$, and $\\sin\\theta$, and use it to multiply complex numbers by adding phases",
      "Explain, at least informally, why quantum mechanics is written with complex numbers, and which real-number alternative experiments have ruled out"
    ],
    "related": [
      {
        "slug": "quantum-computing/qubits-and-quantum-states/complex-numbers-for-quantum-mechanics",
        "note": "The same arithmetic (conjugation, modulus, Euler's formula) specialized to qubit amplitudes and phase gates."
      }
    ],
    "slug": "quantum-mechanics/mathematical-foundations/complex-numbers-for-physics"
  },
  {
    "title": "Eigenvalues and Eigenvectors",
    "searchTitle": "Eigenvalues and Eigenvectors in Quantum Mechanics",
    "description": "The vectors an operator only rescales, and how to find them for the Pauli matrices.",
    "course": "mathematical-foundations",
    "module": "eigenvalues-and-eigenvectors",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/linear-operators"
    ],
    "objectives": [
      "Derive and use the characteristic equation to find eigenvalues",
      "Find eigenvectors for a given eigenvalue and verify $Av = \\lambda v$ directly",
      "Use the trace/determinant shortcut to check eigenvalue calculations",
      "Diagonalize a $2\\times2$ operator and read its action off the eigenbasis"
    ],
    "slug": "quantum-mechanics/mathematical-foundations/eigenvalues-and-eigenvectors"
  },
  {
    "title": "Hermitian Operators",
    "searchTitle": "Hermitian Operators: Real Eigenvalues Proved",
    "description": "A Hermitian matrix equals its conjugate transpose. Proof that eigenvalues are real and eigenvectors of different eigenvalues orthogonal.",
    "course": "mathematical-foundations",
    "module": "hermitian-operators",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/eigenvalues-and-eigenvectors"
    ],
    "objectives": [
      "Compute the adjoint of an operator and determine whether it is Hermitian",
      "Derive that Hermitian operators have real eigenvalues and orthogonal eigenvectors for distinct eigenvalues",
      "State the spectral theorem and write a Hermitian operator as a weighted sum of projectors",
      "Compute expectation values and connect them to the spectral decomposition"
    ],
    "slug": "quantum-mechanics/mathematical-foundations/hermitian-operators"
  },
  {
    "title": "Inner Products and Orthogonality",
    "searchTitle": "Inner Products: The Cauchy-Schwarz Inequality",
    "description": "Lengths and angles in a complex vector space, with a proof of the Cauchy-Schwarz inequality.",
    "course": "mathematical-foundations",
    "module": "inner-products-and-orthogonality",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/vector-spaces"
    ],
    "objectives": [
      "State the inner product axioms for a complex vector space and explain why conjugation is required",
      "Compute norms, check orthogonality, and normalize vectors",
      "Derive and apply the Cauchy-Schwarz inequality"
    ],
    "related": [
      {
        "slug": "quantum-computing/qubits-and-quantum-states/measurement-and-probability",
        "note": "The general Born rule $P(e_i) = |\\langle e_i|\\psi\\rangle|^2$ is built directly from this lesson's inner product; orthogonality there is exactly 'perfectly distinguishable by one measurement' here."
      }
    ],
    "slug": "quantum-mechanics/mathematical-foundations/inner-products-and-orthogonality"
  },
  {
    "title": "Linear Operators",
    "searchTitle": "Linear Operators in Quantum Mechanics",
    "description": "A linear operator turns vectors into vectors and respects sums and scaling. Its matrix, and where the rule for matrix multiplication comes from.",
    "course": "mathematical-foundations",
    "module": "linear-operators",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/bra-ket-formalism"
    ],
    "objectives": [
      "Determine whether a given map is linear",
      "Represent an operator as a matrix relative to a basis, and derive the composition rule from the completeness relation",
      "Determine whether a matrix is invertible"
    ],
    "related": [
      {
        "slug": "quantum-computing/qubits-and-quantum-states/quantum-gates",
        "note": "Every quantum gate is an instance of this lesson's object: a linear operator, represented as a matrix acting on a state vector."
      }
    ],
    "slug": "quantum-mechanics/mathematical-foundations/linear-operators"
  },
  {
    "title": "Mathematical Foundations Challenge",
    "searchTitle": "Quantum Mechanics Linear Algebra Problems",
    "description": "Practice problems that combine the course's linear algebra lessons, with worked answers, then a list of its ten main results.",
    "course": "mathematical-foundations",
    "module": "mathematical-foundations-challenge",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 40,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/probability-and-quantum-states"
    ],
    "objectives": [
      "Combine results from at least two earlier lessons to solve a single problem",
      "Recall which lesson each core tool (trace/determinant, Hermiticity, unitarity, the Born rule) came from and why",
      "Identify what mathematics this course deliberately left for later courses"
    ],
    "slug": "quantum-mechanics/mathematical-foundations/mathematical-foundations-challenge"
  },
  {
    "title": "Probability and Quantum States",
    "searchTitle": "The Born Rule: Probability and Quantum States",
    "description": "The Born rule gives the probability of each measurement result. States are unit vectors and observables are Hermitian operators.",
    "course": "mathematical-foundations",
    "module": "probability-and-quantum-states",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/tensor-products-and-composite-systems"
    ],
    "objectives": [
      "State the postulates connecting quantum states, observables, and measurement outcomes",
      "Compute measurement probabilities and expectation values from a state and a Hermitian observable, and verify they agree with the direct sandwich formula",
      "Explain why an overall phase never affects any measurement prediction"
    ],
    "slug": "quantum-mechanics/mathematical-foundations/probability-and-quantum-states"
  },
  {
    "title": "Tensor Products and Composite Systems",
    "searchTitle": "Tensor Product in Quantum Mechanics",
    "description": "How the state spaces of two systems combine, and why most states of the pair are entangled.",
    "course": "mathematical-foundations",
    "module": "tensor-products-and-composite-systems",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/unitary-operators"
    ],
    "objectives": [
      "Construct the tensor product of two vectors of any dimensions and state the resulting space's dimension",
      "Explain, via dimension counting, why not every vector in a composite space is a simple product",
      "Represent an operator acting on only one subsystem as a tensor product with the identity"
    ],
    "related": [
      {
        "slug": "quantum-computing/quantum-gates-and-circuits/tensor-products",
        "note": "The same construction for qubits, where both factors are two-dimensional."
      }
    ],
    "slug": "quantum-mechanics/mathematical-foundations/tensor-products-and-composite-systems"
  },
  {
    "title": "Unitary Operators",
    "searchTitle": "Unitary Operators: Why Gates Are Unitary",
    "description": "The operators that preserve inner products, and why every quantum gate has to be one.",
    "course": "mathematical-foundations",
    "module": "unitary-operators",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/hermitian-operators"
    ],
    "objectives": [
      "Determine whether an operator is unitary using the condition $U^{\\dagger} U = I$",
      "Derive that unitary operators preserve inner products and norms, and that their eigenvalues have modulus 1",
      "Distinguish Hermitian from unitary operators, including examples that are one, the other, both, or neither"
    ],
    "related": [
      {
        "slug": "quantum-computing/quantum-algorithms-i/quantum-phase-estimation",
        "note": "That algorithm reads out the phase θ of a unitary's eigenvalue. Because every such eigenvalue has modulus 1, it is a pure phase and θ describes it completely."
      }
    ],
    "slug": "quantum-mechanics/mathematical-foundations/unitary-operators"
  },
  {
    "title": "Vector Spaces",
    "searchTitle": "Vector Spaces: Span, Basis and Dimension",
    "description": "A vector space is a set with addition and scaling that obey eight rules. Span, independence, basis, dimension and change of basis.",
    "course": "mathematical-foundations",
    "module": "vector-spaces",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/complex-numbers-for-physics"
    ],
    "objectives": [
      "State the vector space axioms and check whether a given set with given operations satisfies them",
      "Determine whether a set of vectors is linearly independent, and find a basis and dimension",
      "Explain why the complex dimension of a space and its real dimension can differ"
    ],
    "slug": "quantum-mechanics/mathematical-foundations/vector-spaces"
  },
  {
    "title": "One-Dimensional Systems Challenge",
    "searchTitle": "Bound and Scattering States: 1D Problems",
    "description": "Problems that compare the finite well's bound states with scattering from a step and a barrier.",
    "course": "one-dimensional-systems",
    "module": "one-dimensional-systems-challenge",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/one-dimensional-systems/resonant-transmission-through-a-barrier"
    ],
    "objectives": [
      "Classify every 1D potential covered across Wave Mechanics and this course as bound, scattering, or both",
      "Solve synthesis problems connecting the finite well's numerics to the barrier's closed-form scattering",
      "Identify what a truly 3-dimensional system would need beyond everything built so far"
    ],
    "slug": "quantum-mechanics/one-dimensional-systems/one-dimensional-systems-challenge"
  },
  {
    "title": "Resonant Transmission Through a Barrier",
    "searchTitle": "Rectangular Barrier Transmission for E > V₀",
    "description": "Why a barrier becomes perfectly transparent at certain energies, as a coated lens does for one color.",
    "course": "one-dimensional-systems",
    "module": "resonant-transmission-through-a-barrier",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/one-dimensional-systems/scattering-off-a-step-potential",
      "quantum-mechanics/wave-mechanics/tunneling-and-the-finite-barrier"
    ],
    "objectives": [
      "State the closed-form transmission probability for over-the-barrier scattering (E > barrier height)",
      "Derive the resonance condition where transmission is exactly 1",
      "Distinguish this over-the-barrier regime from the E < barrier height tunneling regime already covered"
    ],
    "slug": "quantum-mechanics/one-dimensional-systems/resonant-transmission-through-a-barrier"
  },
  {
    "title": "Scattering Off a Step Potential",
    "searchTitle": "Step Potential: Reflection and Transmission",
    "description": "Why a particle with enough energy to clear a step is sometimes reflected anyway.",
    "course": "one-dimensional-systems",
    "module": "scattering-off-a-step-potential",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 22,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/free-particle-wave-packets"
    ],
    "objectives": [
      "Set up and solve the boundary-matching equations for a particle scattering off a potential step with E > step height",
      "Derive closed-form reflection and transmission probabilities and verify $R + T = 1$ algebraically",
      "Explain why quantum scattering off a step differs qualitatively from the classical prediction"
    ],
    "slug": "quantum-mechanics/one-dimensional-systems/scattering-off-a-step-potential"
  },
  {
    "title": "Solving the Finite Well Numerically",
    "searchTitle": "Finite Well Energy Levels: Graphical Solution",
    "description": "Finding the energies of a finite well with a graph and bisection, when no formula gives them.",
    "course": "one-dimensional-systems",
    "module": "solving-the-finite-well-numerically",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-mechanics/one-dimensional-systems/the-finite-square-well-setting-up-the-equation"
    ],
    "objectives": [
      "Describe the graphical method for solving a transcendental quantization condition",
      "Use bisection to numerically find a specific finite well's ground-state energy",
      "Compare a finite well's ground state to the infinite well's, quantifying how much shallower it sits"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/approximation-methods/the-wkb-approximation",
        "note": "The same bisection root-finding strategy this lesson applies to k tan(ka)=κ is reused there, run on the energy, to solve WKB's action-integral quantization condition."
      }
    ],
    "slug": "quantum-mechanics/one-dimensional-systems/solving-the-finite-well-numerically"
  },
  {
    "title": "The Finite Square Well: Setting Up the Equation",
    "searchTitle": "Finite Square Well: Bound State Equation",
    "description": "How the wavefunction leaks into the walls, and the equation for the energies that follows.",
    "course": "one-dimensional-systems",
    "module": "the-finite-square-well-setting-up-the-equation",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 24,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/the-infinite-square-well",
      "quantum-mechanics/wave-mechanics/tunneling-and-the-finite-barrier"
    ],
    "objectives": [
      "Write the three-region solution for a finite square well's bound states",
      "Apply continuity of $\\psi$ and $\\psi'$ to derive the even-parity transcendental quantization condition",
      "Explain why this equation has no closed-form solution, unlike the infinite well's"
    ],
    "slug": "quantum-mechanics/one-dimensional-systems/the-finite-square-well-setting-up-the-equation"
  },
  {
    "title": "Complete Sets of Commuting Observables",
    "description": "A complete set of commuting observables (CSCO) gives every basis state its own set of values. What that means, with matrix examples.",
    "course": "operators-observables-measurement",
    "module": "complete-sets-of-commuting-observables",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-mechanics/operators-observables-measurement/simultaneous-eigenstates-and-compatible-observables"
    ],
    "objectives": [
      "Explain why a degenerate eigenvalue doesn't fully specify a unique basis state",
      "Construct a second observable, compatible with the first, that resolves a given degeneracy",
      "State what it means for a set of mutually commuting observables to be 'complete'"
    ],
    "slug": "quantum-mechanics/operators-observables-measurement/complete-sets-of-commuting-observables"
  },
  {
    "title": "Degeneracy in Practice: A Worked System",
    "searchTitle": "Degenerate Measurement: A Bell State Example",
    "description": "What measuring one qubit of a Bell state says about the other, worked out with projectors and a pair of commuting observables.",
    "course": "operators-observables-measurement",
    "module": "degeneracy-in-practice",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 22,
    "prerequisites": [
      "quantum-mechanics/operators-observables-measurement/sequential-measurements-and-incompatibility",
      "quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement"
    ],
    "objectives": [
      "Construct a two-observable CSCO on a two-qubit system from single-qubit Pauli operators",
      "Compute a degenerate measurement probability and collapsed state for an entangled input",
      "Connect the collapse result directly to the Bell state's known perfect correlation"
    ],
    "slug": "quantum-mechanics/operators-observables-measurement/degeneracy-in-practice"
  },
  {
    "title": "Operators, Observables & Measurement Challenge",
    "searchTitle": "Quantum Measurement Practice Problems",
    "description": "Practice problems with answers on degenerate measurements, compatible observables and complete sets, after a table recapping the course.",
    "course": "operators-observables-measurement",
    "module": "operators-observables-measurement-challenge",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/operators-observables-measurement/degeneracy-in-practice"
    ],
    "objectives": [
      "Map every generalized result from this course onto the specific postulate it generalizes",
      "Solve synthesis problems combining spectral decomposition, compatibility, and the measurement postulate",
      "Identify what remains open for future courses that need degenerate spectra"
    ],
    "slug": "quantum-mechanics/operators-observables-measurement/operators-observables-measurement-challenge"
  },
  {
    "title": "Sequential Measurements and Incompatibility",
    "description": "X and Z do not commute. Measure Z, then X, then Z on one qubit and follow, step by step, what happens to the first answer.",
    "course": "operators-observables-measurement",
    "module": "sequential-measurements-and-incompatibility",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 18,
    "symbols": [
      "up",
      "down"
    ],
    "prerequisites": [
      "quantum-mechanics/operators-observables-measurement/the-measurement-postulate-generalized"
    ],
    "objectives": [
      "Track a state through a sequence of three measurements of two incompatible observables",
      "Show explicitly what an intervening incompatible measurement does to a prior certainty",
      "Connect the numeric result back to the $[X,Z] \\ne 0$ result from Simultaneous Eigenstates and Compatible Observables"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/angular-momentum-and-spin/the-stern-gerlach-experiment",
        "note": "The physical apparatus behind this Z-then-X-then-Z tree: a silver-atom beam sent through successive magnets along different axes."
      }
    ],
    "slug": "quantum-mechanics/operators-observables-measurement/sequential-measurements-and-incompatibility"
  },
  {
    "title": "Simultaneous Eigenstates and Compatible Observables",
    "searchTitle": "Commuting Operators and Shared Eigenstates",
    "description": "In finite dimensions, two observables share a full set of eigenstates exactly when they commute. Why, and a test on Pauli X and Z.",
    "course": "operators-observables-measurement",
    "module": "simultaneous-eigenstates-and-compatible-observables",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 24,
    "prerequisites": [
      "quantum-mechanics/operators-observables-measurement/spectral-decomposition-and-degeneracy"
    ],
    "objectives": [
      "Prove that a shared eigenbasis implies the two operators commute",
      "Prove that commuting operators share an eigenbasis, for the nondegenerate case",
      "Determine directly, from a commutator calculation, whether two given observables are simultaneously measurable"
    ],
    "related": [
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics",
        "note": "A stabilizer code's states are exactly simultaneous eigenstates of a set of commuting Pauli operators, this lesson's theorem applied to error correction."
      }
    ],
    "slug": "quantum-mechanics/operators-observables-measurement/simultaneous-eigenstates-and-compatible-observables"
  },
  {
    "title": "Spectral Decomposition and Degeneracy",
    "description": "Spectral decomposition: a Hermitian operator as a sum of eigenvalues times projectors, even when an eigenvalue has several eigenvectors.",
    "course": "operators-observables-measurement",
    "module": "spectral-decomposition-and-degeneracy",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 24,
    "prerequisites": [
      "quantum-mechanics/mathematical-foundations/hermitian-operators"
    ],
    "objectives": [
      "Define a projection operator by its two properties, idempotence and Hermiticity, and show that the projectors of an observable sum to the identity",
      "Write any Hermitian operator's spectral decomposition using projectors, including onto degenerate eigenspaces",
      "Compute the projector onto a multi-dimensional degenerate eigenspace and verify it by matrix multiplication"
    ],
    "slug": "quantum-mechanics/operators-observables-measurement/spectral-decomposition-and-degeneracy"
  },
  {
    "title": "The Energy-Time Uncertainty Relation",
    "description": "Where $\\Delta E\\,\\Delta t \\ge \\hbar/2$ comes from without a time operator, what $\\Delta t$ means, and why short lifetimes broaden spectral lines.",
    "course": "operators-observables-measurement",
    "module": "the-energy-time-uncertainty-relation",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 24,
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/expectation-values-and-uncertainty",
      "quantum-mechanics/wave-mechanics/wave-packet-dynamics-and-dispersion"
    ],
    "objectives": [
      "Explain why time cannot appear in the general uncertainty relation the way position and momentum do",
      "Define a characteristic evolution timescale for an arbitrary observable and derive the energy-time bound from it",
      "Show that a stationary state's infinite characteristic timescale is consistent with its zero energy uncertainty"
    ],
    "slug": "quantum-mechanics/operators-observables-measurement/the-energy-time-uncertainty-relation"
  },
  {
    "title": "The Measurement Postulate, Generalized",
    "searchTitle": "Born Rule for Degenerate Eigenvalues",
    "description": "When several states share one eigenvalue, a projector onto all of them gives the probability and the collapsed state. With an example.",
    "course": "operators-observables-measurement",
    "module": "the-measurement-postulate-generalized",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 22,
    "prerequisites": [
      "quantum-mechanics/operators-observables-measurement/complete-sets-of-commuting-observables",
      "quantum-mechanics/classical-to-quantum/the-postulates-of-quantum-mechanics"
    ],
    "objectives": [
      "State the measurement postulate using projectors and show it reduces to $|c_i|^2$ in the nondegenerate case",
      "Compute a measurement probability and the post-measurement collapsed state for a degenerate eigenvalue",
      "Explain why collapse is described by the projector rather than by picking one eigenvector out of the degenerate subspace"
    ],
    "related": [
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/the-three-qubit-bit-flip-code",
        "note": "Syndrome extraction there is a real, worked example of this lesson's degenerate projective measurement: measuring the ancilla parities collapses onto a syndrome subspace without ever touching the encoded α,β."
      },
      {
        "slug": "quantum-mastery/quantum-shannon-theory/povms-and-generalized-measurement",
        "note": "This lesson's Born rule is the projector form; POVMs drop the projector assumption and prove the optimal state-discrimination bound."
      }
    ],
    "slug": "quantum-mechanics/operators-observables-measurement/the-measurement-postulate-generalized"
  },
  {
    "title": "Central Potentials",
    "searchTitle": "Central Potentials in Quantum Mechanics",
    "description": "Why a potential that depends only on r conserves angular momentum, and what that says about hydrogen.",
    "course": "the-hydrogen-atom",
    "module": "central-potentials",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/angular-momentum-and-spin/capstone-from-abstract-algebra-to-the-hydrogen-atom"
    ],
    "objectives": [
      "Define a central potential and identify hydrogen's Coulomb potential as one",
      "Explain why $[H,L^2]=[H,L_z]=0$ for any central potential, at the level of what depends on angle vs. radius",
      "State why this lets energy eigenstates be chosen as simultaneous $L^2$, $L_z$ eigenstates"
    ],
    "slug": "quantum-mechanics/the-hydrogen-atom/central-potentials"
  },
  {
    "title": "Fine Structure (Introduction)",
    "searchTitle": "Fine Structure of Hydrogen",
    "description": "Fine structure is the small shift and splitting of hydrogen's energy levels that comes from spin-orbit coupling and relativity.",
    "course": "the-hydrogen-atom",
    "module": "fine-structure-introduction",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers"
    ],
    "objectives": [
      "State what fine structure is (spin-orbit coupling + relativistic kinetic correction) at a qualitative level",
      "Explain which of this course's specific results (e.g. exact $l$-independence of $E_n$) fine structure breaks, and why"
    ],
    "slug": "quantum-mechanics/the-hydrogen-atom/fine-structure-introduction"
  },
  {
    "title": "Hydrogen Energy Levels",
    "searchTitle": "Hydrogen Atom Energy Levels: −13.6 eV/n²",
    "description": "Where Eₙ = −13.6 eV/n² comes from, and why it doesn't depend on l.",
    "course": "the-hydrogen-atom",
    "module": "hydrogen-energy-levels",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/the-hydrogen-atom/the-radial-equation"
    ],
    "objectives": [
      "State the hydrogen energy formula $E_n = -13.6$ eV/$n^2$ and identify where the constant 13.6 eV (one Rydberg) comes from physically",
      "Explain why the energy depends only on n, not on l or m, for the pure Coulomb potential specifically",
      "Use $E_n$ to find hydrogen's ionization energy and the photon energy of a jump between levels"
    ],
    "related": [
      {
        "slug": "quantum-hardware/physical-qubit-platforms/neutral-atoms",
        "note": "Neutral-atom qubits' 'Rydberg blockade' gate excites an atom into the high-n hydrogen-like states this lesson derives; Eₙ=-13.6 eV/n² is why large n gives such an enormous, strongly-interacting orbit."
      }
    ],
    "slug": "quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels"
  },
  {
    "title": "Orbitals & Quantum Numbers",
    "searchTitle": "Hydrogen Orbitals and Quantum Numbers",
    "description": "A hydrogen orbital is an electron wavefunction labeled n, l and m. The radial wavefunctions of 1s, 2s and 2p, and orbital shapes in 3D.",
    "course": "the-hydrogen-atom",
    "module": "orbitals-and-quantum-numbers",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels"
    ],
    "objectives": [
      "State the three quantum numbers (n, l, m) that label a hydrogen orbital and their allowed ranges",
      "Assemble $\\psi_{nlm}(r,\\theta,\\varphi)=R_{nl}(r)\\,Y_l^m(\\theta,\\varphi)$ from the radial and angular pieces already derived",
      "Connect the most-probable-radius result to the classical Bohr model's radius, and explain what it does and doesn't mean"
    ],
    "slug": "quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers"
  },
  {
    "title": "The Radial Equation",
    "searchTitle": "Radial Equation of the Hydrogen Atom",
    "description": "Hydrogen's radial wavefunction obeys one equation in r. It comes from the Schrödinger equation and has an extra centrifugal term.",
    "course": "the-hydrogen-atom",
    "module": "the-radial-equation",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/the-hydrogen-atom/central-potentials"
    ],
    "objectives": [
      "Substitute the separated ansatz $\\psi=R(r)Y_l^m$ into the 3D Schrödinger equation and isolate the radial ODE",
      "Derive the centrifugal term $l(l+1)\\hbar^2/2mr^2$ and identify it as an effective potential addition",
      "Use the substitution $u(r)=rR(r)$ to put the radial equation into exactly the 1D Schrödinger equation's form"
    ],
    "slug": "quantum-mechanics/the-hydrogen-atom/the-radial-equation"
  },
  {
    "title": "Expectation Values in Position Space",
    "searchTitle": "Expectation Value of Position: ⟨x⟩ and Δx",
    "description": "The expectation value of position is the average over many measurements: the integral of $x\\,|\\psi(x)|^2$. Also the spread Δx, with an example.",
    "course": "wave-mechanics",
    "module": "expectation-values-in-position-space",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/probability-density-and-normalization"
    ],
    "objectives": [
      "Derive $\\langle x\\rangle$ and $\\langle x^2\\rangle$ as integrals from the abstract expectation-value postulate",
      "Compute the position variance, including for a Gaussian packet, and check it numerically",
      "Generalize to $\\langle f(x)\\rangle$ for an arbitrary function of position"
    ],
    "slug": "quantum-mechanics/wave-mechanics/expectation-values-in-position-space"
  },
  {
    "title": "Free-Particle Wave Packets",
    "searchTitle": "Wave Packets in Quantum Mechanics",
    "description": "A wave packet is a localized wave made of plane waves with nearby momenta. How to build a Gaussian one, and how fast it moves.",
    "course": "wave-mechanics",
    "module": "free-particle-wave-packets",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 22,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/the-schrodinger-equation-in-position-space"
    ],
    "objectives": [
      "Explain why a single plane wave is not normalizable and cannot represent a physical free particle",
      "Construct a Gaussian wave packet as a superposition of plane waves with a spread of momenta",
      "Derive the group velocity $v = p_0/m$ and identify it in the live simulator"
    ],
    "slug": "quantum-mechanics/wave-mechanics/free-particle-wave-packets"
  },
  {
    "title": "Momentum Space and the Fourier Transform",
    "description": "The momentum-space wavefunction φ(k) is the Fourier transform of ψ(x): the same state, written in terms of momentum.",
    "course": "wave-mechanics",
    "module": "momentum-space-and-the-fourier-transform",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 26,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/the-position-and-momentum-operators"
    ],
    "objectives": [
      "Explain $\\phi(k)$ as $\\psi(x)$ expressed in the momentum eigenbasis, via the same basis-change logic as finite dimensions",
      "State the Fourier transform pair connecting $\\psi(x)$ and $\\phi(k)$, including why the normalization constant makes it norm-preserving",
      "Trace how narrowing $\\psi(x)$ necessarily widens $\\phi(k)$, and why the Gaussian is the shape that saturates that trade-off",
      "Use the Wavefunction simulator's momentum-space view to connect a wavefunction's spatial shape to its momentum content directly"
    ],
    "related": [
      {
        "slug": "quantum-computing/quantum-algorithms-i/the-quantum-fourier-transform",
        "note": "The same unitary Fourier-transform basis change, discretized: the continuous kernel $e^{ikx}$ here becomes $e^{2\\pi ijk/N}$ there, amplitudes on a continuum versus amplitudes on qubits."
      }
    ],
    "slug": "quantum-mechanics/wave-mechanics/momentum-space-and-the-fourier-transform"
  },
  {
    "title": "Numerically Evolving Quantum States",
    "searchTitle": "Split-Operator Method: Schrödinger Equation",
    "description": "How a computer steps the Schrödinger equation forward in time, and where its errors come from.",
    "course": "wave-mechanics",
    "module": "numerically-evolving-quantum-states",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 24,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/tunneling-and-the-finite-barrier"
    ],
    "objectives": [
      "Derive the leading-order error in approximating $\\exp(A+B)$ by $\\exp(A)\\exp(B)$, and identify it with the commutator $[A,B]$",
      "Explain why the split-operator method is unconditionally norm-preserving regardless of time step, while still being only approximately accurate",
      "Describe, at a conceptual level, why the method needs the potential and wall-height parameters to be numerically well-matched to the time step"
    ],
    "slug": "quantum-mechanics/wave-mechanics/numerically-evolving-quantum-states"
  },
  {
    "title": "Probability Density and Normalization",
    "searchTitle": "Probability Density in Quantum Mechanics",
    "description": "The probability density |ψ(x)|², integrated over a region, is the chance of finding the particle there. Normalization, with an example.",
    "course": "wave-mechanics",
    "module": "probability-density-and-normalization",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/what-is-a-wavefunction"
    ],
    "objectives": [
      "State and apply the continuous normalization condition to find unknown constants in a wavefunction",
      "Compute the probability of finding a particle in a finite region by integrating the probability density",
      "Explain why unitary time evolution guarantees the norm stays exactly 1 for all time"
    ],
    "slug": "quantum-mechanics/wave-mechanics/probability-density-and-normalization"
  },
  {
    "title": "The Harmonic Oscillator in Position Space",
    "searchTitle": "Quantum Harmonic Oscillator Wavefunctions",
    "description": "Harmonic oscillator wavefunctions are Hermite polynomials times a Gaussian. The first two are shown to solve the Schrödinger equation.",
    "course": "wave-mechanics",
    "module": "the-harmonic-oscillator-in-position-space",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 24,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/the-infinite-square-well",
      "quantum-mechanics/classical-to-quantum/the-quantum-harmonic-oscillator"
    ],
    "objectives": [
      "Verify by direct substitution that the Gaussian ground state solves the position-space Schrödinger equation with $E_0 = \\hbar\\omega/2$",
      "Recognize the ladder-operator spectrum and the position-space one as two routes to the same oscillator, and name the physical potential $V(x) = (1/2)\\,m\\omega^2x^2$ that the abstract H was standing in for"
    ],
    "slug": "quantum-mechanics/wave-mechanics/the-harmonic-oscillator-in-position-space"
  },
  {
    "title": "The Infinite Square Well",
    "searchTitle": "Infinite Square Well: Particle in a Box",
    "description": "A particle in a box (infinite square well) can have only certain energies. Two boundary conditions fix those energies and the wavefunctions.",
    "course": "wave-mechanics",
    "module": "the-infinite-square-well",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 26,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/free-particle-wave-packets"
    ],
    "objectives": [
      "Set up and solve the time-independent Schrödinger equation for the infinite square well",
      "Derive the boundary conditions that force quantized energy levels $E_n = n^2\\pi^2\\hbar^2/(2mL^2)$",
      "Normalize the resulting eigenstates and verify orthogonality between different levels",
      "Read the energy ordering off the node count, using the curvature the kinetic term charges for"
    ],
    "related": [
      {
        "slug": "quantum-hardware/physical-qubit-platforms/spin-qubits",
        "note": "A fabricated quantum dot confines a single electron by this lesson's mechanism, and the spin of that trapped electron is what becomes the qubit."
      }
    ],
    "slug": "quantum-mechanics/wave-mechanics/the-infinite-square-well"
  },
  {
    "title": "The Position and Momentum Operators",
    "searchTitle": "Momentum Operator: Why p = −iħ d/dx",
    "description": "Why momentum is a derivative in position space, and the commutator that follows.",
    "course": "wave-mechanics",
    "module": "the-position-and-momentum-operators",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/expectation-values-in-position-space"
    ],
    "objectives": [
      "State the position operator's action in position space and explain why it's just multiplication",
      "Derive the momentum operator $\\hat{p} = -i\\hbar\\,d/dx$ from requiring plane waves to be its eigenfunctions with eigenvalue $p$",
      "Show by integration by parts that the factor of i is exactly what makes $\\hat{p}$ Hermitian",
      "Compute $[x,p]\\psi(x)$ directly by calculus and reproduce $[x,p]=i\\hbar$ exactly"
    ],
    "slug": "quantum-mechanics/wave-mechanics/the-position-and-momentum-operators"
  },
  {
    "title": "The Schrödinger Equation in Position Space",
    "searchTitle": "Time-Dependent Schrödinger Equation in 1D",
    "description": "The Schrödinger equation for a particle on a line says how ψ(x,t) changes in time. Derived here, with the time-independent form.",
    "course": "wave-mechanics",
    "module": "the-schrodinger-equation-in-position-space",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 24,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/momentum-space-and-the-fourier-transform",
      "quantum-mechanics/classical-to-quantum/time-evolution-and-the-schrodinger-equation"
    ],
    "objectives": [
      "Derive the position-space Schrödinger equation from the abstract time-evolution postulate and the explicit $\\hat{p}$ operator",
      "Identify the kinetic and potential energy terms in the resulting Hamiltonian",
      "Say which of the Wavefunction simulator's setups are stepped forward in time numerically and which are solved exactly"
    ],
    "slug": "quantum-mechanics/wave-mechanics/the-schrodinger-equation-in-position-space"
  },
  {
    "title": "Tunneling and the Finite Barrier",
    "searchTitle": "Quantum Tunneling Through a Barrier",
    "description": "In quantum tunneling a wavefunction decays inside a barrier without reaching zero, so a particle with too little energy can get through.",
    "course": "wave-mechanics",
    "module": "tunneling-and-the-finite-barrier",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 24,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/wave-packet-dynamics-and-dispersion"
    ],
    "objectives": [
      "Solve the Schrödinger equation inside a classically forbidden region $(E < V)$ and show it gives exponential, not oscillatory, behavior",
      "Explain why a finite-width barrier lets some amplitude survive to the far side, unlike an infinitely thick one",
      "Verify numerically that transmitted and reflected probability sum to 1, confirming no probability is created or destroyed"
    ],
    "slug": "quantum-mechanics/wave-mechanics/tunneling-and-the-finite-barrier"
  },
  {
    "title": "Wave Mechanics Challenge",
    "searchTitle": "Wave Mechanics Practice Problems with Answers",
    "description": "Problems that use the wavefunction, momentum space and the solvable potentials together.",
    "course": "wave-mechanics",
    "module": "wave-mechanics-challenge",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 30,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/numerically-evolving-quantum-states"
    ],
    "objectives": [
      "Map every idea from this course onto its finite-dimensional counterpart in From Classical to Quantum",
      "Solve synthesis problems that combine tools from more than one lesson in this course",
      "Identify what remains open for future courses (angular momentum, three dimensions, multi-particle systems)"
    ],
    "slug": "quantum-mechanics/wave-mechanics/wave-mechanics-challenge"
  },
  {
    "title": "Wave Packet Dynamics and Dispersion",
    "searchTitle": "Wave Packet Spreading and Ehrenfest's Theorem",
    "description": "A free wave packet spreads because it is made of many momenta. The Gaussian width formula, and Ehrenfest's theorem for the mean position.",
    "course": "wave-mechanics",
    "module": "wave-packet-dynamics-and-dispersion",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 22,
    "prerequisites": [
      "quantum-mechanics/wave-mechanics/the-harmonic-oscillator-in-position-space"
    ],
    "objectives": [
      "Derive Ehrenfest's theorem $d\\langle x\\rangle/dt = \\langle p\\rangle/m$ from the abstract time-evolution machinery",
      "Explain, from momentum-space phase evolution, why a free wave packet's position spread grows with time",
      "Verify the dispersion formula numerically against the spread $\\Delta x$ that the Wavefunction simulator reports"
    ],
    "slug": "quantum-mechanics/wave-mechanics/wave-packet-dynamics-and-dispersion"
  },
  {
    "title": "What Is a Wavefunction?",
    "description": "A wavefunction ψ(x) is a particle's quantum state written as a function of position. Here it is built from a finer and finer grid.",
    "course": "wave-mechanics",
    "module": "what-is-a-wavefunction",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 22,
    "prerequisites": [
      "quantum-mechanics/classical-to-quantum/the-postulates-of-quantum-mechanics"
    ],
    "objectives": [
      "Derive the continuous wavefunction $\\psi(x)$ as the continuum limit of a discrete position basis",
      "Explain why $\\psi(x)$ is an amplitude density, not an amplitude, and why that distinction is forced by the continuum limit",
      "Identify which of the four postulates of quantum mechanics change in this limit, and which don't"
    ],
    "slug": "quantum-mechanics/wave-mechanics/what-is-a-wavefunction"
  },
  {
    "title": "Gate Decomposition",
    "searchTitle": "Quantum Gate Decomposition into Native Gates",
    "description": "How H, X, Z, S and T are built from the few rotations a device can perform.",
    "course": "compilation-and-hybrid-algorithms",
    "module": "gate-decomposition",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-software/compilation-and-hybrid-algorithms/quantum-compilation-and-transpilation"
    ],
    "objectives": [
      "Explain why real hardware implements only a small native gate set, not every named gate directly",
      "Verify a specific gate decomposition (H, X, Z, S, T into RZ/RY) by multiplying out the matrices",
      "Justify what 'equal up to global phase' means for a decomposition, and why it's the correct equivalence to check"
    ],
    "related": [
      {
        "slug": "quantum-computing/qubits-and-quantum-states/single-qubit-rotations",
        "note": "The $R_z$/$R_y$ rotation family used for every decomposition here is that lesson's general axis-angle rotation formula, specialized to two fixed axes."
      }
    ],
    "slug": "quantum-software/compilation-and-hybrid-algorithms/gate-decomposition"
  },
  {
    "title": "Hybrid Quantum-Classical Workflows",
    "searchTitle": "Hybrid Quantum-Classical Loop: VQE and QAOA",
    "description": "The loop behind VQE and QAOA: a circuit gives a number, and an ordinary computer picks the next parameters.",
    "course": "compilation-and-hybrid-algorithms",
    "module": "hybrid-workflows",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-software/compilation-and-hybrid-algorithms/gate-decomposition"
    ],
    "objectives": [
      "Describe the general hybrid quantum-classical loop structure underlying VQE and QAOA",
      "Explain why the gates that compilation adds (SWAP routing, native-gate decomposition) cost far more in a hybrid algorithm than in one circuit's single execution",
      "Identify which parts of a hybrid algorithm run on the quantum device and which run classically"
    ],
    "slug": "quantum-software/compilation-and-hybrid-algorithms/hybrid-workflows"
  },
  {
    "title": "Quantum Compilation & Transpilation",
    "searchTitle": "Quantum Transpilation and SWAP Gates",
    "description": "Transpilation rewrites a circuit to fit a real chip. Here SWAP gates route a CNOT between qubits that are not connected.",
    "course": "compilation-and-hybrid-algorithms",
    "module": "quantum-compilation-and-transpilation",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-software/simulating-quantum-systems/noise-simulation"
    ],
    "objectives": [
      "Explain why a logical circuit's gates may not directly match a specific device's connectivity constraints",
      "Compute the SWAP-gate overhead for bridging a given control/target distance on a linear-chain device",
      "Verify that a SWAP-network CNOT reproduces the same logical result as an idealized, connectivity-ignoring CNOT"
    ],
    "slug": "quantum-software/compilation-and-hybrid-algorithms/quantum-compilation-and-transpilation"
  },
  {
    "title": "Quantum Error Mitigation",
    "searchTitle": "Error Mitigation: Zero-Noise Extrapolation",
    "description": "Two ways to correct results without correcting errors: extrapolating to zero noise and inverting readout mistakes.",
    "course": "compilation-and-hybrid-algorithms",
    "module": "quantum-error-mitigation",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-software/compilation-and-hybrid-algorithms/hybrid-workflows"
    ],
    "objectives": [
      "Distinguish error mitigation (a statistical correction of measured expectation values) from error correction (repairing the quantum state itself), and explain why they solve different problems",
      "Derive zero-noise extrapolation's linear-in-noise-level formula for a traceless observable under a depolarizing channel, and use it to extrapolate two noisy measurements to the zero-noise limit",
      "Build and invert a two-outcome readout confusion matrix to correct a measured probability distribution",
      "State the fundamental sampling-overhead limitation that keeps error mitigation from substituting for fault-tolerant error correction at scale"
    ],
    "related": [
      {
        "slug": "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators",
        "note": "The depolarizing channel this lesson's zero-noise extrapolation derivation uses is a Kraus channel in that lesson's sense, and applying it once and three times to a qubit in the zero state gives the two noisy numbers this lesson extrapolates from."
      },
      {
        "slug": "quantum-software/simulating-quantum-systems/noise-simulation",
        "note": "That lesson interleaves ideal evolution with a noise channel once per gate; this lesson's noise-scaling model (repeating the channel λ times) is the same idea, scaled up on purpose."
      },
      {
        "slug": "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
        "note": "That capstone's threshold theorem gives exponential error suppression at polynomial physical-qubit overhead. This lesson's closing section states the opposite-shaped tradeoff error mitigation faces: no encoding overhead in qubits, but sampling overhead that grows with circuit noise, not free."
      },
      {
        "slug": "quantum-computing/quantum-algorithms-ii/capstone-hybrid-algorithms-nisq-and-honest-scope",
        "note": "That capstone says a hybrid algorithm's classical loop can 'partially compensate for imperfect quantum execution' without saying how. This lesson names and derives the techniques behind that sentence."
      }
    ],
    "slug": "quantum-software/compilation-and-hybrid-algorithms/quantum-error-mitigation"
  },
  {
    "title": "Variational Algorithm Implementation",
    "searchTitle": "VQE in Code: Ansatz, Cost and Optimizer",
    "description": "VQE adjusts a circuit's parameters to make an energy as low as it can. Here it is written in code, with one parameter and then two.",
    "course": "compilation-and-hybrid-algorithms",
    "module": "variational-algorithm-implementation",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-software/compilation-and-hybrid-algorithms/hybrid-workflows"
    ],
    "objectives": [
      "Build a VQE ansatz as a circuit rather than with Quantum Algorithms II's separate matrix-based approach",
      "Compute a Hamiltonian expectation value directly from a circuit's output state",
      "Run a simple classical optimization loop and verify convergence against the exact ground-state energy"
    ],
    "related": [
      {
        "slug": "quantum-mastery/advanced-algorithms-and-complexity/barren-plateaus-and-variational-trainability",
        "note": "The loop built here works at small sizes; this lesson shows why its gradients can vanish exponentially as the circuit grows."
      }
    ],
    "slug": "quantum-software/compilation-and-hybrid-algorithms/variational-algorithm-implementation"
  },
  {
    "title": "Circuit Representation in Code",
    "searchTitle": "How a Quantum Circuit Is Stored in Code",
    "description": "Why software stores a circuit as a list of instructions before it runs anything.",
    "course": "programming-quantum-computers",
    "module": "circuit-representation-in-code",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-computing/quantum-gates-and-circuits/building-quantum-circuits"
    ],
    "objectives": [
      "Explain why real quantum SDKs separate circuit construction from circuit execution",
      "Describe a circuit as a list of gate instructions (name, targets, parameters), not a sequence of immediately-applied matrices",
      "Build and run a simple circuit using the QuantumCircuit class"
    ],
    "slug": "quantum-software/programming-quantum-computers/circuit-representation-in-code"
  },
  {
    "title": "Quantum SDKs Overview",
    "searchTitle": "Qiskit vs Cirq vs PennyLane",
    "description": "What Qiskit, Cirq and PennyLane have in common, and where they differ.",
    "course": "programming-quantum-computers",
    "module": "quantum-sdks-overview",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-software/programming-quantum-computers/circuit-representation-in-code"
    ],
    "objectives": [
      "Name three major real-world quantum SDKs and one distinguishing characteristic of each",
      "Identify the shared structural pattern (circuit, backend, results) across all of them",
      "Explain what a 'backend' abstracts over, connecting to Simulators vs. Real Hardware"
    ],
    "slug": "quantum-software/programming-quantum-computers/quantum-sdks-overview"
  },
  {
    "title": "Simulators vs. Real Hardware",
    "searchTitle": "Quantum Simulator vs Real Quantum Computer",
    "description": "Hardware runs into noise and queues, and a simulator runs into memory.",
    "course": "programming-quantum-computers",
    "module": "simulators-vs-real-hardware",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-software/programming-quantum-computers/writing-your-first-circuit"
    ],
    "objectives": [
      "List the practical differences between running a circuit on a simulator vs. real hardware",
      "Explain why a state-vector simulator's memory grows exponentially with qubit count",
      "Decide, for a given development stage, whether a simulator or real hardware is the more appropriate target"
    ],
    "slug": "quantum-software/programming-quantum-computers/simulators-vs-real-hardware"
  },
  {
    "title": "Writing Your First Circuit",
    "searchTitle": "Your First Quantum Circuit: The GHZ State",
    "description": "Build a three-qubit GHZ circuit, run it, and sample it 5,000 times.",
    "course": "programming-quantum-computers",
    "module": "writing-your-first-circuit",
    "order": 1,
    "difficulty": "foundational",
    "estimatedMinutes": 20,
    "prerequisites": [
      "quantum-software/programming-quantum-computers/quantum-sdks-overview"
    ],
    "objectives": [
      "Build a multi-qubit circuit from scratch using QuantumCircuit's chained methods",
      "Distinguish exact simulation (runCircuit) from shot-based sampling (sampleMeasurements)",
      "Explain why real hardware always reports the sampled version, never the exact amplitudes directly"
    ],
    "slug": "quantum-software/programming-quantum-computers/writing-your-first-circuit"
  },
  {
    "title": "Computational Cost & Scaling",
    "searchTitle": "How Many Qubits Can a Computer Simulate?",
    "description": "With a state vector, 30 to 40 qubits is practical on a computing cluster and beyond about 50 is not. n qubits take 16 × 2ⁿ bytes.",
    "course": "simulating-quantum-systems",
    "module": "computational-cost-and-scaling",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-software/simulating-quantum-systems/state-vector-simulation"
    ],
    "objectives": [
      "Compute exact memory requirements for state-vector simulation at a given qubit count",
      "Explain why each gate application costs $O(2^n)$, and how this compounds over a full circuit",
      "State at what rough qubit count state-vector simulation becomes infeasible on real classical hardware, and why"
    ],
    "slug": "quantum-software/simulating-quantum-systems/computational-cost-and-scaling"
  },
  {
    "title": "Noise Simulation",
    "searchTitle": "Noisy Quantum Circuit Simulation",
    "description": "How a simulator adds noise after each gate, and what that does to a circuit that should do nothing.",
    "course": "simulating-quantum-systems",
    "module": "noise-simulation",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-software/simulating-quantum-systems/state-vector-simulation",
      "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators"
    ],
    "objectives": [
      "Explain how a noisy simulator interleaves ideal unitary evolution with a Kraus-channel noise model",
      "Compute the difference between an ideal and noisy circuit's output for a concrete example",
      "State why the worked simulator handles only one qubit, and what a general version needs"
    ],
    "related": [
      {
        "slug": "quantum-software/simulating-quantum-systems/tensor-network-methods",
        "note": "Comes before this lesson in the course but is not needed for it: nothing here uses tensor networks. This lesson builds on the density matrix and Kraus formalism listed as a prerequisite."
      },
      {
        "slug": "quantum-hardware/noise-decoherence-and-scaling/sources-of-noise",
        "note": "Where the noise channels simulated here come from physically, and which of them no calibration can remove."
      }
    ],
    "slug": "quantum-software/simulating-quantum-systems/noise-simulation"
  },
  {
    "title": "State-Vector Simulation",
    "searchTitle": "State Vector Simulation of Quantum Circuits",
    "description": "The method behind the circuit simulators on this site: a list of amplitudes, updated gate by gate.",
    "course": "simulating-quantum-systems",
    "module": "state-vector-simulation",
    "order": 1,
    "difficulty": "intermediate",
    "estimatedMinutes": 25,
    "prerequisites": [
      "quantum-software/programming-quantum-computers/simulators-vs-real-hardware"
    ],
    "objectives": [
      "Identify state-vector simulation as the specific technique used throughout the Quantum Computing track, not a new algorithm",
      "State what a state-vector simulator computes and guarantees (exact amplitudes, up to floating-point precision)",
      "Distinguish 'simulating a quantum computer' from 'being a quantum computer' precisely"
    ],
    "related": [
      {
        "slug": "quantum-computing/quantum-gates-and-circuits/multi-qubit-state-vectors",
        "note": "The 2ⁿ-amplitude StateVector that a state-vector simulator stores is the state space built and reasoned about there."
      }
    ],
    "slug": "quantum-software/simulating-quantum-systems/state-vector-simulation"
  },
  {
    "title": "Tensor Network Methods",
    "searchTitle": "Tensor Network Simulation and Bond Dimension",
    "description": "How states with little entanglement can be stored without all 2ⁿ amplitudes.",
    "course": "simulating-quantum-systems",
    "module": "tensor-network-methods",
    "order": 1,
    "difficulty": "advanced",
    "estimatedMinutes": 35,
    "prerequisites": [
      "quantum-software/simulating-quantum-systems/computational-cost-and-scaling"
    ],
    "objectives": [
      "Explain what a tensor network representation exploits (limited entanglement) that a generic state-vector cannot",
      "State why this technique is not a general solution to the $2^n$ wall, only a workaround for a specific class of states",
      "Connect entanglement entropy (already built in Entanglement, Mixed States & Bell Tests) to when tensor networks are and aren't effective"
    ],
    "related": [
      {
        "slug": "quantum-computing/entanglement-and-measurement/entanglement-entropy-for-pure-states",
        "note": "The entanglement entropy measure this lesson relies on directly: bond dimension is only small when this quantity stays small (an area law), not for near-maximal entanglement."
      },
      {
        "slug": "apex/simulation-and-compilation-frontiers/when-classical-simulation-works",
        "note": "The picture here made precise: which circuit families classical simulation handles efficiently, and the two routes around the $2^n$ wall."
      }
    ],
    "slug": "quantum-software/simulating-quantum-systems/tensor-network-methods"
  }
];

/**
 * How many lessons contain at least one `<PredictBeforeReveal>`, and how many
 * instances there are in total (some lessons ask more than once).
 *
 * Separate consts rather than a field on `LessonMetaWithSlug`: this array is
 * the largest plain-data module on the site and `clientBoundary.test.ts` holds
 * a ceiling on client-reachable data, so a per-lesson boolean would cost 219
 * entries to answer a question that has one number for an answer.
 */
export const PREDICTION_LESSON_COUNT = 224;
export const PREDICTION_INSTANCE_COUNT = 238;
