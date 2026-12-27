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
    prompt: "Why does $\\mathrm{Var}(x_T) = T$ hold exactly for the classical random walk at every $T$, with no large-T approximation needed, while the quantum walk's $\\langle x^2\\rangle \\approx (1-1/\\sqrt{2})T^2$ is only an asymptotic (large-T) statement?",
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
      c: "The lesson's numerical results (quantum/$T^2$ converging toward 0.2929 as $T$ grows, not sitting there exactly at small $T$) directly show this constant is a large-T limit, not an exact value at finite $T$.",
      d: "The approximation is not in the decimal expansion. The numerics show quantum/$T^2$ still falling toward 0.2929 at the $T$ values tested, which is what an asymptotic statement looks like from the inside.",
    },
    defaultIncorrectFeedback: "Recall which derivation used only elementary independence, and which used a stationary-phase/limiting-density argument.",
  },
  hints: [
    { text: "The classical walk's position is literally a sum of T independent ±1 random variables." },
    { text: "Variance of a sum of independent random variables adds exactly, for any T, not just large T." },
    { text: "The quantum result comes from analyzing where probability concentrates as $T\\to\\infty$, an asymptotic argument." },
  ],
  solution: {
    steps: [
      { description: "Classical: $x_T$ = sum of $T$ i.i.d. ±1 steps, so $\\mathrm{Var}(x_T) = T\\cdot\\mathrm{Var}(\\text{single step}) = T$ exactly, for any $T$." },
      { description: "Quantum: $\\langle x^2\\rangle/T^2\\to  1-1/\\sqrt{2}$ is a limiting statement from the momentum-space dispersion relation's stationary-phase analysis, exact only in the $T\\to\\infty$ limit." },
    ],
    finalAnswer: "Independent steps make the classical variance add exactly at every $T$; the quantum result comes from a stationary-phase argument valid only as $T\\to\\infty$.",
  },
  explanation: {
    correctIdea: "Different mathematical machinery produces different degrees of exactness: elementary independence gives an exact finite-T formula; stationary-phase analysis gives an asymptotic one.",
    whyCorrect: "The lesson's own numerical table shows quantum/$T^2$ only converging toward the cited constant as $T$ grows (0.2995 at $T = 10$ vs 0.2929 at $T = 160$), directly confirming this is asymptotic, not exact at finite $T$.",
    whyWrong: [
      { optionId: "b", text: "Demotes the classical result to an approximation. $\\mathrm{Var}(x_T)=T$ is an algebraic consequence of independent-step variance addition, true at every $T$ including $T = 1$." },
      { optionId: "c", text: "Promotes the quantum result to exactness. The numerics show quantum/$T^2$ converging toward 0.2929 rather than sitting there at small $T$." },
      { optionId: "d", text: "Blames the decimal expansion. The gap is between the ratio at finite T and its limit, not between 0.2929 and a longer string of digits." },
    ],
  },
};
