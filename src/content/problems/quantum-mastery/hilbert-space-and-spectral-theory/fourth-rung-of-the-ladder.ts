import { infiniteSquareWellEnergyLevel } from "@/lib/quantum/potentials";
import type { NumericProblem } from "@/lib/problems/types";

const E3 = infiniteSquareWellEnergyLevel(3, 2);

export const fourthRungOfTheLadder: NumericProblem = {
  meta: {
    slug: "fourth-rung-of-the-ladder",
    title: "The Third Rung, From Any of the Four Directions",
    course: "hilbert-space-and-spectral-theory",
    lesson: "quantum-mastery/hilbert-space-and-spectral-theory/capstone-what-rigor-buys-you",
    difficulty: "master",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["capstone", "infinite-well", "synthesis"],
    prerequisites: ["quantum-mastery/hilbert-space-and-spectral-theory/capstone-what-rigor-buys-you"],
  },
  question: {
    type: "numeric",
    prompt:
      "For the infinite well with half-width $a = 1$ (natural units), compute $E_3 = n^2\\pi^2/(8a^2)$ at $n = 3$, the number that the direct solution, the spectral theorem, the resolvent poles and Sturm-Liouville theory all reproduce.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: E3,
    tolerance: 0.01,
    incorrectFeedback: "Use $E_n=n^2\\pi^2/(8a^2)$ directly with $n = 3$, $a = 1$.",
    nearMisses: [
      { value: Math.PI ** 2 / 8, tolerance: 0.01, feedback: "That is $E_1$. The level index enters squared, so $E_3$ is nine times larger." },
      { value: (9 * Math.PI ** 2) / 32, tolerance: 0.01, feedback: "That substitutes the full width 2a where the formula wants the half-width a. This course uses a throughout." },
      { value: 9, feedback: "9 is $n^2$. It still has to be multiplied by $\\pi^2/(8a^2)$." },
    ],
  },
  hints: [
    { text: "$E_n=n^2\\pi^2/(8a^2)$, with $n = 3$ and $a = 1$." },
    { text: "$n^2 = 9$." },
    { text: "$E_3 = 9\\pi^2/8$." },
  ],
  solution: {
    steps: [
      { description: "Substitute $n = 3$, $a = 1$ into the formula.", latex: "E_3=\\frac{3^2\\pi^2}{8\\cdot1^2}=\\frac{9\\pi^2}{8}" },
      { description: "Evaluate numerically.", latex: "E_3\\approx11.1033" },
    ],
    finalAnswer: "$E_3 \\approx 11.1033$ (natural units).",
  },
  explanation: {
    correctIdea:
      "The direct ODE solution, the spectral-theorem staircase sum, the Green's function pole and the Sturm-Liouville eigenvalue all give this same value. Three of the four reduce to the same algebraic statement, so they are four routes rather than four independent checks.",
    whyCorrect: "Direct substitution into the closed-form infinite-well energy formula.",
    whyWrong: [
      "Using the full width (2a) in place of the half-width a in the formula gives a different, smaller number. The boxed formula throughout this course uses the half-width consistently.",
    ],
  },
};
