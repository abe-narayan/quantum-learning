import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const oneStateDensityMatrixChoice: MultipleChoiceProblem = {
  meta: {
    slug: "one-state-density-matrix-choice",
    title: "The Density Matrix of |1⟩",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/from-state-vectors-to-density-matrices",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["density-matrix", "outer-product"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/from-state-vectors-to-density-matrices"],
  },
  question: {
    type: "multiple-choice",
    prompt: "What is $\\rho=|1\\rangle\\langle1|$?",
    options: [
      { id: "a", text: "$\\begin{pmatrix}0&0\\\\0&1\\end{pmatrix}$" },
      { id: "b", text: "$\\begin{pmatrix}1&0\\\\0&0\\end{pmatrix}$" },
      { id: "c", text: "$\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$" },
      { id: "d", text: "$\\begin{pmatrix}0&1\\\\0&0\\end{pmatrix}$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "That is $\\rho$ for $|0\\rangle$, not $|1\\rangle$. Check which basis vector carries the amplitude.",
      c: "That matrix is not an outer product of $|1\\rangle$ with itself. It carries off-diagonal entries, and $|1\\rangle\\langle 1|$ is diagonal.",
      d: "That is $|0\\rangle\\langle1|$, which has two different states in the outer product. It isn't Hermitian, so it can't be any valid density matrix.",
    },
    defaultIncorrectFeedback: "Compute the outer product directly: $|1\\rangle\\langle 1| = (0,1)^{T}(0,1)$.",
  },
  hints: [
    { text: "$|1\\rangle = (0,1)^{T}$ as a column vector." },
    { text: "$\\langle 1| = (0,1)$ as a row vector." },
    { text: "Multiply the column by the row to get a 2×2 matrix." },
  ],
  solution: {
    steps: [
      {
        description: "Compute the outer product directly.",
        latex: "|1\\rangle\\langle1| = \\begin{pmatrix}0\\\\1\\end{pmatrix}\\begin{pmatrix}0&1\\end{pmatrix} = \\begin{pmatrix}0&0\\\\0&1\\end{pmatrix}",
      },
    ],
    finalAnswer: "$\\begin{pmatrix}0&0\\\\0&1\\end{pmatrix}$",
  },
  explanation: {
    correctIdea: "The outer product of $|1\\rangle$ with itself puts a 1 in the bottom-right corner and 0 everywhere else.",
    whyCorrect: "The diagonal entries are the probabilities of reading 0 and 1, and a qubit in $|1\\rangle$ always reads 1.",
    whyWrong: [
      { optionId: "b", text: "The density matrix of $|0\\rangle$, with the 1 in the wrong corner." },
      { optionId: "c", text: "Off-diagonal where $|1\\rangle\\langle 1|$ is diagonal. Its trace is 0, so it is not a density matrix at all." },
      { optionId: "d", text: "Not Hermitian, which every density matrix has to be." },
    ],
  },
};
