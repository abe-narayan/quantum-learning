import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const verifyX2Anticommutation: MultipleChoiceProblem = {
  meta: {
    slug: "verify-x2-anticommutation",
    title: "Which Stabilizer Does X₂ Anticommute With?",
    course: "error-correction-and-fault-tolerance",
    lesson: "quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["stabilizer-formalism"],
    prerequisites: ["quantum-computing/error-correction-and-fault-tolerance/stabilizer-formalism-basics"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Which of the bit-flip code's stabilizers, $Z_0Z_1$ or $Z_1Z_2$, does $X_2$ (an $X$ error on qubit 2) anticommute with?",
    options: [
      { id: "a", text: "$Z_1Z_2$ only" },
      { id: "b", text: "$Z_0Z_1$ only" },
      { id: "c", text: "Both" },
      { id: "d", text: "Neither" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "$Z_0Z_1$ doesn't touch qubit 2 at all, so it trivially commutes with anything acting only on qubit 2.",
      c: "$Z_0Z_1$ has no operator on qubit 2, so it cannot anticommute with $X_2$.",
      d: "$X$ and $Z$ anticommute when they act on the same qubit, and the subscripts in a stabilizer's name say which qubits carry its $Z$s. Look for one with a $Z$ on the qubit the error hits.",
    },
    defaultIncorrectFeedback: "Check which stabilizer contains a Z operator on qubit 2.",
  },
  hints: [
    { text: "X and Z anticommute only when acting on the same qubit." },
    { text: "$Z_0Z_1$ has Z's on qubits 0 and 1, and nothing on qubit 2." },
    { text: "Go qubit by qubit and count the places where one operator has $X$ and the other $Z$. An odd count means the two anticommute; an even count means they commute." },
  ],
  solution: {
    steps: [{ description: "Only $Z_1Z_2$ contains a $Z$ on qubit 2, so only it anticommutes with $X_2$." }],
    finalAnswer: "$Z_1Z_2$ only.",
  },
  explanation: {
    correctIdea: "$X_2$ flips the $Z_1Z_2$ check and leaves $Z_0Z_1$ alone, which is the syndrome (0,1) that the decode table gives qubit 2.",
    whyCorrect: "$Z_1Z_2$ has a $Z$ on qubit 2, where the error's $X$ acts, and $X$ and $Z$ anticommute. $Z_0Z_1$ acts only on the other qubits, which means it commutes with $X_2$.",
    whyWrong: [
      { optionId: "b", text: "Names the stabilizer that has no operator on qubit 2 at all, so it commutes with $X_2$ trivially." },
      { optionId: "c", text: "Would need both stabilizers to touch qubit 2, and only one of them does." },
      { optionId: "d", text: "Would mean the error goes undetected. X and $Z$ anticommute on a shared qubit, and $Z_1Z_2$ shares qubit 2." },
    ],
  },
};
