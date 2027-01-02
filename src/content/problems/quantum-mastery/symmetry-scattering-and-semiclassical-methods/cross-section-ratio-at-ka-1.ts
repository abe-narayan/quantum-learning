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
      "A hard sphere of radius $a$ scatters particles of wavenumber $k$. Its $s$-wave cross section, divided by the low-energy value $4\\pi a^2$, is $\\sin^2(ka)/(ka)^2$. Compute this ratio at $ka = 1$.",
    inputHint: "as a decimal between 0 and 1",
  },
  answer: {
    type: "numeric",
    value: ratio,
    tolerance: 0.005,
    incorrectFeedback:
      "Start from $\\sigma_0 = (4\\pi/k^2)\\sin^2(ka)$ and divide by $4\\pi a^2$. The $4\\pi$ cancels, and $1/(k^2a^2)$ is $1/(ka)^2$, so the whole ratio collapses to $\\sin^2(ka)/(ka)^2$. Evaluate that at $ka = 1$, with the sine taken in radians.",
    nearMisses: [
      { value: Math.sin(1), tolerance: 0.005, feedback: "That is sin(1) without the square. The cross section depends on $\\sin^2(ka)$." },
      { value: 1, feedback: "1 is the $ka\\to 0$ limit, where the cross section saturates at $4\\pi a^2$. At $ka = 1$ it has already fallen below that." },
      { value: 0.000305, tolerance: 0.00001, feedback: "The sine was taken in degrees. $ka = 1$ is in radians." },
    ],
  },
  hints: [
    { text: "$ka = 1$ is a pure number, so the sine takes it in radians. Check the calculator's angle mode." },
    { text: "sin(1 rad)≈0.8415." },
  ],
  solution: {
    steps: [
      { description: "$\\sigma_0 = (4\\pi/k^2)\\sin^2(ka)$, and $k = ka/a$, so $k^2 = (ka)^2/a^2$. Substituting and dividing by $4\\pi a^2$ leaves $\\sin^2(ka)/(ka)^2$." },
      { description: "$\\sin^2(1)/(1)^2 = (0.8415)^2 \\approx 0.7081$." },
    ],
    finalAnswer: "≈0.7081",
  },
  explanation: {
    correctIdea: "At $ka = 1$ the phase shift $-ka$ is no longer small enough for $\\sin(ka) \\approx ka$. The sine falls short of its argument, so the cross section has dropped to about 71% of its low-energy value $4\\pi a^2$.",
  },
};
