import type { NumericProblem } from "@/lib/problems/types";

const ka = 1;
const ratio = Math.sin(ka) ** 2 / (ka * ka);

export const crossSectionRatioAtKa1: NumericProblem = {
  meta: {
    slug: "cross-section-ratio-at-ka-1",
    title: "s-Wave Cross Section as a Fraction of the Low-Energy Limit",
    course: "symmetry-scattering-and-semiclassical-methods",
    lesson: "quantum-mastery/symmetry-scattering-and-semiclassical-methods/three-dimensional-scattering-and-the-s-matrix",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["scattering", "partial-waves"],
    prerequisites: [
      "quantum-mastery/symmetry-scattering-and-semiclassical-methods/three-dimensional-scattering-and-the-s-matrix",
    ],
  },
  question: {
    type: "numeric",
    prompt:
      "$\\sigma_0(ka)/(4\\pi a^2)$ simplifies to $\\sin^2(ka)/(ka)^2$ (a dimensionless function of $ka$ alone). Compute this ratio at $ka = 1$.",
    inputHint: "as a decimal between 0 and 1",
  },
  answer: {
    type: "numeric",
    value: ratio,
    tolerance: 0.005,
    incorrectFeedback:
      "Start from $\\sigma_0 = (4\\pi/k^2)\\sin^2(ka)$ and divide by $4\\pi a^2$. The $4\\pi$ cancels, and $1/(k^2a^2)$ is $1/(ka)^2$, so the whole ratio collapses to $\\sin^2(ka)/(ka)^2$. Evaluate that at $ka = 1$, with the sine taken in radians, and square it.",
    nearMisses: [
      { value: Math.sin(1), tolerance: 0.005, feedback: "That is sin(1) without the square. The cross section depends on $\\sin^2\\delta_0$." },
      { value: 1, feedback: "1 is the $ka\\to 0$ limit, where the cross section saturates at $4\\pi a^2$. At $ka = 1$ it has already fallen below that." },
    ],
  },
  hints: [
    { text: "$\\sigma_0 = (4\\pi/k^2)\\sin^2(ka)$, and $k = ka/a$, so $k^2 = (ka)^2/a^2$. Substituting, $\\sigma_0 = 4\\pi a^2\\cdot\\sin^2(ka)/(ka)^2$." },
    { text: "Dividing both sides by $4\\pi a^2$ leaves exactly $\\sin^2(ka)/(ka)^2$." },
    { text: "sin(1 rad)≈0.8415." },
  ],
  solution: {
    steps: [{ description: "$\\sin^2(1)/(1)^2 = (0.8415)^2 \\approx 0.7081$." }],
    finalAnswer: "≈0.7081",
  },
  explanation: {
    correctIdea: "Plotted against $ka$, this dimensionless ratio starts at 1 as $ka\\to 0$ (the $4\\pi a^2$ limit) and falls smoothly as $ka$ grows, already down to about 71% by $ka = 1$.",
  },
};
