import type { NumericProblem } from "@/lib/problems/types";

const theta = Math.PI / 2;
const gamma = -Math.PI * (1 - Math.cos(theta));

export const berryPhaseAt90Degrees: NumericProblem = {
  meta: {
    slug: "berry-phase-at-90-degrees",
    title: "Berry Phase for a Field Sweeping the Equator",
    course: "symmetry-scattering-and-semiclassical-methods",
    lesson: "quantum-mastery/symmetry-scattering-and-semiclassical-methods/the-adiabatic-theorem-and-berry-phase",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["berry-phase", "adiabatic-theorem"],
    prerequisites: ["quantum-mastery/symmetry-scattering-and-semiclassical-methods/the-adiabatic-theorem-and-berry-phase"],
  },
  question: {
    type: "numeric",
    prompt:
      "A spin-1/2 stays aligned with a slowly rotating field (the spin-up-along-the-field instantaneous eigenstate). The field direction goes once counterclockwise around a cone of half-angle $\\theta = 90^{\\circ}$, which is the equator of directions. Using $\\gamma = -\\pi(1-\\cos\\theta)$, compute the Berry phase $\\gamma$ in radians, giving the value the formula returns, sign included.",
    inputHint: "in radians, as a decimal",
  },
  answer: {
    type: "numeric",
    value: gamma,
    tolerance: 0.01,
    incorrectFeedback: "$\\cos(90^{\\circ}) = 0$, so the solid angle is the full hemisphere's $\\Omega = 2\\pi$, and $\\gamma = -\\Omega/2$.",
    nearMisses: [
      { value: Math.PI, tolerance: 0.01, feedback: "As physical phases $+\\pi$ and $-\\pi$ are the same, since a phase is defined modulo $2\\pi$. This question asks for the value the formula gives, and it carries a minus sign: $-\\pi$." },
      { value: -2 * Math.PI, tolerance: 0.01, feedback: "$-2\\pi$ uses the whole enclosed solid angle $\\Omega$, not half of it. The Berry phase for spin-1/2 is $-\\Omega/2$." },
      { value: 0, feedback: "A vanishing Berry phase corresponds to a degenerate loop enclosing no solid angle. Sweeping the equator encloses a whole hemisphere." },
    ],
  },
  hints: [
    { text: "$\\cos(90^{\\circ}) = 0$, so the enclosed solid angle is $\\Omega = 2\\pi(1-0) = 2\\pi$, a full hemisphere of field directions." },
    { text: "The Berry phase for a spin-1/2 is minus half the enclosed solid angle. Apply that to the $\\Omega$ you just found, and keep the sign." },
  ],
  solution: {
    steps: [{ description: "$\\Omega = 2\\pi(1-\\cos 90^{\\circ}) = 2\\pi(1-0) = 2\\pi$. $\\gamma = -\\Omega/2 = -\\pi \\approx -3.1416$." }],
    finalAnswer: "≈−3.1416 rad $(-\\pi)$",
  },
  explanation: {
    correctIdea: "$\\theta = 90^{\\circ}$ is exactly the hemisphere case: the loop encloses half the sphere of field directions, and the Berry phase is minus half of that hemisphere's solid angle.",
    whyCorrect: "The phase is minus half the solid angle the field direction encloses. An equatorial sweep encloses a hemisphere, $2\\pi$ steradians, so $\\gamma = -\\pi$. A step-by-step numerical loop sum at this angle gives the same value.",
  },
};
