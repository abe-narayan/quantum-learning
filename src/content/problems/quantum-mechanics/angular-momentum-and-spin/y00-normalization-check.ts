import type { NumericProblem } from "@/lib/problems/types";

export const y00NormalizationCheck: NumericProblem = {
  meta: {
    slug: "y00-normalization-check",
    title: "The Integral of |Y₀⁰|² Over the Sphere",
    course: "angular-momentum-and-spin",
    lesson: "quantum-mechanics/angular-momentum-and-spin/orbital-angular-momentum-and-spherical-harmonics",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["spherical-harmonics"],
    prerequisites: ["quantum-mechanics/angular-momentum-and-spin/orbital-angular-momentum-and-spherical-harmonics"],
  },
  question: {
    type: "numeric",
    prompt: "$Y_{0}^{0} = 1/\\sqrt{4\\pi}$ is constant over the sphere. What is $\\int|Y_{0}^{0}|^{2}\\,d\\Omega$ over the full sphere of $4\\pi$ steradians?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 1,
    tolerance: 0.01,
    incorrectFeedback: "A properly normalized angular function integrates its squared magnitude to the same fixed value over the full sphere. Multiply the constant $|Y_{0}^{0}|^{2}$ by the total solid angle.",
    nearMisses: [
      { value: 4 * Math.PI, tolerance: 0.05, feedback: "$4\\pi$ is the total solid angle on its own. It still has to be multiplied by $|Y_{0}^{0}|^{2}$, the square of $1/\\sqrt{4\\pi}$." },
      { value: 1 / (4 * Math.PI), tolerance: 0.005, feedback: "$1/(4\\pi)$ is $|Y_{0}^{0}|^{2}$ itself, a constant over the sphere. Integrating that constant over $4\\pi$ steradians recovers the normalization." },
    ],
  },
  hints: [
    { text: "Since $|Y_{0}^{0}|^{2}$ is constant, the integral is that constant times the total solid angle $4\\pi$." },
    { text: "Find that constant first: square $1/\\sqrt{4\\pi}$." },
    { text: "Now multiply the fraction you got by $4\\pi$ and simplify." },
  ],
  solution: {
    steps: [{ description: "$|Y_{0}^{0}|^{2} = 1/(4\\pi)$ is constant, so the integral is $(1/4\\pi)\\cdot 4\\pi = 1$." }],
    finalAnswer: "1.0",
  },
  explanation: {
    correctIdea: "$|Y_0^0|^2$ is $1/(4\\pi)$ in every direction and the sphere has $4\\pi$ steradians, so the integral is 1: the particle is certain to be found in some direction.",
    whyCorrect: "$(1/4\\pi)\\cdot 4\\pi = 1$ exactly.",
    whyWrong: ["Any answer other than 1 would mean the probabilities over all directions do not add to one."],
  },
};
