import type { NumericProblem } from "@/lib/problems/types";

export const xzCommutatorEntry: NumericProblem = {
  meta: {
    slug: "xz-commutator-entry",
    title: "An Entry of [X, Z]",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/simultaneous-eigenstates-and-compatible-observables",
    difficulty: "beginner",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["commutators", "pauli-operators"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/simultaneous-eigenstates-and-compatible-observables"],
  },
  question: {
    type: "numeric",
    prompt: "Take the Pauli matrices $X = \\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$ and $Z = \\begin{pmatrix}1&0\\\\0&-1\\end{pmatrix}$. Compute $[X, Z] = XZ - ZX$ directly. What is the magnitude of its (row 0, column 1) entry, the top right one?",
    inputHint: "a number",
  },
  answer: {
    type: "numeric",
    value: 2,
    tolerance: 0.001,
    incorrectFeedback: "Compute the two products $XZ$ and $ZX$ in full first, then subtract entry by entry, and only then take the magnitude. If you got a magnitude of one, you probably stopped at a single product instead of subtracting.",
    nearMisses: [
      { value: -2, feedback: "-2 is the entry itself. The question asks for its magnitude, which drops the sign." },
      { value: 1, feedback: "1 is the magnitude of that entry in $XZ$ or in $ZX$ alone. The commutator is the difference of the two, so subtract the second product from the first, minding the sign of each entry." },
      { value: 0, feedback: "0 is what you get from the sum $XZ + ZX$, or by assuming that the order does not matter. The commutator is the difference, and here the two products differ in sign." },
    ],
  },
  hints: [
    { text: "Multiply the two matrices in each order, row into column, and keep the two products apart." },
    { text: "$X$ and $Z$ anticommute, so $ZX$ is not merely a different matrix from $XZ$: it is the same matrix with every sign flipped. Use that to check your two products." },
    { text: "Subtract the second product from the first, entry by entry. Then report the magnitude of the entry asked for, discarding its sign." },
  ],
  solution: {
    steps: [
      { description: "$XZ = \\begin{pmatrix}0&-1\\\\1&0\\end{pmatrix}$, $ZX = \\begin{pmatrix}0&1\\\\-1&0\\end{pmatrix}$." },
      { description: "$[X,Z] = XZ-ZX = \\begin{pmatrix}0&-2\\\\2&0\\end{pmatrix}$." },
      { description: "The $(0,1)$ entry is $-2$; its magnitude is $2$." },
    ],
    finalAnswer: "$2$",
  },
  explanation: {
    correctIdea: "$[X,Z]$ is nonzero, confirming $X$ and $Z$ don't commute and therefore share no common eigenbasis.",
    whyCorrect: "Direct matrix subtraction of the two products.",
    whyWrong: ["Computing only $XZ$ or only $ZX$ (forgetting to subtract) misses that it's the difference that matters: either product alone is nonzero even when the operators do commute."],
  },
};
