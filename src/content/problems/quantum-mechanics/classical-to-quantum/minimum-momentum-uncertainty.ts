import type { NumericProblem } from "@/lib/problems/types";

export const minimumMomentumUncertainty: NumericProblem = {
  meta: {
    slug: "minimum-momentum-uncertainty",
    title: "Minimum Momentum Uncertainty",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/position-and-momentum",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["uncertainty", "position-momentum"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/position-and-momentum"],
  },
  question: {
    type: "numeric",
    prompt:
      "Using $\\Delta x\\,\\Delta p \\ge \\hbar/2$, what is the minimum possible value of $\\Delta p$, expressed in units of $\\hbar/\\Delta x$?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0.5,
    tolerance: 0.01,
    incorrectFeedback: "Divide both sides of $\\Delta x\\cdot\\Delta p \\ge \\hbar/2$ by $\\Delta x$ to isolate $\\Delta p$, and keep the number that comes with $\\hbar$ in the bound.",
    nearMisses: [
      { value: 1, feedback: "1 takes the bound to be $\\hbar$. The prompt's bound is $\\hbar/2$, and that 2 has to be carried through the division." },
      { value: 2, feedback: "2 reads the bound as $2\\hbar$ instead of $\\hbar/2$. Dividing both sides by $\\Delta x$ leaves the 2 where it was, under $\\hbar$." },
    ],
  },
  hints: [
    { text: "Nothing here has to be evaluated numerically. Rearranging the inequality so that $\\Delta p$ stands alone is the entire task." },
    { text: "Divide both sides by $\\Delta x$, then read off the smallest value of $\\Delta p$ the inequality still permits." },
    { text: "The prompt asks for the result in units of $\\hbar/\\Delta x$, so the answer is the pure number in front of $\\hbar/\\Delta x$." },
  ],
  solution: {
    steps: [
      { description: "Divide both sides by $\\Delta x$.", latex: "\\Delta p \\ge \\frac{\\hbar}{2\\Delta x} = 0.5 \\times \\frac{\\hbar}{\\Delta x}" },
    ],
    finalAnswer: "$0.5$ (in units of $\\hbar/\\Delta x$)",
  },
  explanation: {
    correctIdea: "A narrow spread in position forces a broad spread in momentum: $\\Delta p$ is at least $\\hbar/(2\\Delta x)$, and Gaussian wave packets reach that limit.",
    whyCorrect: "Direct algebraic rearrangement of the uncertainty relation.",
    whyWrong: ["Forgetting the factor of 1/2 (answering 1.0 instead of 0.5) is the most common slip."],
  },
};
