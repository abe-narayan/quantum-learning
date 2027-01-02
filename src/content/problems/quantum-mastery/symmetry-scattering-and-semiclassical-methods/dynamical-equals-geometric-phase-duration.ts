import type { NumericProblem } from "@/lib/problems/types";

const omega0 = 1;
const theta = Math.PI / 3; // 60°, the course's own worked example
const geometricPhaseMagnitude = Math.PI * (1 - Math.cos(theta)); // = π/2

// dynamical phase magnitude = ω0*T/2; set equal to the fixed geometric phase magnitude and solve for T
const T = (2 * geometricPhaseMagnitude) / omega0;

export const dynamicalEqualsGeometricPhaseDuration: NumericProblem = {
  meta: {
    slug: "dynamical-equals-geometric-phase-duration",
    title: "When Does the Dynamical Phase Catch Up to the Geometric Phase?",
    course: "symmetry-scattering-and-semiclassical-methods",
    lesson: "quantum-mastery/symmetry-scattering-and-semiclassical-methods/capstone-symmetry-and-the-classical-limit",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["berry-phase", "adiabatic-theorem", "synthesis"],
    prerequisites: [
      "quantum-mastery/symmetry-scattering-and-semiclassical-methods/capstone-symmetry-and-the-classical-limit",
    ],
  },
  question: {
    type: "numeric",
    prompt:
      "For the $\\theta = 60^{\\circ}$ example, the adiabatic formulas give a geometric phase of magnitude $\\pi/2$ for every loop duration $T$, and a dynamical phase of magnitude $\\omega_0T/2$. Taking $\\omega_0 = 1$ so that $T$ is measured in units of $1/\\omega_0$, find the $T$ at which the two expressions are equal. (At that $T$ the loop is too fast to be adiabatic, so this compares the formulas, not the phases of a real loop.)",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: T,
    tolerance: 0.02,
    incorrectFeedback: "Set $\\omega_0T/2 = \\pi/2$ and solve for $T$ (with $\\omega_0 = 1$).",
    nearMisses: [
      { value: Math.PI / 2, tolerance: 0.02, feedback: "$\\pi/2$ is the geometric phase magnitude itself. The dynamical phase is $\\omega_0T/2$, so solving for $T$ undoes the factor of a half." },
      { value: 2 * Math.PI, tolerance: 0.02, feedback: "$2\\pi$ is what $\\omega_0T/2 = \\pi$ would give. Here $\\pi$ is the solid angle of the loop, and the geometric phase is half of it, $\\pi/2$." },
    ],
  },
  hints: [
    { text: "The geometric phase magnitude at $\\theta = 60^{\\circ}$ is $\\pi(1-\\cos 60^{\\circ}) = \\pi/2$." },
    { text: "Over one loop of duration $T$ the dynamical phase magnitude is $\\omega_0T/2$. Set that equal to $\\pi/2$ and solve for $T$." },
  ],
  solution: {
    steps: [{ description: "Set $\\omega_0T/2 = \\pi/2$, so $T = \\pi/\\omega_0 = \\pi \\approx 3.1416$ with $\\omega_0 = 1$." }],
    finalAnswer: "≈3.1416 $(T = \\pi)$",
  },
  explanation: {
    correctIdea: "The dynamical phase keeps growing without bound as the loop is traversed ever more slowly, while the adiabatic geometric phase stays at magnitude $\\pi/2$. The crossing itself sits at a sweep rate of $2\\omega_0$, far outside the adiabatic regime, so this contrast describes real loops only when they are much longer than this.",
  },
};
