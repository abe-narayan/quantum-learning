import type { NumericProblem } from "@/lib/problems/types";

// Exactly 1. The oracle test integrates both factors and compares.
const value = 1;

export const psi1sNormalizationFromFactors: NumericProblem = {
  meta: {
    slug: "psi-1s-normalization-from-factors",
    title: "The 1s Orbital's Full 3D Normalization",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["orbitals", "normalization"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/orbitals-and-quantum-numbers"],
  },
  question: {
    type: "numeric",
    prompt: "Take $R_{10}(r)=2e^{-r}$ (atomic units) and $Y_{0}^{0} = 1/\\sqrt{4\\pi}$. Evaluate the radial integral of $R_{10}^{2}r^{2}$ and the angular integral of $|Y_{0}^{0}|^{2}$ over the sphere, and multiply them. What is $\\int|\\psi_{100}|^2\\,dV$ over all space, where $\\psi_{100}=R_{10}Y_0^0$?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    nearMisses: [
      { value: 0.564, tolerance: 0.002, feedback: "0.564 is $1/\\sqrt{\\pi}$, the constant in front of $e^{-r}$. The question asks for the integral of $|\\psi_{100}|^2$ over all space." },
      { value: 2, tolerance: 0.02, feedback: "2 usually comes from adding the two integrals instead of multiplying them, or from leaving the $r^{2}$ of the volume element out of the radial integral." },
      { value: 12.566370614359172, tolerance: 0.05, feedback: "$4\\pi$ is the total solid angle. The angular integrand is $|Y_{0}^{0}|^{2} = 1/(4\\pi)$, not 1, so include that factor." },
      { value: 0.5, tolerance: 0.01, feedback: "0.5 comes from leaving the 2 in $R_{10}$ unsquared: $R_{10}^{2}$ is $4e^{-2r}$, not $2e^{-2r}$." },
    ],
    incorrectFeedback: "Work out the two integrals one at a time, $\\int_0^\\infty R_{10}^{2}\\,r^{2}\\,dr$ and $\\int |Y_{0}^{0}|^{2}\\,d\\Omega$ over the whole sphere, and then multiply them.",
  },
  hints: [
    { text: "In spherical coordinates $dV = r^{2}\\,dr\\,d\\Omega$, so the integral over all space splits into a radial integral times an angular one." },
    { text: "For the radial part, $R_{10}^{2} = 4e^{-2r}$, and $\\int_0^\\infty r^{n}e^{-ar}\\,dr = n!/a^{n+1}$." },
    { text: "For the angular part, $|Y_{0}^{0}|^{2}$ is the same in every direction, and the whole sphere has solid angle $4\\pi$." },
  ],
  solution: {
    steps: [
      { description: "The radial integral, using $\\int_0^\\infty r^{2}e^{-2r}\\,dr = 2!/2^{3} = 1/4$.", latex: "\\int_0^\\infty 4e^{-2r}\\,r^{2}\\,dr = 4\\cdot\\tfrac14 = 1" },
      { description: "The angular integral: a constant integrated over the whole solid angle.", latex: "\\int |Y_{0}^{0}|^{2}\\,d\\Omega = \\frac{1}{4\\pi}\\cdot 4\\pi = 1" },
      { description: "The 3D integral is their product, $1 \\times 1 = 1$, so $\\psi_{100}$ needs no extra constant." },
    ],
    finalAnswer: "1",
  },
  explanation: {
    correctIdea: "The radial and angular factors are each normalized, so $\\psi = R\\cdot Y$ is normalized with no extra constant.",
    whyCorrect: "Both factors normalize to 1 on their own, as shown in earlier lessons; their product does too.",
    whyWrong: ["A result far from 1 would indicate one of the two underlying normalization checks (radial or angular) has a real error."],
  },
};
