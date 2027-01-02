import type { NumericProblem } from "@/lib/problems/types";

export const harmonicGroundStateEnergy: NumericProblem = {
  meta: {
    slug: "harmonic-ground-state-energy",
    title: "Harmonic Oscillator Ground State Energy",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/the-harmonic-oscillator-in-position-space",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["harmonic-oscillator", "energy-levels"],
    prerequisites: ["quantum-mechanics/wave-mechanics/the-harmonic-oscillator-in-position-space"],
  },
  question: {
    type: "numeric",
    prompt: "For a harmonic oscillator with angular frequency $\\omega = 3$ (natural units, $\\hbar = 1$), find the ground state energy $E_0$.",
    inputHint: "a decimal",
  },
  answer: {
    type: "numeric",
    value: 1.5,
    tolerance: 0.01,
    incorrectFeedback: "Use the oscillator's formula for the levels $E_n$, and take the lowest value of $n$.",
    nearMisses: [
      { value: 3, feedback: "3 is $\\hbar\\omega$, the spacing between levels. The question asks for the energy of the lowest level itself, measured from the bottom of the potential." },
      { value: 0, feedback: "0 would mean the oscillator can be at rest at the bottom of the well. The uncertainty principle forbids that: position and momentum cannot both be exactly zero, so the lowest level lies above zero." },
    ],
  },
  hints: [
    { text: "The oscillator's lowest state does not have zero energy. Start from the formula for its energy levels $E_n$, and decide which $n$ is the ground state." },
    { text: "The levels are $E_n = \\hbar\\omega\\,(n + \\tfrac12)$ with $n = 0, 1, 2, \\ldots$, so the ground state is $n = 0$." },
    { text: "Put $n = 0$ into that formula, then $\\hbar = 1$ and $\\omega = 3$." },
  ],
  solution: {
    steps: [{ description: "The levels are $E_n = \\omega\\,(n + \\tfrac12)$ with $\\hbar = 1$, and the ground state is $n = 0$: $E_0 = \\dfrac{\\omega}{2} = \\dfrac{3}{2} = 1.5$." }],
    finalAnswer: "$E_0 = 1.5$",
  },
  explanation: {
    correctIdea: "The lowest level is $\\hbar\\omega/2$ and not zero, because the particle cannot sit still at the bottom of the well: position and momentum cannot both be exactly zero.",
    whyCorrect: "This matches the direct-substitution derivation from the Gaussian ansatz, and the ladder-operator result from The Quantum Harmonic Oscillator.",
    whyWrong: ["Reporting $E_0=0$ forgets the zero-point energy. The ground state is never at rest quantum mechanically."],
  },
};
