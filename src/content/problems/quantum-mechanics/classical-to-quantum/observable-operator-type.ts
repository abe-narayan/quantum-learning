import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const observableOperatorType: MultipleChoiceProblem = {
  meta: {
    slug: "observable-operator-type",
    title: "What Kind of Operator Represents an Observable",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/the-postulates-of-quantum-mechanics",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["postulates"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/the-postulates-of-quantum-mechanics"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Postulate 2 requires a physical observable to be represented by which kind of operator?",
    options: [
      { id: "a", text: "Hermitian" },
      { id: "b", text: "Unitary" },
      { id: "c", text: "Anti-Hermitian" },
      { id: "d", text: "Any invertible linear operator" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Unitary operators are what Postulate 4 requires for dynamics. Their eigenvalues are complex numbers of modulus 1, so in general they cannot be measured values.",
      c: "Anti-Hermitian operators have purely imaginary expectation values, the opposite of what a real-valued measurement outcome needs.",
      d: "Most invertible operators aren't Hermitian and would allow complex eigenvalues, which can't be measurement outcomes.",
    },
    defaultIncorrectFeedback: "Think about what guarantees a measurement outcome comes out real.",
  },
  hints: [
    { text: "Postulate 2 says the possible outcomes of a measurement are the operator's eigenvalues." },
    { text: "A measured quantity is a real number, so the constraint has to be one that rules out complex eigenvalues." },
    { text: "Test each option: which class can never give a complex eigenvalue, and always has a full set of orthogonal eigenstates?" },
  ],
  solution: {
    steps: [
      { description: "Postulate 2 identifies measurement outcomes with the operator's eigenvalues, and a measured quantity is a real number. It also needs an orthonormal eigenbasis, so that the outcome probabilities add to 1. In finite dimensions the Hermitian operators are exactly the ones with both, so an observable must be Hermitian." },
    ],
    finalAnswer: "Hermitian, the class that has real eigenvalues together with an orthonormal eigenbasis.",
  },
  explanation: {
    correctIdea: "Measured values are real numbers and the outcome probabilities must add to 1. A Hermitian operator has real eigenvalues and an orthonormal set of eigenstates, which gives both.",
    whyCorrect: "Real measurement outcomes require real eigenvalues and the Born rule requires an orthonormal eigenbasis, and Hermiticity secures both.",
    whyWrong: [
      { optionId: "b", text: "Names the requirement Postulate 4 places on dynamics, which is a different postulate with a different justification." },
      { optionId: "c", text: "Gives purely imaginary eigenvalues, the opposite of what a measured value needs." },
      { optionId: "d", text: "Is far too weak. Most invertible operators have complex eigenvalues, which no apparatus could report." },
    ],
  },
};
