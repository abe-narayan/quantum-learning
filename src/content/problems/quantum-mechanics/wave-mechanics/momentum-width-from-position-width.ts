import type { NumericProblem } from "@/lib/problems/types";

export const momentumWidthFromPositionWidth: NumericProblem = {
  meta: {
    slug: "momentum-width-from-position-width",
    title: "Momentum-Space Width From Position-Space Width",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/momentum-space-and-the-fourier-transform",
    difficulty: "beginner",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["fourier-transform", "gaussian"],
    prerequisites: ["quantum-mechanics/wave-mechanics/momentum-space-and-the-fourier-transform"],
  },
  question: {
    type: "numeric",
    prompt: "A Gaussian wave packet has position spread $\\sigma = 1.5$, meaning $\\sigma$ is the standard deviation of its position probability density. Find the momentum-space spread $\\Delta k$, the standard deviation of its $|\\phi(k)|^2$ (natural units, $\\hbar = 1$).",
    inputHint: "a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value: 0.333333,
    tolerance: 0.001,
    incorrectFeedback: "The position and momentum spreads of a Gaussian are inversely related through a fixed constant. Recheck that constant and the direction of the relationship.",
    nearMisses: [
      { value: 3, feedback: "3 is $2\\sigma$. The relationship is inverse: a wider packet in position is narrower in momentum." },
      { value: 1 / 1.5, tolerance: 0.002, feedback: "That is $1/\\sigma$, missing the factor of 2 in the denominator." },
      { value: 0.75, feedback: "0.75 is $\\sigma/2$. The width parameter belongs in the denominator, not the numerator." },
    ],
  },
  hints: [
    { text: "A Gaussian's Fourier transform is another Gaussian, and a narrower packet in position is broader in momentum. Find the relation that ties $\\Delta k$ to $\\sigma$." },
    { text: "For a Gaussian wave packet like this one, the product $\\sigma\\,\\Delta k$ is the same for every width: the smallest value the uncertainty principle allows." },
    { text: "That smallest value is one half, not one. Set $\\sigma\\,\\Delta k$ equal to it and solve for $\\Delta k$ with $\\sigma = 1.5$." },
  ],
  solution: {
    steps: [
      { description: "$\\Delta k = \\dfrac{1}{2\\sigma} = \\dfrac{1}{2\\times1.5} = \\dfrac{1}{3} \\approx 0.3333$." },
    ],
    finalAnswer: "$\\Delta k \\approx 0.3333$",
  },
  explanation: {
    correctIdea: "Position-space and momentum-space widths of a Gaussian packet are inversely related.",
    whyCorrect: "This is a direct application of the Fourier transform pair derived in the lesson.",
    whyWrong: ["Multiplying $\\sigma$ by 2 instead of dividing (getting 3 instead of 1/3) inverts the actual relationship."],
  },
};
