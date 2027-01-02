/**
 * The question each Apex course runs up against, where it stands, and the
 * module that takes it up. `linkIntegrity.test.ts` checks every course and
 * grounding pair.
 */
export const FRONTIERS = [
  {
    course: "algorithmic-frontiers",
    question:
      "Can the quantum singular value transformation give new exponential speedups, outside the algorithm families already known?",
    status:
      "Open. It reproduces Grover’s $\\Theta(\\sqrt N)$, and for Hamiltonian simulation its cost bound grows more slowly with time and precision than a product formula’s, but an efficient block encoding still has to be found problem by problem.",
    grounding: "capstone-the-toolbox-that-ate-quantum-algorithms",
  },
  {
    course: "fault-tolerance-frontiers",
    question: "How many physical qubits will a useful algorithm need?",
    status:
      "The threshold theorem is proved, but the thresholds that can be proved sit far below the roughly percent-level values that surface-code simulations give. A qubit count also depends on what you assume about the hardware and the decoder.",
    grounding: "the-threshold-theorem",
  },
  {
    course: "quantum-complexity-theory",
    question: "Can a quantum computer solve every problem in $\\mathsf{NP}$ efficiently?",
    status:
      "Open, and believed not. Grover’s square-root speedup is the best possible for black-box search, though that proves nothing about problems with structure.",
    grounding: "capstone-what-we-know-and-dont",
  },
  {
    course: "simulation-and-compilation-frontiers",
    question: "Which quantum circuits can a classical computer simulate efficiently?",
    status:
      "Open in general. Clifford circuits and circuits with bounded entanglement are easy, and so are a few other families. A circuit that falls outside all of them isn’t thereby proved hard.",
    grounding: "when-classical-simulation-works",
  },
  {
    course: "research-methods-and-synthesis",
    question: "Does a claim of quantum advantage hold up against the best classical method?",
    status:
      "No general answer. Each claim is judged against the best classical method known, and better classical algorithms have since narrowed some early margins.",
    grounding: "evaluating-quantum-advantage-claims",
  },
];
