import type { NumericProblem } from "@/lib/problems/types";

export const completenessRelationSandwich: NumericProblem = {
  meta: {
    slug: "completeness-relation-sandwich",
    title: "Sandwiching the Completeness Relation",
    course: "mathematical-foundations",
    lesson: "quantum-mechanics/mathematical-foundations/bra-ket-formalism",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["bra-ket", "completeness-relation"],
    prerequisites: ["quantum-mechanics/mathematical-foundations/bra-ket-formalism"],
  },
  question: {
    type: "numeric",
    prompt: "Using $|0\\rangle\\langle0|+|1\\rangle\\langle1|=I$, compute $\\langle0|(|0\\rangle\\langle0|+|1\\rangle\\langle1|)|1\\rangle$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0,
    tolerance: 0.01,
    incorrectFeedback: "The sum in parentheses is the identity operator, so the sandwich collapses to the plain inner product between two distinct orthonormal basis states. Orthonormality settles what that is.",
    nearMisses: [
      { value: 1, feedback: "1 is $\\langle 0|0\\rangle$ or $\\langle 1|1\\rangle$. The sandwich here has $\\langle 0|$ on the left and $|1\\rangle$ on the right, two distinct basis states, so orthogonality applies." },
      { value: 2, feedback: "2 counts the two projectors. They sum to the identity, not to 2, and the identity leaves the inner product $\\langle 0|1\\rangle$ untouched." },
    ],
  },
  hints: [
    { text: "The completeness relation says the whole expression in parentheses equals I." },
    { text: "So this is really just $\\langle 0|I|1\\rangle$." },
    { text: "The identity does nothing, leaving the inner product of two distinct orthonormal basis states. Recall its value from orthonormality." },
  ],
  solution: {
    steps: [
      { description: "The sum in parentheses is the identity operator by the completeness relation.", latex: "\\langle0|(|0\\rangle\\langle0|+|1\\rangle\\langle1|)|1\\rangle = \\langle0|I|1\\rangle" },
      { description: "The identity does nothing, leaving the plain inner product.", latex: "\\langle0|I|1\\rangle = \\langle0|1\\rangle = 0" },
    ],
    finalAnswer: "$0$",
  },
  explanation: {
    correctIdea: "Over an orthonormal basis the outer products $|e_i\\rangle\\langle e_i|$ add up to the identity, so the whole sum between the two states can be replaced by I.",
    whyCorrect: "$\\langle 0|I|1\\rangle$ is just $\\langle 0|1\\rangle$, which is 0 by orthonormality of the computational basis. Expanding term by term is also valid, just longer: the two terms, $\\langle 0|0\\rangle\\langle 0|1\\rangle$ and $\\langle 0|1\\rangle\\langle 1|1\\rangle$, each contain $\\langle 0|1\\rangle = 0$.",
    whyWrong: ["Answering 1 because the operator is the identity. The identity leaves $|1\\rangle$ as it is, and the inner product $\\langle 0|1\\rangle$ that remains is 0."],
  },
};
