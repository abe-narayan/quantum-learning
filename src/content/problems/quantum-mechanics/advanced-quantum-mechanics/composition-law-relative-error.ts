import { euclideanFreePropagator, discretizedTwoSlicePropagator } from "@/lib/quantum/pathIntegral";
import type { NumericProblem } from "@/lib/problems/types";

const exact = euclideanFreePropagator(2, 0, 1.5);
const discretized = discretizedTwoSlicePropagator(2, 0, 1.5, { xRange: 25, steps: 10000 });
const relativeError = Math.abs(exact - discretized) / exact;
const value = Math.round(Math.log10(relativeError));

export const compositionLawRelativeError: NumericProblem = {
  meta: {
    slug: "composition-law-relative-error",
    title: "How Close Does the Discretized Sum Get?",
    course: "advanced-quantum-mechanics",
    lesson: "quantum-mechanics/advanced-quantum-mechanics/the-path-integral-formulation",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["path-integral"],
    prerequisites: ["quantum-mechanics/advanced-quantum-mechanics/the-path-integral-formulation"],
  },
  question: {
    type: "numeric",
    prompt: "For $x_f=2$, $x_i=0$, $\\tau=1.5$, the relative error between the discretized two-slice path sum and the exact propagator is roughly $10^k$, on a well-resolved grid. What is $k$ (a negative integer)?",
    inputHint: "as a negative integer, e.g. -8",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 2,
    nearMisses: [
      { value: 15, tolerance: 1, feedback: "The sign is inverted. A relative error far below 1 has a negative exponent; a positive one would mean the two answers disagree by a factor of a quadrillion." },
      { value: -3, tolerance: 1, feedback: "An error around $10^{-3}$ would be a discretization error, the kind a coarse grid leaves behind. On a well-resolved grid the two-slice sum reproduces the exact propagator down to the last bits the double can hold." },
      { value: -8, tolerance: 1, feedback: "$10^{-8}$ is roughly single-precision territory. This computation runs in double precision, and the composition law is exact rather than approximate, so the residual sits far lower." },
    ],
    incorrectFeedback: "This lesson's worked example reports a relative error around $10^{-15}$ (machine precision), so expect a similarly large-magnitude negative exponent here.",
  },
  hints: [
    { text: "On a fine enough grid, the discretized sum reproduces the exact Gaussian convolution to floating-point precision." },
    { text: "This lesson's worked example found ~$1.3\\times 10^{-15}$ for a different $(x_f,x_i,\\tau)$." },
    { text: "Expect a similarly tiny (near machine-precision) relative error here." },
  ],
  solution: {
    steps: [{ description: "The discretized two-slice sum matches the exact propagator to within floating-point precision (~$10^{-15}$ relative error), since the underlying identity (Gaussian convolution) is mathematically exact." }],
    finalAnswer: "$k \\approx -15$ (machine precision)",
  },
  explanation: {
    correctIdea: "This reinforces that the near-exact numerical agreement is not a fluke of one particular $(x_f,x_i,\\tau)$ choice. It holds everywhere, because it reflects an exact mathematical identity rather than an approximation.",
    whyCorrect: "Computing the two-slice sum on a fine grid and comparing it with the closed-form propagator for this $(x_f,x_i,\\tau)$ gives a relative difference near $10^{-15}$.",
    whyWrong: ["A relative error anywhere near 0.01 or larger would point to too coarse a grid or too narrow an integration range, neither of which a well-resolved grid produces."],
  },
};
