import type { NumericProblem } from "@/lib/problems/types";

export const rabiProbabilityAtTime: NumericProblem = {
  meta: {
    slug: "rabi-probability-at-time",
    title: "Precession Probability at a Given Time",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/time-evolution-and-the-schrodinger-equation",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["time-evolution", "schrodinger-equation"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/time-evolution-and-the-schrodinger-equation"],
  },
  question: {
    type: "numeric",
    prompt:
      "For $H=\\frac{\\hbar\\omega}{2}Z$ (with $Z=\\mathrm{diag}(1,-1)$ the Pauli matrix) and $|\\psi(0)\\rangle=|+\\rangle$, find the probability of measuring $|+\\rangle$ again at the time when $\\omega t = \\pi/3$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0.75,
    tolerance: 0.01,
    incorrectFeedback: "$P = \\cos^{2}(\\omega t/2)$. Substitute $\\omega t = \\pi/3$, so the angle inside is $\\pi/6$.",
    nearMisses: [
      { value: 0.25, feedback: "0.25 is $\\cos^{2}(\\pi/3)$, using $\\omega t$ where the formula wants $\\omega t/2$. Halving the angle is what makes the probability repeat every $2\\pi/\\omega$ rather than every $\\pi/\\omega$." },
      { value: Math.sqrt(3) / 2, tolerance: 0.01, feedback: "$\\sqrt{3}/2$ is $\\cos(\\pi/6)$, the amplitude. The probability squares it." },
    ],
  },
  hints: [
    { text: "The formula from the lesson is $P(t) = \\cos^{2}(\\omega t/2)$." },
    { text: "With $\\omega t = \\pi/3$, the argument of cosine is $\\pi/6$." },
    { text: "$\\cos(\\pi/6) = \\sqrt{3}/2$. Square it." },
  ],
  solution: {
    steps: [
      { description: "Apply the formula with $\\omega t/2 = \\pi/6$.", latex: "P = \\cos^2(\\pi/6) = \\left(\\frac{\\sqrt3}{2}\\right)^2" },
      { description: "Simplify.", latex: "P = \\frac34 = 0.75" },
    ],
    finalAnswer: "$P = 0.75$",
  },
  explanation: {
    correctIdea: "Time evolution under this Hamiltonian precesses the state, and the probability of returning to $|+\\rangle$ follows $\\cos^{2}(\\omega t/2)$.",
    whyCorrect: "Direct substitution and the standard value $\\cos(\\pi/6) = \\sqrt{3}/2$ give 0.75.",
    whyWrong: ["Using $\\omega t$ directly instead of $\\omega t/2$ inside the cosine is the most common slip here."],
  },
};
