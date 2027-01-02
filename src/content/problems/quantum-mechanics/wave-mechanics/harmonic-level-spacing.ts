import type { NumericProblem } from "@/lib/problems/types";

export const harmonicLevelSpacing: NumericProblem = {
  meta: {
    slug: "harmonic-level-spacing",
    title: "Harmonic Oscillator Level Spacing",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/the-harmonic-oscillator-in-position-space",
    difficulty: "beginner",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["harmonic-oscillator", "energy-levels"],
    prerequisites: ["quantum-mechanics/wave-mechanics/the-harmonic-oscillator-in-position-space"],
  },
  question: {
    type: "numeric",
    prompt: "For a harmonic oscillator with $\\omega = 2.5$ (natural units, $\\hbar = 1$), find $E_2 - E_1$.",
    inputHint: "a decimal",
  },
  answer: {
    type: "numeric",
    value: 2.5,
    tolerance: 0.01,
    incorrectFeedback: "Write $E_2$ and $E_1$ from the oscillator's level formula and subtract. The zero-point term is the same in both.",
    nearMisses: [
      { value: 6.25, tolerance: 0.02, feedback: "6.25 is $E_{2}$ itself, $\\omega(2 + 1/2)$. The question asks for the gap to $E_{1}$." },
      { value: 1.25, feedback: "1.25 is $\\hbar\\omega/2$, the zero-point energy. It is part of every level, so it cancels in a difference between two levels. Subtract $E_1$ from $E_2$." },
      { value: 5, feedback: "5 is $2\\hbar\\omega$, the gap across two steps of the ladder. $E_{2}$ and $E_{1}$ are adjacent." },
    ],
  },
  hints: [
    { text: "Write $E_2$ and $E_1$ from the oscillator's level formula, then subtract one from the other." },
    { text: "The levels are $E_n = \\hbar\\omega\\,(n + \\tfrac12)$. Keep the $\\tfrac12$ in both." },
    { text: "The term with $\\tfrac12$ is the same in both levels and drops out of the difference. Check what is left standing before substituting the frequency." },
  ],
  solution: {
    steps: [
      { description: "$E_2-E_1 = \\omega(2+\\tfrac12) - \\omega(1+\\tfrac12) = \\omega$." },
      { description: "Substitute $\\omega=2.5$.", latex: "E_2-E_1 = 2.5" },
    ],
    finalAnswer: "$E_2 - E_1 = 2.5$",
  },
  explanation: {
    correctIdea: "The harmonic oscillator's levels are equally spaced by exactly $\\hbar\\omega$, independent of which two consecutive levels you pick.",
    whyCorrect: "The $n+1/2$ structure makes any two adjacent levels' difference exactly $\\omega$.",
    whyWrong: ["Computing $E_2$ and $E_1$ separately invites an arithmetic slip. Recognizing that the spacing is always $\\omega$ removes the arithmetic entirely."],
  },
};
