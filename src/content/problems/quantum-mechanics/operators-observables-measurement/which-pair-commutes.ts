import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const whichPairCommutes: MultipleChoiceProblem = {
  meta: {
    slug: "which-pair-commutes",
    title: "Which Pair of Operators Commutes?",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/simultaneous-eigenstates-and-compatible-observables",
    difficulty: "beginner",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["commutators", "pauli-operators"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/simultaneous-eigenstates-and-compatible-observables"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Here $X$, $Y$ and $Z$ are the Pauli operators and $I$ is the identity. Which of the following pairs of operators commute (share a common eigenbasis)?",
    options: [
      { id: "a", text: "$X$ and $Z$" },
      { id: "b", text: "$Y$ and $Z$" },
      { id: "c", text: "$Z$ and $I$" },
      { id: "d", text: "$X$ and $Y$" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "c",
    optionFeedback: {
      a: "$X$ and $Z$ are different Pauli operators along different axes, so they anticommute rather than commute (compute $[X,Z]$ to confirm: it equals -2iY, not zero).",
      b: "Y and Z are different Pauli operators along different axes, so they anticommute too.",
      d: "X and Y are different Pauli operators along different axes, with the same result: they anticommute.",
    },
    defaultIncorrectFeedback: "Check each pair by multiplying the two operators in both orders; commuting means the two products agree.",
  },
  hints: [
    { text: "Commuting means the two orderings of a product agree, so the test is one multiplication carried out both ways." },
    { text: "Write the operators as matrices: $X=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$, $Y=\\begin{pmatrix}0&-i\\\\i&0\\end{pmatrix}$, $Z=\\begin{pmatrix}1&0\\\\0&-1\\end{pmatrix}$, $I=\\begin{pmatrix}1&0\\\\0&1\\end{pmatrix}$." },
    { text: "For each listed pair, multiply the first by the second, then the second by the first, and compare the two results entry by entry." },
  ],
  solution: {
    steps: [
      { description: "The identity operator $I$ satisfies $IA=AI=A$ for any $A$, so $[I,A]=0$ always." },
      {
        description: "$Z$ and $I$ therefore commute. Multiplying the matrices shows that any two different ones of $X$, $Y$ and $Z$ anticommute, so none of the other pairs commutes.",
        latex: "XZ=-ZX,\\quad YZ=-ZY,\\quad XY=-YX",
      },
    ],
    finalAnswer: "$Z$ and $I$",
  },
  explanation: {
    correctIdea: "The identity leaves every state unchanged, so applying it before or after $Z$ gives the same result.",
    whyCorrect: "IA = AI for any A is an immediate consequence of what the identity operator does.",
    whyWrong: [
      { optionId: "a", text: "Two distinct Paulis. $XZ = -ZX$, so the pair anticommutes and shares no eigenbasis." },
      { optionId: "b", text: "Two distinct Paulis again, with the same anticommuting relation." },
      { optionId: "d", text: "Also two distinct Paulis. Any two of X, Y, Z anticommute." },
    ],
  },
};
