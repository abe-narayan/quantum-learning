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
    prompt: "To advance a quantum state by a time step $\\Delta t$, an operator split replaces $e^{-i(T+V)\\Delta t/\\hbar}$, with $T$ the kinetic and $V$ the potential energy operator, by a product of separate exponentials of $T$ and $V$. A naive (non-symmetric) split has per-step error of order $\\Delta t^2$. The symmetric (Strang) split cancels the leading term, leaving a per-step (local) error of what order in $\\Delta t$?",
    inputHint: "an integer power",
  },
  answer: {
    type: "numeric",
    value: 3,
    tolerance: 0,
    incorrectFeedback: "The symmetric split removes the $\\Delta t^2$ error. Ask which powers of $\\Delta t$ can appear in the exponent of a step that is exactly undone by the same step with $-\\Delta t$.",
    nearMisses: [
      { value: 2, feedback: "2 is the naive split's error in one step. The symmetric split is often called second order: that counts the error over a whole run. This question asks for one step." },
      { value: 1, feedback: "Order 1 would be worse than the naive split. Symmetrizing improves the accuracy, it does not degrade it." },
    ],
  },
  hints: [
    { text: "Compare the two arrangements under time reversal: take one step with $\\Delta t$ and then the same step with $-\\Delta t$, and see which split returns exactly to the start." },
    { text: "The symmetric step reads the same forwards and backwards, so the $-\\Delta t$ step undoes it exactly. Written as a single exponential, that limits which powers of $\\Delta t$ its exponent can contain." },
    { text: "The exponent must change sign when $\\Delta t$ does, so only one parity of powers can appear. The $\\Delta t$ term is already exact. Find the next power of that parity." },
  ],
  solution: {
    steps: [
      { description: "The naive split's leading error is $O(\\Delta t^2)$, proportional to the commutator $[\\hat T,\\hat V]$." },
      { description: "The symmetric (half-step, full-step, half-step) arrangement cancels this term exactly, leaving $O(\\Delta t^3)$ as the leading per-step error." },
    ],
    finalAnswer: "Order 3 ($O(\\Delta t^3)$)",
  },
  explanation: {
    correctIdea: "Like true time evolution, a symmetric step is exactly undone by the same step run with $-\\Delta t$, and that reversibility rules out a $\\Delta t^2$ error.",
    whyCorrect: "The symmetric step reads the same forwards and backwards, so a step of $-\\Delta t$ exactly undoes it. Written as one exponential, its exponent can then hold only odd powers of $\\Delta t$. The $\\Delta t$ term is already right, so the first wrong one is $\\Delta t^3$. Over a fixed time $T$ there are $T/\\Delta t$ steps, so the total error goes as $\\Delta t^2$.",
    whyWrong: ["Reporting order 2 (the naive split's error) ignores that symmetrizing specifically cancels that term."],
  },
};
