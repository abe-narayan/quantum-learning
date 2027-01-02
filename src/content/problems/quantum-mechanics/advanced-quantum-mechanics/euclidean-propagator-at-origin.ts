import { euclideanFreePropagator } from "@/lib/quantum/pathIntegral";
import type { NumericProblem } from "@/lib/problems/types";

const value = euclideanFreePropagator(0, 0, 1, 1, 1);

export const euclideanPropagatorAtOrigin: NumericProblem = {
  meta: {
    slug: "euclidean-propagator-at-origin",
    title: "The Euclidean Propagator for No Net Motion",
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
    prompt: "Using $K_E(x_f,x_i;\\tau)=\\sqrt{m/(2\\pi\\hbar\\tau)}$ $\\exp\\!\\big(-m(x_f-x_i)^2/(2\\hbar\\tau)\\big)$ with $x_f=x_i=0$, $\\tau = 1$, $m=\\hbar=1$, what is $K_E(0,0;1)$?",
    inputHint: "as a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.001,
    incorrectFeedback: "With $x_f=x_i$ the exponential factor is $\\exp(0) = 1$, so only the prefactor $\\sqrt{m/(2\\pi\\hbar\\tau)}$ is left. Check that $2\\pi$ is in the denominator and that the square root covers the whole fraction.",
    nearMisses: [
      { value: 1 / (2 * Math.PI), tolerance: 0.002, feedback: "$1/(2\\pi)$ is the prefactor before the square root. The normalization carries a square root over the whole $m/(2\\pi\\hbar\\tau)$ factor." },
      { value: 0, feedback: "The exponential is $\\exp(0) = 1$, not 0, so nothing zeroes the prefactor. Zero separation gives the propagator its largest value, not its smallest." },
    ],
  },
  hints: [
    { text: "Here $x_f - x_i = 0$, so the exponential factor is $\\exp(0) = 1$." },
    { text: "What is left is the prefactor $\\sqrt{m/(2\\pi\\hbar\\tau)}$. Put the given values of $m$, $\\hbar$ and $\\tau$ into it." },
    { text: "Evaluate $\\sqrt{1/2\\pi}$ as a decimal. The exponential contributed only a factor of one, so the prefactor is the whole answer." },
  ],
  solution: {
    steps: [{ description: "With $x_f=x_i=0$: $K_E = \\sqrt{1/(2\\pi)} \\times \\exp(0) = \\sqrt{1/(2\\pi)} \\approx 0.3989$." }],
    finalAnswer: "≈0.399",
  },
  explanation: {
    correctIdea: "This is the propagator's maximum value (over $x_f$, at fixed $x_i$ and $\\tau$), as the Gaussian form in the lesson shows: the exponent is never positive and vanishes at $x_f=x_i$.",
    whyCorrect: "Direct substitution into the closed-form formula gives $\\sqrt{1/2\\pi} \\approx 0.3989$.",
    whyWrong: ["Forgetting that $\\exp(0) = 1$ (not 0) would incorrectly zero out the whole expression."],
  },
};
