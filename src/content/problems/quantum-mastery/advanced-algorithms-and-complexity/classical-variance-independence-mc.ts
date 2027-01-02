import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const classicalVarianceIndependenceMc: MultipleChoiceProblem = {
  meta: {
    slug: "classical-variance-independence-mc",
    title: "Why the Classical Walk's Variance Is Exact, Not Asymptotic",
    course: "advanced-algorithms-and-complexity",
    lesson: "quantum-mastery/advanced-algorithms-and-complexity/quantum-walks",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["quantum-walks", "classical-random-walk"],
    prerequisites: ["quantum-mastery/advanced-algorithms-and-complexity/quantum-walks"],
  },
  question: {
    type: "multiple-choice",
    prompt: "A walker's position on a line after $T$ steps of size ±1 is $x_T$. Why does $\\mathrm{Var}(x_T) = T$ hold exactly for the classical random walk (fair coin) at every $T$, with no large-T approximation needed, while the Hadamard quantum walk's $\\langle x^2\\rangle \\approx (1-1/\\sqrt{2})T^2$ is only an asymptotic (large-T) statement?",
    options: [
      { id: "a", text: "Classical variance adds exactly because the steps are independent; the quantum constant comes from a stationary-phase argument valid as T grows" },
      { id: "b", text: "The classical walk is actually also only approximately T at finite T, and the lesson's claim of exactness is a simplification for the reader" },
      { id: "c", text: "The quantum result is exact as well, and the lesson's simulation had simply not run to enough steps for the ratio to settle at the tested T values" },
      { id: "d", text: "Both results are exact, and the quantum constant is merely irrational, so it is quoted to four places while the relation itself holds at every T" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "$\\mathrm{Var}(x_T)=T$ for the classical walk is an exact algebraic consequence of independent-step variance addition, true for every $T$ including $T = 1$, not an approximation.",
      c: "For the Hadamard walk, $\\langle x^2\\rangle/T^2$ is 0.2995 at $T = 10$ and 0.2929 at $T = 160$. A ratio that still changes with $T$ shows that the constant is a large-T limit, not an exact value at finite $T$.",
      d: "The approximation is not in the decimal expansion. $\\langle x^2\\rangle/T^2$ is still slightly above $1-1/\\sqrt{2}$ at $T = 160$, so the relation does not hold exactly at every $T$.",
    },
    defaultIncorrectFeedback: "Recall which derivation used only elementary independence, and which used a stationary-phase/limiting-density argument.",
  },
  hints: [
    { text: "The classical walk's position is literally a sum of T independent ±1 random variables." },
    { text: "Variance of a sum of independent random variables adds exactly, for any T, not just large T." },
    { text: "Now ask how the quantum constant is obtained. Amplitudes from different paths interfere, so can the variance be added step by step, or does the formula for the constant need a limit?" },
  ],
  solution: {
    steps: [
      { description: "Classical: $x_T$ = sum of $T$ i.i.d. ±1 steps, so $\\mathrm{Var}(x_T) = T\\cdot\\mathrm{Var}(\\text{single step}) = T$ exactly, for any $T$." },
      { description: "Quantum: $\\langle x^2\\rangle/T^2\\to  1-1/\\sqrt{2}$ is a limiting statement from the momentum-space dispersion relation's stationary-phase analysis, exact only in the $T\\to\\infty$ limit." },
    ],
    finalAnswer: "Independent steps make the classical variance add exactly at every $T$; the quantum result comes from a stationary-phase argument valid only as $T\\to\\infty$.",
  },
  explanation: {
    correctIdea: "The classical steps are independent, so their variances add exactly at every $T$. In the quantum walk the paths interfere, and $1-1/\\sqrt{2}$ is the value that $\\langle x^2\\rangle/T^2$ approaches as $T$ grows.",
    whyCorrect: "For the Hadamard walk, $\\langle x^2\\rangle/T^2$ only approaches that constant as $T$ grows (0.2995 at $T = 10$, 0.2929 at $T = 160$), so the formula is asymptotic, not exact at finite $T$.",
    whyWrong: [
      { optionId: "b", text: "Demotes the classical result to an approximation. $\\mathrm{Var}(x_T)=T$ is an algebraic consequence of independent-step variance addition, true at every $T$ including $T = 1$." },
      { optionId: "c", text: "Promotes the quantum result to exactness. $\\langle x^2\\rangle/T^2$ converges toward 0.2929 rather than sitting there at small $T$." },
      { optionId: "d", text: "Blames the decimal expansion. The gap is between the ratio at finite T and its limit, not between 0.2929 and a longer string of digits." },
    ],
  },
};
