import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const whyGatesAreUnitary: MultipleChoiceProblem = {
  meta: {
    slug: "why-gates-are-unitary",
    title: "What Constrains a Quantum Gate?",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/from-postulates-to-quantum-computing",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["synthesis", "postulates", "quantum-computing"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/from-postulates-to-quantum-computing"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Using the time-evolution derivation (not just 'that's the rule'), why must every quantum gate be a unitary matrix?",
    options: [
      { id: "a", text: "A gate is a fixed-duration step of time evolution, which must preserve normalization" },
      { id: "b", text: "Unitary matrices are easier to multiply together when composing a long circuit" },
      { id: "c", text: "Gates must be unitary so that their eigenvalues come out real and measurable" },
      { id: "d", text: "It's a convention chosen for convenience in the circuit model, not a physical requirement" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Ease of multiplication is a computational matter and would not force any matrix to be unitary. The requirement is physical: ask what a gate does to the state over time.",
      c: "Real eigenvalues is the Hermitian requirement (for observables), not the unitary requirement (for dynamics). Those are different postulates.",
      d: "It is not a convention: a gate is something a physical system does over a stretch of time, and that process obeys a physical law. Ask what that law has to protect.",
    },
    defaultIncorrectFeedback: "Recall the Time Evolution lesson's identification of a gate as a fixed-duration step of $U(t)$.",
  },
  hints: [
    { text: "Ask what a gate is, physically, before asking what constraint it satisfies." },
    { text: "A gate is $U(t)$ evaluated at one fixed, useful time interval, so whatever constrains $U$ constrains it." },
    { text: "Quantum mechanics requires time evolution to be unitary for a reason. Recall which quantity that requirement protects." },
  ],
  solution: {
    steps: [
      { description: "A gate is a discrete instance of the continuous evolution operator $U(t)=e^{-iHt/\\hbar}$." },
      { description: "Evolution must preserve normalization (total probability), and a linear map on a finite-dimensional space keeps $\\langle\\psi|\\psi\\rangle$ unchanged for every state exactly when $U^\\dagger U = I$." },
    ],
    finalAnswer: "Gates are unitary because they're evolution operators of a closed system, and any closed-system evolution, even a time-dependent one, must preserve normalization.",
  },
  explanation: {
    correctIdea: "A gate is the system's own time evolution over a fixed interval, and that evolution must keep the total probability equal to 1 for every state, which makes it unitary.",
    whyCorrect: "For a closed system with Hamiltonian $H$, the Schrödinger equation gives $U(t)=e^{-iHt/\\hbar}$ when $H$ is constant in time, and because $H$ is Hermitian, $U^\\dagger U = I$.",
    whyWrong: [
      { optionId: "b", text: "Gives a computational reason for a physical constraint. Ease of multiplication would not force anything." },
      { optionId: "c", text: "Swaps the two postulates: real eigenvalues is what Hermiticity gives observables, and unitarity is what dynamics needs." },
      { optionId: "d", text: "Calls it a convention. Unitarity is necessary and sufficient for preserving total probability, so nothing else would do." },
    ],
  },
};
