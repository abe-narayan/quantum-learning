import type { NumericProblem } from "@/lib/problems/types";

export const trotterErrorOrder: NumericProblem = {
  meta: {
    slug: "trotter-error-order",
    title: "The Order of the Symmetric Split-Operator Error",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/numerically-evolving-quantum-states",
    difficulty: "advanced",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["split-operator", "numerical-methods"],
    prerequisites: ["quantum-mechanics/wave-mechanics/numerically-evolving-quantum-states"],
  },
  question: {
    type: "numeric",
    prompt: "A naive (non-symmetric) operator split has per-step error of order $\\Delta t^2$. The symmetric (Strang) split cancels the leading term, leaving a per-step (local) error of what order in $\\Delta t$?",
    inputHint: "an integer power",
  },
  answer: {
    type: "numeric",
    value: 3,
    tolerance: 0,
    incorrectFeedback: "The symmetric split cancels the $O(\\Delta t^2)$ term entirely, leaving the next order up as the leading error.",
    nearMisses: [
      { value: 2, feedback: "2 is the naive split's error in one step. The symmetric split is often called second order: that counts the error over a whole run. This question asks for one step." },
      { value: 1, feedback: "Order 1 would be worse than the naive split. Symmetrizing improves the accuracy, it does not degrade it." },
    ],
  },
  hints: [
    { text: "The error terms come out of a Taylor expansion in $\\Delta t$, so they arrive as consecutive integer powers rather than arbitrary ones." },
    { text: "The naive split's leading survivor is the $\\Delta t^2$ term. Symmetrizing makes one step palindromic in time, and a palindromic step cancels a whole parity class of terms." },
    { text: "With the $\\Delta t^2$ term gone, the leading survivor is whatever power the expansion supplies next. Nothing further about the commutator enters." },
  ],
  solution: {
    steps: [
      { description: "The naive split's leading error is $O(\\Delta t^2)$, proportional to the commutator $[\\hat T,\\hat V]$." },
      { description: "The symmetric (half-step, full-step, half-step) arrangement cancels this term exactly, leaving $O(\\Delta t^3)$ as the leading per-step error." },
    ],
    finalAnswer: "Order 3 ($O(\\Delta t^3)$)",
  },
  explanation: {
    correctIdea: "Symmetric (Strang) splitting is a standard technique for canceling the leading-order error in operator splitting.",
    whyCorrect: "The symmetric step reads the same forwards and backwards, so a step of $-\\Delta t$ exactly undoes it. Written as one exponential, its exponent can then hold only odd powers of $\\Delta t$. The $\\Delta t$ term is already right, so the first wrong one is $\\Delta t^3$. Over a fixed time $T$ there are $T/\\Delta t$ steps, so the total error goes as $\\Delta t^2$.",
    whyWrong: ["Reporting order 2 (the naive split's error) ignores that symmetrizing specifically cancels that term."],
  },
};
