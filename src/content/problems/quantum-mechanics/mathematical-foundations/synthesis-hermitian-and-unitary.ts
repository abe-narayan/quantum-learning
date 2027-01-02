import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const synthesisHermitianAndUnitary: MultipleChoiceProblem = {
  meta: {
    slug: "synthesis-hermitian-and-unitary",
    title: "Real, Symmetric, and Its Own Inverse",
    course: "mathematical-foundations",
    lesson: "quantum-mechanics/mathematical-foundations/mathematical-foundations-challenge",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "multiple-choice",
    tags: ["hermitian-operators", "unitary-operators", "synthesis"],
    prerequisites: [
      "quantum-mechanics/mathematical-foundations/hermitian-operators",
      "quantum-mechanics/mathematical-foundations/unitary-operators",
    ],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "A $2\\times2$ matrix $M$ is real, symmetric, and satisfies $M^2=I$. Which of the following must be true?",
    options: [
      { id: "a", text: "$M$ is both Hermitian and unitary" },
      { id: "b", text: "$M$ must equal the identity matrix" },
      { id: "c", text: "$M$ cannot have eigenvalue $-1$" },
      { id: "d", text: "$M$ must be diagonal" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "The matrix $X=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$ is real, symmetric, and satisfies $X^{2} = I$, but it is not the identity matrix, so it is a direct counterexample.",
      c: "The matrix $X=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$ meets every condition and sends the vector $(1,-1)$ to its negative, so it has eigenvalue $-1$.",
      d: "The matrix $X=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$ is real, symmetric, satisfies $X^{2} = I$, and is not diagonal, so it is another direct counterexample.",
    },
    defaultIncorrectFeedback: "Work out the adjoint $M^{\\dagger}$ of a real symmetric matrix, then use $M^{2} = I$ on the product $M^{\\dagger} M$.",
  },
  hints: [
    { text: "The adjoint $M^{\\dagger}$ is the complex conjugate of the transpose. Work out what it is for a real symmetric matrix, and compare it with $M$." },
    { text: "Unitary means $M^{\\dagger} M = I$. Rewrite the product $M^{\\dagger} M$ using what you found for $M^{\\dagger}$." },
    { text: "Now use the condition on $M^{2}$ from the prompt, and name every property of $M$ that these steps have shown." },
  ],
  solution: {
    steps: [
      { description: "Real and symmetric gives $M^\\dagger = M^T = M$, which is the Hermitian condition." },
      { description: "Since $M^\\dagger=M$, $M^\\dagger M = M\\cdot M = M^2 = I$ (given), which is the unitarity condition." },
    ],
    finalAnswer: "$M$ must be both Hermitian and unitary.",
  },
  explanation: {
    correctIdea: "A real symmetric matrix is Hermitian, and $M^{2} = I$ then makes it unitary as well.",
    whyCorrect: "$M^{\\dagger} = M^{T} = M$ gives Hermitian, and then $M^{\\dagger} M = M^{2} = I$ gives unitary. The Pauli matrix $X=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$ is the standard concrete example satisfying all the given conditions.",
    whyWrong: [
      { optionId: "b", text: "Pauli-X is real, symmetric and squares to I without being the identity." },
      { optionId: "c", text: "Pauli-X has eigenvalue −1, with eigenvector $(1,-1)$. Squaring to I permits eigenvalues ±1, not just +1." },
      { optionId: "d", text: "Pauli-X satisfies all three hypotheses and is not diagonal." },
    ],
  },
};
