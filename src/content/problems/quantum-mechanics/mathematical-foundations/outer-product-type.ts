import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const outerProductType: MultipleChoiceProblem = {
  meta: {
    slug: "outer-product-type",
    title: "What Kind of Object Is |0⟩⟨1|?",
    course: "mathematical-foundations",
    lesson: "quantum-mechanics/mathematical-foundations/bra-ket-formalism",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["bra-ket", "outer-product"],
    prerequisites: ["quantum-mechanics/mathematical-foundations/bra-ket-formalism"],
  },
  question: {
    type: "multiple-choice",
    prompt: "What kind of mathematical object is $|0\\rangle\\langle1|$?",
    options: [
      { id: "a", text: "A complex number" },
      { id: "b", text: "A ket (column vector)" },
      { id: "c", text: "An operator (matrix)" },
      { id: "d", text: "A bra (row vector)" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "c",
    optionFeedback: {
      a: "A complex number is what a bra times a ket $(\\langle\\cdot|\\cdot\\rangle)$ gives. The reverse order, ket times bra, gives a matrix instead.",
      b: "A ket is a column vector on its own; $|0\\rangle\\langle 1|$ is a column times a row, which is a matrix.",
      d: "A bra is a row vector on its own, not the product of a ket and a bra.",
    },
    defaultIncorrectFeedback: "Column vector times row vector is matrix multiplication. Think about the shapes involved.",
  },
  hints: [
    { text: "Read the shapes first: a ket is a column and a bra is a row, and the order in which they appear fixes what their product can be." },
    { text: "A row times a column is the inner product and gives a single number. This expression has them the other way round." },
    { text: "Count the dimensions of the result: a $2\\times1$ times a $1\\times2$. The size of the object that comes out is what the question is asking for." },
  ],
  solution: {
    steps: [
      { description: "$|0\\rangle$ is a $2\\times1$ column; $\\langle1|$ is a $1\\times2$ row." },
      { description: "A $2\\times1$ times a $1\\times2$ gives a $2\\times2$ matrix: an operator, not a number." },
    ],
    finalAnswer: "$|0\\rangle\\langle1|$ is an operator (a $2\\times2$ matrix).",
  },
  explanation: {
    correctIdea: "Outer products (ket-then-bra) are operators; inner products (bra-then-ket) are numbers.",
    whyCorrect: "The shape arithmetic (column × row = matrix) settles it directly.",
    whyWrong: [
      { optionId: "a", text: "Reads the product in the other order. $\\langle 0|1\\rangle$, a row times a column, is the number; this is a column times a row." },
      { optionId: "b", text: "Keeps only the ket half. $|0\\rangle$ alone is the column; the bra on its right changes the shape of the result." },
      { optionId: "d", text: "Keeps only the bra half. $\\langle 1|$ alone is the row; the ket on its left changes the shape of the result." },
    ],
  },
};
