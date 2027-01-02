import type { ConceptualProblem } from "@/lib/problems/types";

export const whyProofNeedsTwoQubits: ConceptualProblem = {
  meta: {
    slug: "why-proof-needs-two-qubits",
    title: "The Purity Identity Beyond Two Qubits",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/why-entangled-subsystems-are-mixed",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["entanglement", "scope", "conceptual"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/why-entangled-subsystems-are-mixed"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Why does the identity $1-\\mathrm{Tr}(\\rho_A^2)=2|ad-bc|^2$ (from Why Entangled Subsystems Are Mixed), as written, stop applying to a 3-qubit pure state, even before any question of diagonalizing a larger matrix?",
    placeholder: "Think about what the proof's first line writes down, and what a 3-qubit state would write instead...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["four amplitudes", "4 amplitudes", "four-amplitude", "a,b,c,d", "only four", "exactly four", "four coefficients", "just four numbers", "4 terms", "four terms", "built for 4", "built for four", "the four", "not 4", "just ad bc", "only ad bc", "only 4", "knows 4", "instead of four", "instead of 4", "ad bc", "four numbers", "not four", "not 2x2", "writes 4", "ad - bc", "assumed 4", "four coefficient"],
        missingFeedback:
          "Say how many numbers the two-qubit pure state the proof starts from has. The whole identity is built around that count.",
      },
      {
        phrases: ["eight amplitude", "8 amplitude", "eight coefficients", "different formula", "different derivation", "more terms", "bigger sum", "larger sum", "more than four", "no longer four", "four is not enough", "8 coefficients", "eight numbers", "eight entries", "no determinant", "no longer a determinant", "no 2x2", "no longer a 2x2", "six minors", "six determinants", "sum of six", "have eight", "has eight", "have 8", "there are 8", "there are eight", "8 instead", "too many amplitudes", "several determinants", "has 8", "now 8", "theres 8", "three give eight", "e f g h", "no longer square", "not square", "2x4", "would write 8", "need eight", "2 by 4"],
        missingFeedback:
          "The two-qubit count is covered. Now say what that count becomes with a third qubit, and what that does to the expression the proof is built around.",
      },
    ],
    incorrectFeedback: "Count the ingredients this lesson's derivation starts from, then count what the larger state would supply. Compare the two counts.",
    partialFeedback: "State how many variables the proof's algebra was built around, and why the larger system breaks that count.",
    modelAnswers: [
      "The right-hand side is built on exactly four amplitudes a, b, c, d. A three-qubit pure state has eight amplitudes, so there is no single ad - bc to write down: split off one qubit and you get a sum of six squared determinants instead.",
      "1 - Tr(rho_A^2) = 2|ad-bc|^2 only makes sense with four coefficients. With three qubits there are eight coefficients and more terms in the sum, so one determinant is no longer enough.",
    ],
  },
  hints: [
    { text: "Count the variables the proof's algebra manipulates from its first line to its last. Where did that count come from?" },
    { text: "Now count what a state of one more qubit would hand you. Do the counts agree?" },
    { text: "Even keeping subsystem A as one qubit, the partner system grows. What does that do to the partial-trace bookkeeping?" },
  ],
  solution: {
    steps: [
      { description: "The entire derivation (p, q, z, and the final identity) was built using exactly the four amplitudes a, b, c, d of a 2-qubit state." },
      { description: "A 3-qubit state has 8 amplitudes. Keeping one qubit, $\\rho_A$ is still $2\\times2$ and $1-\\mathrm{Tr}(\\rho_A^2)=2(pq-|z|^2)$ still holds, but $pq-|z|^2$ becomes a sum of the squared moduli of six $2\\times2$ determinants rather than one." },
    ],
    finalAnswer: "The right-hand side is built around exactly four amplitudes. A three-qubit pure state carries eight, so there is no single $ad-bc$: with one qubit split off from the other two, $|ad-bc|^2$ is replaced by a sum of six terms, each the squared modulus of its own $2\\times2$ determinant.",
  },
  explanation: {
    correctIdea: "The single determinant in the identity rests on there being exactly four amplitudes.",
    whyCorrect: "A 3-qubit state's reduced single-qubit density matrix sums over the other two qubits' 4 basis combinations, so the right-hand side no longer collapses to one squared determinant.",
    whyWrong: ["Saying only 'because a larger matrix is harder to diagonalize' skips the more basic issue: even setting up the same style of proof needs a different amplitude count from the start."],
  },
};
